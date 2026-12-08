import { Container } from 'pixi.js';
import type { RunState } from '../../sim/types';
import type { SpiritId } from '../../sim/spiritTypes';
import { easeIn, easeInOut, easeOut, type Tweener } from '../anim/tween';
import { prefersReducedMotion } from '../anim/tuning';
import { pickSpiritFx, spiritTint, type SpiritFxSlot } from '../anim/spiritArt';
import { SPIRIT_TUNING } from '../anim/spiritTuning';
import type { GameAssets } from '../assets';
import { LAYOUT } from '../layout';
import { FxLayer } from '../views/FxLayer';
import { CoinFlight } from './CoinFlight';
import { SlamWord } from './SlamWord';
import { SpiritFigure, type SpiritPose } from './SpiritFigure';

const F = SPIRIT_TUNING.figure;
const X = SPIRIT_TUNING.fx;
const BOARD_MID = { x: LAYOUT.board.x + LAYOUT.board.size / 2, y: LAYOUT.board.y + LAYOUT.board.size / 2 };

type Spot = { x: number; y: number; scale: number };

/** Where a spirit hosting `cards` blessing cards stands. */
export const hostSpot = (cards: number): Spot => (cards <= F.sideCards ? F.hostSide : F.hostTop);

/** Who the state says should be on stage and where: hosting the gift screen, or waiting beside the board to give. */
function spiritOnStage(state: RunState): { id: SpiritId; at: Spot } | null {
  const source = state.phase === 'gift' ? state.giftSource : null;
  if (source && source !== 'hare') return { id: source, at: hostSpot(state.giftOffer.length) };
  // A spirit waiting behind a hare's gift screen stays out of the way until its turn.
  const pending = state.spirits?.pending ?? null;
  return pending && state.phase !== 'gift' ? { id: pending, at: F.spot } : null;
}

/**
 * The fortune spirit on screen from its arrival to its leaving, above the choice overlay: it waits beside the board,
 * hosts the gift screen by its title, comes back to cast its blessing, then rises away. Also throws the jackpot's
 * coins into the gold counter. `sync` puts it where the state says whenever the game is idle (a loaded save too).
 */
export class SpiritStage extends Container {
  readonly figure = new SpiritFigure();
  /** The combo's word; it lives here so the flourish plays behind it and the spirit in front. */
  readonly slam: SlamWord;
  private readonly back: FxLayer;
  private readonly front: FxLayer;
  private readonly coins: CoinFlight;

  constructor(
    assets: GameAssets,
    private readonly tweener: Tweener,
    cue: (id: string, rate?: number) => void,
  ) {
    super();
    this.eventMode = 'none';
    this.back = new FxLayer(assets, tweener);
    this.front = new FxLayer(assets, tweener);
    this.coins = new CoinFlight(assets.frame('icon_gold'), tweener, cue);
    this.slam = new SlamWord(tweener);
    this.addChild(this.back, this.slam, this.figure, this.front, this.coins);
  }

  sync(state: RunState, busy: boolean): void {
    if (busy) return;
    const want = spiritOnStage(state);
    if (!want) {
      this.figure.visible = false;
      return;
    }
    if (this.figure.spiritId !== want.id || !this.figure.visible) this.figure.setSpirit(want.id);
    this.figure.visible = true;
    this.figure.alpha = 1;
    this.figure.setPose('idle');
    this.place(want.at);
  }

  update(deltaMs: number): void {
    this.figure.update(deltaMs);
    this.slam.update(deltaMs);
  }

  private place(at: Spot): void {
    this.figure.position.set(at.x, at.y);
    this.figure.scale.set(at.scale);
    this.figure.showName(at.scale >= 1);
  }

  /** Plays one spirit effect slot at a point, tinted toward the spirit while it is a stand-in. */
  private burst(slot: SpiritFxSlot, spiritId: SpiritId, x: number, y: number, layer: FxLayer = this.front): Promise<void> {
    const art = pickSpiritFx(slot);
    if (!art || prefersReducedMotion()) return Promise.resolve();
    const first = art.textures[0];
    const scale = first ? art.choice.size / first.width : 1;
    return layer.playFrames(art.textures, x, y - (art.choice.lift ?? 0), scale, spiritTint(spiritId, art), X.frameMs, art.blend);
  }

  /** The spirit steps out of a column of light beside the board. */
  async arrive(spiritId: SpiritId): Promise<void> {
    const f = this.figure;
    f.setSpirit(spiritId);
    this.place(F.spot);
    f.visible = true;
    void this.burst('summon', spiritId, F.spot.x, F.spot.y + X.summonLift, this.back);
    await this.tweener.run(F.arrive, (v) => {
      f.alpha = v;
      f.scale.set(prefersReducedMotion() ? 1 : v);
    }, easeOut);
  }

  /** Glides to `to` (a host spot of the gift screen, or back beside the board). */
  async moveTo(to: Spot = F.spot): Promise<void> {
    const f = this.figure;
    if (!f.visible) return;
    const from = { x: f.x, y: f.y, s: f.scale.x };
    f.showName(to.scale >= 1);
    await this.tweener.run(F.move, (v) => {
      f.position.set(from.x + (to.x - from.x) * v, from.y + (to.y - from.y) * v);
      f.scale.set(from.s + (to.scale - from.s) * v);
    }, easeInOut);
  }

  /** The pick: back beside the board, a cast, the blessing rains on the board, then the bless pose. */
  async cast(spiritId: SpiritId): Promise<void> {
    const f = this.figure;
    if (!f.visible || f.spiritId !== spiritId) {
      f.setSpirit(spiritId);
      this.place(F.spot);
      f.visible = true;
      f.alpha = 1;
    }
    await this.moveTo();
    this.pose('cast');
    void this.burst('summon', spiritId, f.x, f.y + X.summonLift, this.back);
    await this.tweener.wait(F.cast);
    void this.burst('shower', spiritId, BOARD_MID.x, BOARD_MID.y - X.showerLift);
    void this.burst('shower', spiritId, f.x, f.y);
    this.pose('bless');
    await this.tweener.wait(F.bless);
  }

  /** Rises and fades in a burst of sparkles. */
  async leave(spiritId: SpiritId): Promise<void> {
    const f = this.figure;
    if (!f.visible) return;
    this.pose('bless');
    void this.burst('leave', spiritId, f.x, f.y);
    const y = f.y;
    await this.tweener.run(F.leave, (v) => {
      f.alpha = 1 - v;
      if (!prefersReducedMotion()) f.y = y - F.leaveRise * v;
    }, easeIn);
    f.visible = false;
    f.y = y;
  }

  /** The combo's own flourish sheet (`fx_combo_triple` / `fx_combo_straight`) behind the slam word. */
  flourish(prefix: string, at: { x: number; y: number }, scale: number): void {
    if (!prefersReducedMotion()) void this.back.play(prefix, at.x, at.y, scale);
  }

  /** The 6-6-6 burst behind the slam word and the gold fountain on the board. */
  jackpotBurst(at: { x: number; y: number }): void {
    void this.burst('jackpot', 'spirit_jackpot', at.x, at.y, this.back);
    void this.burst('jackpotCoins', 'spirit_jackpot', BOARD_MID.x, BOARD_MID.y, this.back);
  }

  /** Coins from the board into the gold counter. */
  coinsHome(count: number): Promise<void> {
    return this.coins.fly(BOARD_MID.x, BOARD_MID.y, count);
  }

  private pose(pose: SpiritPose): void {
    this.figure.setPose(pose);
  }
}

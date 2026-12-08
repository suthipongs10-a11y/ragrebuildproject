import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { landingIndex } from '../sim/wind';
import type { GameEvent, RunState } from '../sim/types';
import { LAND_ART, pickArt } from './anim/livingBoardArt';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import { arc, type Tweener } from './anim/tween';
import { LAYOUT } from './layout';
import type { BoardView, PawnWalk } from './views/BoardView';
import type { LandingCues } from './LandingCues';
import type { HudView } from './views/HudView';
import type { GameAssets } from './assets';
import { RoamerCues } from './RoamerCues';
import { type BeaconKind, TargetBeacon } from './views/TargetBeacon';
import { WalkFx } from './views/WalkFx';

const L = TUNING.living;
/** Effect kinds that hurt whoever lands on them: the beacon warns in red. */
const TRAP_KINDS = new Set(['damage_pct', 'enemy_atk_pct', 'slag_vent', 'undertow_drain']);
const LUCK_KINDS = new Set(['fate', 'gamble']);
const GATE_INDEX = 0;

/**
 * The living board: the die resting and begging while the game waits for a roll, the beacon on the tile the roll
 * points at, the walk's puffs, numbers, ticks, zoom and Gate confetti, and the sprite burst on landing.
 * Reads the state and plays events only; `sync` is called whenever the controls refresh.
 */
export class LivingCues {
  private readonly beacon: TargetBeacon;
  private readonly walkFx: WalkFx;
  /** The purse and the wanderers walking the ring. */
  readonly roamers: RoamerCues;
  private readonly tileHalf = (LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize)) / 2;
  /** Where the last landing played the coin fountain, so the gold event does not play a second one. */
  private coinsAt = -1;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    private readonly landing: LandingCues,
    private readonly cue: (id: string, rate?: number) => void,
    assets: GameAssets,
  ) {
    this.beacon = new TargetBeacon(this.tileHalf, (index) => this.bounce(index));
    this.walkFx = new WalkFx(board, tweener);
    this.roamers = new RoamerCues(content, assets, tweener, board, hud, cue);
  }

  /** Keeps the idle die and the beacon in step with the state; also keeps our layers where they belong on the board. */
  sync(state: RunState, busy: boolean): void {
    this.layer();
    this.roamers.sync(state, busy);
    this.hud.die.setIdle(state.phase === 'roll' && !busy);
    const roll = state.phase === 'decide' && !busy ? state.turnState.roll : null;
    if (roll === null) return this.beacon.hide();
    const index = landingIndex(this.content, state, roll);
    this.beacon.show(index, this.board.center(index), this.kindOf(state, index));
  }

  private layer(): void {
    const board = this.board;
    // The path light joins the board with the tiles, on its first sync.
    if (board.path.parent !== board) return;
    // Under the pawn, just over the path light; confetti over everything (other cues re-stack their layers too).
    for (const layer of [this.beacon, this.walkFx.under]) {
      const above = board.getChildIndex(board.path) + 1;
      const at = layer.parent === board ? board.getChildIndex(layer) : -1;
      if (at < above || at > above + 1) board.addChildAt(layer, above);
    }
    if (board.children.at(-1) !== this.walkFx.over) board.addChild(this.walkFx.over);
  }

  private kindOf(state: RunState, index: number): BeaconKind {
    const tile = state.board[index];
    const def = tile ? this.content.tiles[tile.tileId] : undefined;
    if (!tile || !def || def.type === 'gate' || tile.frost === 'frozen') return 'plain';
    if (tile.hazard || TRAP_KINDS.has(def.effect.kind)) return 'trap';
    return LUCK_KINDS.has(def.effect.kind) ? 'luck' : 'good';
  }

  /** A good destination's icon hops, eager to be landed on. */
  private bounce(index: number): void {
    const b = L.beacon.bounce;
    void this.board.motion.lift(index, b.time, (t) => b.height * arc(t));
    void this.board.motion.scale(index, b.time, (t) => 1 + (b.scale - 1) * arc(t));
  }

  update(deltaMs: number): void {
    this.beacon.update(deltaMs);
    this.roamers.update(deltaMs);
  }

  /** The pawn's walk, its landing and the gold it brings; false for any other event. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    const { board, hud } = this;
    if (await this.roamers.play(event)) return true;
    switch (event.type) {
      case 'PawnMoved':
        board.setTarget(null);
        board.path.clear();
        this.landing.clearDie();
        // Hop the tiles actually crossed: a flood (tide maps) skips shoals that the step count leaves out.
        await board.movePawn(event.from, (event.to - event.from + after.board.length) % after.board.length, after.board.length, this.walk(event));
        void board.playAt(event.to, 'fx_dice_land');
        hud.restDie(after.rollHistory.at(-1) ?? null);
        return true;
      case 'TileLanded':
        this.landed(event);
        await this.landing.landed(event, after);
        return true;
      case 'GoldChanged':
        hud.changeGold(event.total);
        if (event.reason === 'stolen') hud.log(t('log.stolen', { n: -event.delta }));
        else if (event.reason === 'interest') hud.log(t('log.interest', { n: event.delta }));
        // A gold tile's landing burst already threw the coins.
        if (event.reason === 'gamble' || (event.reason === 'tile' && !this.takeCoins(after.position))) void board.playAt(after.position, 'fx_coin_burst');
        return true;
      default:
        return false;
    }
  }

  /** The juice round each hop of a walk: slower last hops, a puff, the step count, a rising tick, zoom and confetti. */
  private walk(event: Extract<GameEvent, { type: 'PawnMoved' }>): PawnWalk {
    this.beacon.hide();
    const w = L.walk;
    return {
      hopTime: (step, steps) => TUNING.pawn.hop * (step === steps ? (w.slow[0] ?? 1) : step === steps - 1 ? (w.slow[1] ?? 1) : 1),
      beginHop: (step, to, steps, time) => {
        if (step === steps) this.walkFx.zoomIn(this.board.center(to), time);
      },
      landHop: (step, to) => {
        const at = this.board.center(to);
        const puff = pickArt('stepPuff');
        if (puff && !prefersReducedMotion()) void this.board.fx.playArt(puff, at.x, at.y + w.puff.drop);
        else this.walkFx.puff(at);
        const colors = w.number.colors;
        this.board.fx.float(String(step), at.x, at.y - w.number.lift, colors[Math.min(step, colors.length) - 1] ?? 0xffffff, w.number.size);
        this.cue(w.tick.sound, Math.min(w.tick.max, w.tick.from + w.tick.step * (step - 1)));
        if (to === GATE_INDEX && event.passedGate) this.confetti(at);
      },
    };
  }

  private confetti(at: { x: number; y: number }): void {
    const art = pickArt('lapConfetti');
    const mid = LAYOUT.board.size / 2;
    // Painted confetti pops from a little inside the Gate, so a corner Gate throws it over the board, not off it.
    const inward = L.confetti.artInward;
    if (art && !prefersReducedMotion()) void this.board.fx.playArt(art, at.x + (mid - at.x) * inward, at.y + (mid - at.y) * inward);
    else this.walkFx.confetti(at, { x: mid, y: mid });
  }

  /** One strong sprite burst per landing, chosen by the tile's effect kind; then the board leans back. */
  private landed(event: Extract<GameEvent, { type: 'TileLanded' }>): void {
    this.walkFx.zoomOut();
    const kind = this.content.tiles[event.tileId]?.effect.kind;
    const slot = kind !== undefined ? LAND_ART[kind] : undefined;
    const art = slot ? pickArt(slot) : null;
    this.coinsAt = slot === 'landGold' && art ? event.index : -1;
    if (!art || prefersReducedMotion()) return;
    const at = this.board.center(event.index);
    void this.board.fx.playArt(art, at.x, at.y);
  }

  /** True once per landing if its burst already threw coins on `index` (the gold event then skips its own). */
  private takeCoins(index: number): boolean {
    const had = this.coinsAt === index;
    this.coinsAt = -1;
    return had;
  }

  /** End of a batch of events: nothing stays leaned in. */
  settle(): void {
    this.walkFx.zoomOut();
  }

  /** A new run, a loaded save or a scene change: the die back on the state's face and nothing left in the air. */
  reset(state: RunState): void {
    this.walkFx.clear();
    this.beacon.hide();
    this.roamers.reset();
    this.board.motion.settleAll();
    const roll = state.phase === 'decide' ? state.turnState.roll : null;
    if (roll !== null) this.hud.showDie(roll, state.turnState.crit);
    else this.hud.restDie(state.rollHistory.at(-1) ?? null);
    this.hud.die.setIdle(false);
  }
}

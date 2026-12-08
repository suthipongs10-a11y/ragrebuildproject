import { Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import { mapDef } from '../../sim/maps';
import { currentTide, tideRule } from '../../sim/tide';
import type { PearlResult } from '../../sim/tideEvents';
import type { RunState, Tide } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { DustPop } from '../cinder/DustPop';
import { LAYOUT, TEXT } from '../layout';
import type { BoardView } from '../views/BoardView';

const B = TUNING.reach.board;
const C = TUNING.reach.colors;
const TILE = LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize);
const PHASE_FULL = Math.PI * 2;

/** One shoal tile's water: the pearl glow (ebb), the water over it (flood) and the foam left as it drains. */
interface Shoal {
  index: number;
  glow: Sprite;
  water: Sprite;
  foam: Sprite;
}

/**
 * The tide on the board: shoal tiles glow at ebb and sit under see-through water at flood, a wave sweeps the board
 * as the tide turns, the pawn slides when the water carries it, and pearl beds pop what they gave.
 */
/** Tiles the water carries the pawn over, one at a time, ending on `to`. */
export function carryPath(from: number, to: number, dir: 1 | -1, size: number): number[] {
  const out: number[] = [];
  for (let at = from; at !== to && out.length < size; ) {
    at = (at + dir + size) % size;
    out.push(at);
  }
  return out;
}

export class TideBoard {
  private shoals: Shoal[] = [];
  private tide: Tide | null = null;
  private tiles = 0;
  private elapsed = 0;
  /** Set while the overlays are cross-fading: the shimmer leaves the glow alone. */
  private fading = false;
  private readonly pops: DustPop;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
  ) {
    board.overlays.eventMode = 'none';
    this.pops = new DustPop(board.fx, tweener);
  }

  /** Shows the state's tide on its shoals, without animation (nothing on maps without a tide). */
  sync(state: RunState): void {
    const indices = tideRule(this.content, state) ? this.shoalIndices(state) : [];
    if (indices.join(',') !== this.shoals.map((s) => s.index).join(',')) this.build(indices);
    this.tide = currentTide(this.content, state);
    this.tiles = state.board.length;
    if (!this.fading) this.show(this.tide);
  }

  private shoalIndices(state: RunState): number[] {
    const boardId = mapDef(this.content, state.map).board;
    return boardId ? (this.content.boards[boardId]?.shoals ?? []) : [];
  }

  private build(indices: number[]): void {
    for (const s of this.shoals) for (const sprite of [s.glow, s.water, s.foam]) sprite.destroy();
    this.shoals = indices.map((index) => {
      const at = this.board.center(index);
      const [water, foam, glow] = ['tile_overlay_submerged', 'tile_overlay_receding', 'tile_overlay_shoal_glow'].map((id) => {
        const sprite = new Sprite(this.assets.frame(id));
        sprite.anchor.set(0.5);
        sprite.position.set(at.x, at.y);
        sprite.width = sprite.height = TILE * B.overlayScale;
        sprite.visible = false;
        this.board.overlays.addChild(sprite);
        return sprite;
      }) as [Sprite, Sprite, Sprite];
      return { index, glow, water, foam };
    });
  }

  private show(tide: Tide | null): void {
    for (const s of this.shoals) {
      s.glow.visible = tide === 'ebb';
      s.water.visible = tide === 'flood';
      s.water.alpha = B.submergedAlpha;
      s.foam.visible = false;
    }
  }

  /** The tide turned: a wave runs across the board left to right while the shoals change their water. */
  async turned(tide: Tide): Promise<void> {
    const calm = prefersReducedMotion();
    const centre = this.board.center(0);
    const size = LAYOUT.board.size;
    this.board.fx.float(t(`tide.banner_${tide}`), size / 2, size / 2 - B.word.lift, tide === 'flood' ? C.sea : C.foam, B.word.size, true);
    if (!calm) {
      for (let index = 0; index < this.tiles; index++) {
        const at = this.board.center(index);
        void this.tweener.wait(((at.x - centre.x) / TILE) * B.sweep.stagger).then(() => this.board.fx.play('fx_tide_turn', at.x, at.y, B.sweep.scale));
      }
    }
    await this.swap(tide);
    await this.tweener.wait(B.sweep.hold);
  }

  /** Cross-fades the shoal overlays to `tide`; going to ebb the foam of the draining water lingers a moment. */
  private async swap(tide: Tide): Promise<void> {
    this.tide = tide;
    this.fading = true;
    const w = B.swap;
    for (const s of this.shoals) {
      s.glow.visible = s.water.visible = true;
      s.foam.visible = tide === 'ebb';
      s.foam.alpha = w.recedeAlpha;
    }
    const fromWater = tide === 'flood' ? 0 : B.submergedAlpha;
    const toWater = tide === 'flood' ? B.submergedAlpha : 0;
    await this.tweener.run(w.time, (v) => {
      for (const s of this.shoals) {
        s.water.alpha = fromWater + (toWater - fromWater) * v;
        s.glow.alpha = tide === 'ebb' ? v : 1 - v;
      }
    }, easeOut);
    this.fading = false;
    this.show(tide);
    if (tide !== 'ebb') return;
    for (const s of this.shoals) s.foam.visible = true;
    void this.tweener.run(w.recede, (v) => {
      for (const s of this.shoals) s.foam.alpha = w.recedeAlpha * (1 - v);
    }).then(() => {
      for (const s of this.shoals) s.foam.visible = false;
    });
  }

  /** The water carries the pawn tile by tile along `path` (forward when swept, back when dragged), splashing as it goes. */
  async carry(path: number[]): Promise<void> {
    const s = B.slide;
    await this.board.slidePawn(path, s.step, (index) => {
      const at = this.board.center(index);
      void this.board.fx.play('fx_tide_turn', at.x, at.y, s.splashScale);
    });
  }

  /** A pearl bed opened: gem dust, a pearl (its drop follows), a clam's bite, or nothing under water. */
  async pearl(index: number, result: PearlResult): Promise<void> {
    const at = this.board.center(index);
    const p = B.pearl;
    const y = at.y - p.popLift;
    if (result.kind === 'dust') void this.pops.show('gem', `+${result.amount}`, C.pearl, at.x, y);
    else if (result.kind === 'item') this.board.fx.float(t('float.pearl'), at.x, y, C.pearl, TEXT.title, true);
    else if (result.kind === 'clam') {
      this.board.fx.float(t('float.clam'), at.x, y, C.clam, TEXT.title, true);
      void this.board.fx.play('fx_slash', at.x, at.y, p.clamFx);
      this.board.shake('light');
    } else this.board.fx.float(t('float.sunk'), at.x, y, C.submerged, TEXT.small);
    void this.board.pulse(index);
    await this.tweener.wait(p.hold);
  }

  /** The shoal glow shimmers at ebb. */
  update(deltaMs: number): void {
    this.elapsed += deltaMs;
    if (this.fading || this.tide !== 'ebb') return;
    const g = B.glow;
    const alpha = g.min + (g.max - g.min) * (0.5 + 0.5 * Math.sin((this.elapsed / g.period) * PHASE_FULL));
    for (const s of this.shoals) s.glow.alpha = alpha;
  }
}

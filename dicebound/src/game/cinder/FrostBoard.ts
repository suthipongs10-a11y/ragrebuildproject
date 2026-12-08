import { Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import type { GameEvent, RunState } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT, TEXT } from '../layout';
import type { BoardView } from '../views/BoardView';
import { DustPop } from './DustPop';

const B = TUNING.cinder.board;
const C = TUNING.cinder.colors;
const TILE = LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize);
const PHASE_FULL = Math.PI * 2;

type Frost = 'frozen' | 'molten' | undefined;

/** One tile's marks: the ice crust, or the molten rim with its additive glow (one at a time). */
interface Marks {
  crust: Sprite;
  molten: Sprite;
  glow: Sprite;
  frost: Frost;
}

/**
 * Frostcrust on the board: a crust of ice over frozen tiles (the icon still shows through its clear middle), the
 * shatter into dust, the glowing molten rim that follows, and the x2 when it is spent. Mirrors the tiles' `frost`.
 */
export class FrostBoard {
  private readonly marks: Marks[] = [];
  private readonly pops: DustPop;
  private elapsed = 0;

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
  ) {
    board.overlays.eventMode = 'none';
    this.pops = new DustPop(board.fx, tweener);
  }

  private mark(index: number): Marks | undefined {
    while (this.marks.length <= index) {
      const at = this.board.center(this.marks.length);
      const crust = this.sprite('tile_overlay_frost_crust', at);
      const molten = this.sprite('tile_overlay_molten', at);
      const glow = this.sprite('tile_overlay_molten', at);
      glow.blendMode = 'add';
      this.board.overlays.addChild(crust, molten, glow);
      this.marks.push({ crust, molten, glow, frost: undefined });
    }
    return this.marks[index];
  }

  private sprite(id: string, at: { x: number; y: number }): Sprite {
    const sprite = new Sprite(this.assets.frame(id));
    sprite.anchor.set(0.5);
    sprite.position.set(at.x, at.y);
    sprite.visible = false;
    this.size(sprite, 1);
    return sprite;
  }

  private size(sprite: Sprite, k: number): void {
    sprite.width = TILE * B.overlayScale * k;
    sprite.height = TILE * B.overlayScale * k;
  }

  /** Shows the state's frost as it is, without animation. */
  sync(state: RunState): void {
    state.board.forEach((tile, index) => this.set(index, tile.frost));
    for (let i = state.board.length; i < this.marks.length; i++) this.set(i, undefined);
  }

  private set(index: number, frost: Frost): void {
    const m = this.mark(index);
    if (!m) return;
    m.frost = frost;
    m.crust.visible = frost === 'frozen';
    m.crust.alpha = B.crustAlpha;
    m.crust.texture = this.assets.frame('tile_overlay_frost_crust');
    this.size(m.crust, 1);
    m.molten.visible = frost === 'molten';
    if (frost === 'molten') m.molten.alpha = 1;
    this.size(m.molten, 1);
  }

  /** Molten tiles the board shows right now (the gate fight's eruption reads it as the fight begins). */
  moltenCount(): number {
    return this.marks.filter((m) => m.frost === 'molten').length;
  }

  /** A new lap: last lap's molten rims cool away, then the new ice drops onto its tiles one after another. */
  async frozen(event: Extract<GameEvent, { type: 'TilesFrozen' }>): Promise<void> {
    const f = B.freeze;
    for (const index of event.faded) {
      const m = this.mark(index);
      if (!m) continue;
      m.frost = undefined;
      void this.tweener.run(f.fade, (v) => (m.molten.alpha = 1 - v)).then(() => {
        if (m.frost !== 'molten') m.molten.visible = false;
      });
    }
    const calm = prefersReducedMotion();
    await Promise.all(
      event.indices.map((index, i) =>
        this.tweener.wait(calm ? 0 : i * f.stagger).then(() => {
          const m = this.mark(index);
          if (!m) return;
          this.set(index, 'frozen');
          return this.tweener.run(f.time, (v) => {
            this.size(m.crust, calm ? 1 : f.fromScale + (1 - f.fromScale) * v);
            m.crust.alpha = B.crustAlpha * v;
          }, easeIn);
        }),
      ),
    );
  }

  /** Ice cracks and bursts; the dust pops out and the tile is left molten. */
  async shattered(event: Extract<GameEvent, { type: 'TileShattered' }>): Promise<void> {
    const m = this.mark(event.index);
    const at = this.board.center(event.index);
    const s = B.shatter;
    if (m) m.crust.texture = this.assets.frame('tile_overlay_cracked_frost');
    await this.tweener.wait(s.moltenIn / 2);
    void this.board.fx.play('fx_tile_shatter', at.x, at.y, s.fxScale);
    if (m) {
      m.crust.visible = false;
      m.frost = 'molten';
      m.molten.visible = true;
      void this.tweener.run(s.moltenIn, (v) => (m.molten.alpha = v), easeOut);
    }
    void this.pops.show(event.dust, `+${event.amount}`, C.ember, at.x, at.y - s.popLift);
    await this.tweener.wait(s.hold);
  }

  /** The molten tile pays out twice: a big "x2" and the rim cools off. */
  async moltenUsed(event: Extract<GameEvent, { type: 'TileMoltenUsed' }>): Promise<void> {
    const m = this.mark(event.index);
    const at = this.board.center(event.index);
    this.board.fx.float(t('float.molten_x', { n: event.multiplier }), at.x, at.y - B.used.popLift, C.molten, TEXT.big, true);
    if (!m) return;
    m.frost = undefined;
    await this.tweener.run(B.used.fade, (v) => (m.molten.alpha = 1 - v));
    if (m.frost === undefined) m.molten.visible = false;
  }

  /** Molten rims breathe slowly. */
  update(deltaMs: number): void {
    this.elapsed += deltaMs;
    const p = B.pulse;
    const glow = p.min + (p.max - p.min) * (0.5 + 0.5 * Math.sin((this.elapsed / p.period) * PHASE_FULL));
    for (const m of this.marks) {
      // The glow rides on the rim: shown with it, fading with it.
      m.glow.visible = m.molten.visible;
      if (m.glow.visible) m.glow.alpha = glow * m.molten.alpha;
    }
  }
}

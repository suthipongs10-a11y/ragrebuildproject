import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { pickArt, pingPong } from '../anim/livingBoardArt';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut } from '../anim/tween';
import type { Point } from './arcMath';

const B = TUNING.living.beacon;
const TAU = Math.PI * 2;
const SLICES = 14;
/** Slice brightness climbs toward the tile, so the beam dissolves upward. */
const FADE_CURVE = 1.6;
/** Layer widths from the soft outside to the bright core. */
const LAYER_WIDTH = [1, 0.72, 0.48, 0.3, 0.16];

/** What the destination promises: something good, a trap, a gamble, or nothing special (the gate). */
export type BeaconKind = keyof typeof B.colors;

/**
 * A column of light rising from the tile the roll points at, with motes drifting up it, shown while the player decides.
 * A good tile's icon hops eagerly (`onBounce`); a trap flickers red. Built once and only moved, tinted and faded.
 */
export class TargetBeacon extends Container {
  private readonly beam = new Graphics();
  private readonly pool = new Graphics();
  private readonly warn = new Graphics();
  private readonly motes: Graphics[] = [];
  private readonly loop = new Sprite();
  private loopFrames: Texture[] = [];
  private kind: BeaconKind = 'plain';
  private index = -1;
  private clock = 0;
  private beat = 0;

  constructor(
    private readonly tileHalf: number,
    /** Called when a good tile should hop. */
    private readonly onBounce: (index: number) => void,
  ) {
    super();
    this.eventMode = 'none';
    const slice = B.height / SLICES;
    LAYER_WIDTH.slice(0, B.layers).forEach((share, layer) => {
      const w = B.width * share;
      const strength = (layer + 1) / B.layers;
      for (let i = 0; i < SLICES; i++) {
        const fade = ((i + 1) / SLICES) ** FADE_CURVE;
        this.beam.rect(-w / 2, -B.height + i * slice, w, slice + 0.5).fill({ color: 0xffffff, alpha: fade * strength * (1 / B.layers + 0.12) });
      }
    });
    this.pool.circle(0, 0, tileHalf * B.pool).fill({ color: 0xffffff, alpha: 0.5 }).circle(0, 0, tileHalf * B.pool * 0.6).fill({ color: 0xffffff, alpha: 0.5 });
    const { pad, radius } = B.warn;
    const half = tileHalf + pad;
    this.warn.roundRect(-half, -half, half * 2, half * 2, radius).fill(0xffffff);
    this.warn.tint = B.colors.trap;
    for (const g of [this.beam, this.pool, this.warn]) g.blendMode = 'add';
    for (let i = 0; i < B.motes; i++) {
      const mote = new Graphics().circle(0, 0, B.moteSize).fill(0xffffff);
      mote.blendMode = 'add';
      this.motes.push(mote);
    }
    this.loop.anchor.set(0.5);
    this.loop.blendMode = 'add';
    this.addChild(this.pool, this.warn, this.beam, this.loop, ...this.motes);
    this.visible = false;
  }

  /** Lights the beacon over tile `index` at `at`; the same tile again keeps its clock (no restart on a refresh). */
  show(index: number, at: Point, kind: BeaconKind): void {
    if (this.visible && index === this.index && kind === this.kind) return;
    this.index = index;
    this.kind = kind;
    this.clock = 0;
    this.beat = kind === 'good' ? B.bounce.every - B.bounce.first : 0;
    this.position.set(at.x, at.y);
    const color = B.colors[kind];
    const art = pickArt('targetBeacon');
    this.loopFrames = art?.textures ?? [];
    this.loop.visible = art !== null;
    this.beam.visible = art === null;
    if (art) {
      const first = art.textures[0] as Texture;
      this.loop.texture = first;
      this.loop.scale.set(art.choice.size / first.width);
      this.loop.y = -(art.choice.lift ?? 0);
      this.loop.tint = color;
      this.loop.blendMode = art.blend;
    }
    this.beam.tint = color;
    this.pool.tint = color;
    for (const mote of this.motes) mote.tint = color;
    this.visible = true;
    this.update(0);
  }

  hide(): void {
    this.visible = false;
    this.index = -1;
  }

  update(deltaMs: number): void {
    if (!this.visible) return;
    const calm = prefersReducedMotion();
    this.clock += deltaMs;
    const grow = calm ? 1 : easeOut(Math.min(1, this.clock / B.grow));
    const wave = calm ? 0 : 0.5 + 0.5 * Math.sin((this.clock / B.period) * TAU);
    const level = B.alpha * (1 - B.pulse * wave);
    this.beam.scale.set(1, grow);
    this.beam.alpha = level;
    // Painted art brings its own glow at the foot of the beam.
    this.pool.alpha = this.loop.visible ? 0 : B.poolAlpha * grow * (1 - B.pulse * wave);
    if (this.loop.visible && this.loopFrames.length > 0) {
      this.loop.texture = this.loopFrames[calm ? 0 : pingPong(Math.floor(this.clock / TUNING.fx.loopFrame), this.loopFrames.length)] as Texture;
      this.loop.alpha = grow * B.artAlpha * (1 - B.pulse * wave);
    }
    this.motes.forEach((mote, i) => {
      // Painted art brings its own sparkles; the drawn motes only rise up the drawn beam.
      if (this.loop.visible || calm) {
        mote.visible = false;
        return;
      }
      mote.visible = true;
      const u = ((this.clock / B.moteLife + i / this.motes.length) % 1 + 1) % 1;
      mote.position.set(Math.sin((u + i * 0.37) * TAU) * B.moteSpread * (1 - u * 0.5), -u * B.moteRise * grow);
      mote.alpha = grow * Math.sin(u * Math.PI);
      mote.scale.set(1 - u * 0.5);
    });
    this.warn.visible = this.kind === 'trap';
    if (this.kind === 'trap') this.flicker(calm);
    if (this.kind === 'good' && !calm) {
      this.beat += deltaMs;
      if (this.beat >= B.bounce.every) {
        this.beat = 0;
        this.onBounce(this.index);
      }
    }
  }

  /** A few fast red flickers, then a rest; reduced motion holds a steady faint wash. */
  private flicker(calm: boolean): void {
    const { every, time, flickers, alpha } = B.warn;
    if (calm) {
      this.warn.alpha = alpha * 0.5;
      return;
    }
    const t = this.clock % every;
    this.warn.alpha = t < time ? alpha * Math.abs(Math.sin((t / time) * Math.PI * flickers)) * (1 - t / time) : 0;
  }
}

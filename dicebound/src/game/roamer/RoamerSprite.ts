import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import type { GameAssets } from '../assets';
import { ROAMER_ART, type RoamerKind } from '../anim/roamerArt';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { arc, easeOut, type Tweener } from '../anim/tween';

const R = ROAMER_TUNING;
const TAU = Math.PI * 2;
/** Height of every pack-14 roamer frame in source px. */
const FRAME = 256;

/**
 * One roamer standing on the board: a contact shadow and its picture, feet on the container's origin. Idles by
 * swapping its two frames with a small bob; walks by hopping; reacts by holding its reaction frame. Built once per
 * roamer and reused for the whole run.
 */
export class RoamerSprite extends Container {
  readonly body = new Sprite();
  private readonly shadow = new Graphics();
  /** The soft dark disc behind the body; it follows the body up a hop. */
  private readonly backing = new Graphics();
  private readonly idle: [Texture, Texture];
  private readonly reactTex: Texture;
  private readonly hopTex: Texture;
  private held: Texture | null = null;
  private clock: number;
  private readonly frameMs: number;
  /** 1 faces the way the art is drawn (left); -1 is mirrored. */
  private facing: 1 | -1 = 1;
  /** Hop height, punch scale and the slot's share of the tile: all set by tweens or the layout, read every frame. */
  lift = 0;
  punch = 1;
  slotScale = 1;
  /** A little extra size (Tollgnaw's sack). */
  grow = 1;
  /** Bobbing and frame swaps run only while it stands still. */
  still = true;
  /** Where its slot on the tile puts its feet; tweens move it away from here and the layout brings it back. */
  readonly home = { x: 0, y: 0 };

  constructor(
    readonly kind: RoamerKind,
    assets: GameAssets,
    seed: number,
  ) {
    super();
    const look = ROAMER_ART[kind];
    this.idle = [assets.frame(look.idle[0]), assets.frame(look.idle[1])];
    this.reactTex = assets.frame(look.react);
    this.hopTex = assets.frame(look.hop);
    this.body.anchor.set(0.5, 1);
    this.body.texture = this.idle[0];
    const s = R.sprite.shadow;
    const height = R.sprite.height[kind];
    const ring = R.sprite.ring;
    const back = R.sprite.backing;
    for (let i = 0; i < back.bands; i++) this.backing.circle(0, -height * back.rise, height * back.radius * (1 - i / (back.bands + 1))).fill({ color: s.color, alpha: back.alpha });
    this.shadow.ellipse(0, 0, height * s.rx, height * s.ry).fill({ color: s.color, alpha: s.alpha });
    this.shadow.ellipse(0, 0, height * ring.rx, height * ring.ry).stroke({ width: ring.line, color: R.colors[kind], alpha: ring.alpha });
    this.addChild(this.shadow, this.backing, this.body);
    this.eventMode = 'none';
    this.frameMs = (kind === 'purse' ? R.idle.purseFrameMs : R.idle.frameMs) + (seed % 3) * R.idle.jitter;
    this.clock = seed * R.idle.jitter;
    this.apply();
  }

  /** Shows the reaction frame (or the hop frame) until `hold(null)`. */
  hold(frame: 'react' | 'hop' | null): void {
    this.held = frame === 'react' ? this.reactTex : frame === 'hop' ? this.hopTex : null;
    this.apply();
  }

  /** Turns to face a move by `dx` (the art faces left); no turn for a straight up or down step. */
  face(dx: number): void {
    if (Math.abs(dx) < 1) return;
    this.facing = dx < 0 ? 1 : -1;
  }

  setHome(x: number, y: number, slotScale: number): void {
    this.home.x = x;
    this.home.y = y;
    this.slotScale = slotScale;
  }

  /** Back to its slot, standing (its alpha is the intent's business). */
  settle(): void {
    this.position.set(this.home.x, this.home.y);
    this.lift = 0;
    this.punch = 1;
    this.still = true;
    this.hold(null);
  }

  update(deltaMs: number): void {
    this.clock += deltaMs;
    this.apply();
  }

  private apply(): void {
    const calm = prefersReducedMotion();
    const standing = this.still && this.held === null;
    // Reduced motion: one frame, no bob (the purse's second frame is a hop and would read as motion).
    const swap = standing && !calm && Math.floor(this.clock / this.frameMs) % 2 === 1;
    this.body.texture = this.held ?? (swap ? this.idle[1] : this.idle[0]);
    const bob = standing && !calm ? R.idle.bob * (0.5 + 0.5 * Math.sin((this.clock / R.idle.period) * TAU)) : 0;
    const scale = (R.sprite.height[this.kind] / FRAME) * this.slotScale * this.punch;
    this.body.scale.set(scale * this.grow * this.facing, scale * this.grow);
    this.body.y = -this.lift - bob;
    this.backing.y = this.body.y;
    this.backing.scale.set(scale * this.grow * (FRAME / R.sprite.height[this.kind]));
    this.shadow.scale.set(this.slotScale * Math.max(0.4, 1 - this.lift / (R.hop.height * 3)));
  }

  /** One hop to (x, y); `height` 0 slides. Reduced motion always slides. */
  hopTo(tweener: Tweener, x: number, y: number, time: number, height: number): Promise<void> {
    const ax = this.x;
    const ay = this.y;
    const h = prefersReducedMotion() ? 0 : height;
    this.face(x - ax);
    this.still = false;
    if (h > 0) this.hold('hop');
    return tweener.run(time, (t) => {
      this.position.set(ax + (x - ax) * t, ay + (y - ay) * t);
      this.lift = h * arc(t);
    });
  }

  /** Pops into being at its home (from nothing to a little too big and back). */
  popIn(tweener: Tweener): Promise<void> {
    this.settle();
    this.alpha = 1;
    if (prefersReducedMotion()) return Promise.resolve();
    const p = R.pop;
    this.punch = p.from;
    return tweener.run(p.time, (t) => {
      this.punch = t < 0.6 ? p.from + (p.overshoot - p.from) * easeOut(t / 0.6) : p.overshoot - (p.overshoot - 1) * ((t - 0.6) / 0.4);
    });
  }

  /** A quick swell and back (growing, being hit). */
  pulse(tweener: Tweener, peak: number = R.react.punch, time: number = R.react.punchTime): Promise<void> {
    if (prefersReducedMotion()) return Promise.resolve();
    return tweener.run(time, (t) => {
      this.punch = 1 + (peak - 1) * arc(t);
    });
  }

  /** Fades out while drifting by (dx, dy). */
  fadeOut(tweener: Tweener, dx: number, dy: number, time: number = R.leave.time): Promise<void> {
    const ax = this.x;
    const ay = this.y;
    const move = prefersReducedMotion() ? 0 : 1;
    return tweener.run(time, (t) => {
      this.position.set(ax + dx * t * move, ay + dy * t * move);
      this.alpha = 1 - t;
    });
  }
}

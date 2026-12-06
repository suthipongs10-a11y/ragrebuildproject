import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import { drawShape } from './fxShapes';
import type { LandingStyle, ShapeId } from './landingStyles';

interface Point {
  x: number;
  y: number;
}

interface Particle {
  g: Graphics;
  shape: ShapeId;
  vx: number;
  vy: number;
  spin: number;
  rot0: number;
  scale: number;
  delay: number;
  sx: number;
  sy: number;
  launched: boolean;
}

const TAU = Math.PI * 2;
const HALO_LAYERS = 6;
const BREATH_PERIOD = 700;
const BREATH_DEPTH = 0.18;

/** Small deterministic generator: bursts look random but never touch Math.random. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Everything that comes off a tile when the pawn lands: flash, shockwave ring, crack and a fountain of particles.
 * Shapes, rings and flashes are pooled; a burst is one tween that moves all of its particles by formula.
 */
export class LandingFx extends Container {
  private readonly shapes = new Map<ShapeId, Graphics[]>();
  private readonly rings: Graphics[] = [];
  private readonly flashes: Graphics[] = [];
  private readonly cracks: Graphics[] = [];
  private readonly halo = new Container();
  private readonly haloLayers: Graphics[] = [];
  private haloLevel = 0;
  private haloWanted = false;
  private clock = 0;
  private live = 0;
  private seed = 1;

  constructor(
    private readonly tweener: Tweener,
    private readonly tileHalf: number,
  ) {
    super();
    this.eventMode = 'none';
    for (let i = 0; i < HALO_LAYERS; i++) {
      const layer = new Graphics().circle(0, 0, TUNING.landing.die.radius * (0.55 + (i / HALO_LAYERS) * 0.7)).fill({ color: 0xffffff, alpha: 0.3 });
      this.haloLayers.push(layer);
      this.halo.addChild(layer);
    }
    this.halo.blendMode = 'add';
    this.halo.visible = false;
    this.addChild(this.halo);
  }

  private take(pool: Graphics[], make: () => Graphics): Graphics {
    const g = pool.pop() ?? make();
    g.blendMode = 'add';
    g.alpha = 1;
    g.scale.set(1);
    g.rotation = 0;
    this.addChild(g);
    return g;
  }

  private give(pool: Graphics[], g: Graphics): void {
    this.removeChild(g);
    pool.push(g);
  }

  /** Tile-sized wash that fades out: the "something happened here" flash. */
  flash(at: Point, color: number, alpha: number, time: number): Promise<void> {
    const f = TUNING.landing.flash;
    const half = this.tileHalf + f.pad;
    const g = this.take(this.flashes, () => new Graphics().roundRect(-half, -half, half * 2, half * 2, f.radius).fill(0xffffff));
    g.position.set(at.x, at.y);
    g.tint = color;
    return this.tweener
      .run(time, (t) => {
        g.alpha = alpha * (1 - t) * (1 - t);
        g.scale.set(1 + 0.18 * t);
      })
      .then(() => this.give(this.flashes, g));
  }

  /** Two shockwave rings: a sharp one, then a softer one in the accent colour. */
  rings2(at: Point, color: number, accent: number, scale = 1): void {
    if (prefersReducedMotion()) return;
    const r = TUNING.landing.ring;
    this.ring(at, color, r.to * scale, 0);
    this.ring(at, accent, r.secondTo * scale, r.gap);
  }

  private ring(at: Point, color: number, to: number, delay: number): void {
    const r = TUNING.landing.ring;
    void this.tweener.wait(delay).then(() => {
      const g = this.take(this.rings, () => new Graphics().circle(0, 0, r.radius).stroke({ width: r.line, color: 0xffffff }));
      g.position.set(at.x, at.y);
      g.tint = color;
      return this.tweener
        .run(r.time, (t) => {
          g.scale.set(r.from + (to - r.from) * t);
          g.alpha = r.alpha * (1 - t);
        }, easeOut)
        .then(() => this.give(this.rings, g));
    });
  }

  /** A jagged crack across the tile, for risk tiles. */
  crack(at: Point): void {
    if (prefersReducedMotion()) return;
    const c = TUNING.landing.crack;
    const g = this.take(this.cracks, () => new Graphics());
    const rand = rng(this.seed++ * 7919);
    g.clear();
    for (const [width, color, alpha] of [[c.width, 0x6a0818, 0.85], [c.width * 0.35, 0xffffff, 1]] as const) {
      const start = rand() * TAU;
      for (let i = 0; i < c.rays; i++) {
        const a = start + (i / c.rays) * TAU + (rand() - 0.5) * c.jitter;
        let radius = c.inner;
        g.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
        while (radius < c.outer) {
          radius += 24 + rand() * 22;
          const b = a + (rand() - 0.5) * c.jitter * 1.4;
          g.lineTo(Math.cos(b) * radius, Math.sin(b) * radius);
        }
        g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
      }
    }
    g.position.set(at.x, at.y);
    void this.tweener
      .run(c.time, (t) => {
        g.scale.set(0.7 + 0.5 * easeOut(t));
        g.alpha = t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
      })
      .then(() => this.give(this.cracks, g));
  }

  /** The fountain: `target` is where travelling particles end up (a counter or the battle panel). */
  burst(at: Point, style: LandingStyle, target: Point | null): void {
    if (prefersReducedMotion()) return;
    const p = TUNING.landing.particles;
    const count = Math.min(style.count, p.perBurst, p.cap - this.live);
    if (count <= 0) return;
    const rand = rng(this.seed++ * 104729);
    const list: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const shape = i % 2 === 0 ? style.shape : style.alt;
      const g = this.shapeGraphic(shape);
      g.tint = i % 3 === 2 ? style.accent : style.color;
      g.blendMode = style.additive ? 'add' : 'normal';
      g.position.set(at.x, at.y);
      const angle = -Math.PI / 2 + (rand() * 2 - 1) * style.cone;
      const speed = style.speed * (0.5 + rand() * 0.7);
      const scale = (style.size / (2 * 16)) * p.size * (0.8 + rand() * 0.4);
      // Sparks and shards point along their flight; the rest tumble.
      const aimed = shape === 'spark' || shape === 'shard';
      const rot0 = aimed ? angle + (shape === 'shard' ? Math.PI / 2 : 0) : rand() * TAU;
      list.push({ g, shape, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, spin: aimed ? 0 : (rand() - 0.5) * p.spin, rot0, scale, delay: rand() * p.stagger, sx: 0, sy: 0, launched: false });
      this.live++;
    }
    const launch = target ? p.launch : style.life;
    const total = target ? p.launch + p.stagger + p.travel : style.life;
    void this.tweener
      .run(total, (t) => this.stepBurst(list, at, style, target, t * total, launch))
      .then(() => {
        for (const part of list) {
          this.removeChild(part.g);
          this.shapes.get(part.shape)?.push(part.g);
          this.live--;
        }
      });
  }

  private shapeGraphic(shape: ShapeId): Graphics {
    let pool = this.shapes.get(shape);
    if (!pool) {
      pool = [];
      this.shapes.set(shape, pool);
    }
    const g = pool.pop() ?? drawShape(shape);
    g.alpha = 1;
    this.addChild(g);
    return g;
  }

  private stepBurst(list: Particle[], at: Point, style: LandingStyle, target: Point | null, ms: number, launch: number): void {
    const p = TUNING.landing.particles;
    const s = Math.min(ms, launch) / 1000;
    const reach = (1 - Math.exp(-p.drag * s)) / p.drag;
    for (const part of list) {
      const { g } = part;
      let x = at.x + part.vx * reach;
      let y = at.y + part.vy * reach + 0.5 * style.gravity * s * s;
      let size = Math.min(1, ms / p.grow) * (2 - Math.min(1, ms / p.grow));
      let alpha = 1;
      if (target && ms >= launch) {
        if (!part.launched) {
          part.launched = true;
          part.sx = x;
          part.sy = y;
        }
        const u = Math.min(1, Math.max(0, (ms - launch - part.delay) / p.travel));
        const e = easeIn(u);
        x = part.sx + (target.x - part.sx) * e;
        y = part.sy + (target.y - part.sy) * e;
        size *= 1 - (1 - p.travelEnd) * e;
        alpha = u > 0.85 ? (1 - u) / 0.15 : 1;
      } else if (!target) {
        const u = ms / launch;
        alpha = u > 1 - p.shrinkShare ? (1 - u) / p.shrinkShare : 1;
        size *= 0.55 + 0.45 * alpha;
      }
      g.position.set(x, y);
      g.scale.set(Math.max(0, part.scale * size));
      g.alpha = Math.max(0, alpha);
      g.rotation = part.rot0 + part.spin * s;
    }
  }

  /** A pulse of light off the die as it settles. */
  dieRing(at: Point, color: number, strength: number): void {
    if (prefersReducedMotion()) return;
    const d = TUNING.landing.die;
    const g = this.take(this.rings, () => new Graphics().circle(0, 0, TUNING.landing.ring.radius).stroke({ width: TUNING.landing.ring.line, color: 0xffffff }));
    g.position.set(at.x, at.y);
    g.tint = color;
    void this.tweener
      .run(d.ring, (t) => {
        g.scale.set(d.from + (d.to * strength - d.from) * t);
        g.alpha = d.alpha * (1 - t);
      }, easeOut)
      .then(() => this.give(this.rings, g));
  }

  /** Steady glow behind the die while a combo is pending (null puts it out). */
  setDieGlow(at: Point, color: number | null): void {
    this.haloWanted = color !== null;
    if (color === null) return;
    this.halo.position.set(at.x, at.y);
    for (const layer of this.haloLayers) layer.tint = color;
    this.halo.visible = true;
  }

  update(deltaMs: number): void {
    const d = TUNING.landing.die;
    this.clock += deltaMs;
    const target = this.haloWanted ? 1 : 0;
    this.haloLevel += (target - this.haloLevel) * Math.min(1, deltaMs / d.halo);
    if (this.haloLevel < 0.01 && !this.haloWanted) this.halo.visible = false;
    if (!this.halo.visible) return;
    const breath = 1 + Math.sin((this.clock / BREATH_PERIOD) * TAU) * BREATH_DEPTH;
    this.halo.alpha = this.haloLevel * d.haloAlpha * (prefersReducedMotion() ? 1 : breath);
    this.halo.scale.set(prefersReducedMotion() ? 1 : 0.95 + (breath - 1) * 0.5 + 0.05);
  }
}

import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { CHAIN_COLOR } from '../theme';

export interface Point {
  x: number;
  y: number;
}

/**
 * The tile an arc to `to` jumps from: the link before it along the same side of the ring, or the
 * landed tile for the first link. This makes a second link look like it hops on along the row.
 */
export function chainOrigin(from: number, to: number, size: number): number {
  const forward = (((to - from) % size) + size) % size;
  if (forward <= size - forward) return forward > 1 ? (from + forward - 1) % size : from;
  const back = size - forward;
  return back > 1 ? (((from - back + 1) % size) + size) % size : from;
}

/** Small deterministic generator: bolts look random but never touch Math.random. */
function jitterSource(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return (((x ^ (x >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

/** Pooled lightning bolts and spark bursts, drawn additively over the board. */
export class ChainBolts extends Container {
  private readonly pool: Graphics[] = [];
  private counter = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    this.eventMode = 'none';
  }

  private take(): Graphics {
    const g = this.pool.pop() ?? new Graphics();
    g.blendMode = 'add';
    g.alpha = 1;
    this.addChild(g);
    return g;
  }

  private give(g: Graphics): void {
    g.clear();
    this.removeChild(g);
    this.pool.push(g);
  }

  /** A zigzag from a to b, shortened at both ends so it leaves and enters the tile edges. */
  private path(a: Point, b: Point, rand: () => number): Point[] {
    const { segment, jitter, inset } = TUNING.combo.bolt;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    const start = { x: a.x + ux * inset, y: a.y + uy * inset };
    const span = Math.max(1, length - inset * 2);
    const steps = Math.max(2, Math.round(span / segment));
    const points: Point[] = [start];
    for (let i = 1; i < steps; i++) {
      const off = rand() * jitter;
      points.push({ x: start.x + ux * span * (i / steps) - uy * off, y: start.y + uy * span * (i / steps) + ux * off });
    }
    points.push({ x: b.x - ux * inset, y: b.y - uy * inset });
    return points;
  }

  private draw(g: Graphics, points: Point[], reach: number): void {
    const { glowWidth, glowAlpha, coreWidth } = TUNING.combo.bolt;
    const shown = Math.max(2, Math.ceil(points.length * reach));
    g.clear();
    const first = points[0];
    if (!first) return;
    for (const [width, color, alpha] of [[glowWidth, CHAIN_COLOR.glow, glowAlpha], [coreWidth, CHAIN_COLOR.core, 1]] as const) {
      g.moveTo(first.x, first.y);
      for (let i = 1; i < shown; i++) g.lineTo(points[i]?.x ?? first.x, points[i]?.y ?? first.y);
      g.stroke({ width, color, alpha, join: 'round', cap: 'round' });
    }
  }

  /** Strikes from a to b: grows along the path, flickers with fresh jitter, then fades on its own. Resolves once it has arrived. */
  async strike(a: Point, b: Point): Promise<void> {
    const { grow, flicker, redraws, fade, calmHold } = TUNING.combo.bolt;
    const g = this.take();
    const seed = (this.counter += 1) * 7919;
    if (prefersReducedMotion()) {
      this.draw(g, this.path(a, b, jitterSource(seed)), 1);
      await this.tweener.wait(calmHold);
    } else {
      await this.tweener.run(grow, (v) => this.draw(g, this.path(a, b, jitterSource(seed)), v), easeOut);
      for (let i = 1; i < redraws; i++) {
        this.draw(g, this.path(a, b, jitterSource(seed + i * 104729)), 1);
        await this.tweener.wait(flicker);
      }
    }
    void this.tweener.run(prefersReducedMotion() ? flicker : fade, (v) => (g.alpha = 1 - v)).then(() => this.give(g));
  }

  /** A few short rays thrown out from a point. */
  spark(at: Point): Promise<void> {
    const { sparks, sparkLength, sparkSpread, sparkWidth, sparkTime, sparkScale } = TUNING.combo.bolt;
    const g = this.take();
    g.position.set(at.x, at.y);
    const rand = jitterSource((this.counter += 1) * 31337);
    const angles = Array.from({ length: sparks }, (_, i) => (i / sparks) * Math.PI * 2 + rand() * sparkSpread * 0.25);
    return this.tweener
      .run(sparkTime, (v) => {
        g.clear();
        for (const angle of angles) {
          const near = sparkLength * v * sparkScale;
          const far = near + sparkLength * (1 - v) * sparkScale;
          g.moveTo(Math.cos(angle) * near, Math.sin(angle) * near).lineTo(Math.cos(angle) * far, Math.sin(angle) * far);
        }
        g.stroke({ width: sparkWidth, color: CHAIN_COLOR.core, alpha: 1 - v, cap: 'round' });
      }, easeOut)
      .then(() => {
        g.position.set(0, 0);
        this.give(g);
      });
  }
}

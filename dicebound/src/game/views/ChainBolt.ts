import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { artStore } from '../artStore';
import { LAYOUT } from '../layout';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { CHAIN_COLOR } from '../theme';
import { arcBetween, arcPoint, arcTangent, type Arc, type Point } from './arcMath';

const TAU = Math.PI * 2;
const FLASH_RADIUS = 14;
const BRANCH_STEPS = 3;

interface Shape {
  main: Point[];
  /** Each branch leaves the main bolt at main[from] and is only shown once the bolt has reached it. */
  branches: Array<{ from: number; points: Point[] }>;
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

/** Pooled lightning, tile flashes and spark bursts drawn over the board. */
export class ChainBolts extends Container {
  private readonly pool: Graphics[] = [];
  private readonly centre: Point = { x: LAYOUT.board.size / 2, y: LAYOUT.board.size / 2 };
  private counter = 0;
  /** Pack 09 bolt art laid along the chord between two tiles, over the drawn arc. */
  private readonly art = new Sprite();
  private artFrames: Texture[] = [];

  constructor(
    private readonly tweener: Tweener,
    private readonly tileHalf: number,
  ) {
    super();
    this.eventMode = 'none';
    this.art.anchor.set(0.5);
    this.art.blendMode = 'add';
    this.art.visible = false;
  }

  /** Lays the bolt art from a to b and steps its frames over `time` ms (the sequence is 4 frames of one crackling bolt). */
  private async zap(a: Point, b: Point, time: number): Promise<void> {
    const store = artStore();
    if (this.artFrames.length === 0 && store) this.artFrames = store.sequence('fx_chain_lightning');
    const frames = this.artFrames;
    const first = frames[0];
    if (!first) return;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    this.art.texture = first;
    this.art.position.set((a.x + b.x) / 2, (a.y + b.y) / 2);
    this.art.rotation = Math.atan2(b.y - a.y, b.x - a.x);
    this.art.scale.set(length / first.width);
    this.art.visible = true;
    this.addChild(this.art);
    await this.tweener.run(time, (v) => {
      this.art.texture = frames[Math.min(frames.length - 1, Math.floor(v * frames.length))] as Texture;
      this.art.alpha = 1 - v * v;
    });
    this.art.visible = false;
  }

  private take(additive: boolean): Graphics {
    const g = this.pool.pop() ?? new Graphics();
    g.blendMode = additive ? 'add' : 'normal';
    g.alpha = 1;
    g.scale.set(1);
    this.addChild(g);
    return g;
  }

  private give(g: Graphics): void {
    g.clear();
    g.position.set(0, 0);
    this.removeChild(g);
    this.pool.push(g);
  }

  /** The zigzag along an arc (ends fixed, middle jittered across the curve) plus a few short side branches. */
  private shape(arc: Arc, rand: () => number): Shape {
    const { segment, jitter, branches, branchLength } = TUNING.combo.bolt;
    const steps = Math.max(3, Math.round(arc.length / segment));
    const main: Point[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = arcPoint(arc, t);
      const dir = arcTangent(arc, t);
      const off = i === 0 || i === steps ? 0 : rand() * jitter * Math.sin(Math.PI * t) ** 0.5;
      main.push({ x: p.x - dir.y * off, y: p.y + dir.x * off });
    }
    const out: Shape = { main, branches: [] };
    for (let k = 0; k < branches; k++) {
      const from = 1 + Math.floor(((rand() + 1) / 2) * (steps - 1) * 0.999);
      const start = main[Math.min(from, steps - 1)];
      if (!start) continue;
      const dir = arcTangent(arc, from / steps);
      // Leave at a slant to either side, then wander on.
      const slant = (rand() > 0 ? 1 : -1) * (0.5 + Math.abs(rand()) * 0.7);
      const angle = Math.atan2(dir.y, dir.x) + slant;
      const length = branchLength * (0.6 + Math.abs(rand()) * 0.4);
      const points = [start];
      for (let i = 1; i <= BRANCH_STEPS; i++) {
        const wobble = rand() * 0.5;
        points.push({ x: start.x + Math.cos(angle + wobble) * length * (i / BRANCH_STEPS), y: start.y + Math.sin(angle + wobble) * length * (i / BRANCH_STEPS) });
      }
      out.branches.push({ from: Math.min(from, steps - 1), points });
    }
    return out;
  }

  private draw(g: Graphics, shape: Shape, reach: number): void {
    const { under, underAlpha, glowWidth, glowAlpha, bodyWidth, coreWidth, branchWidth } = TUNING.combo.bolt;
    const shown = Math.max(2, Math.ceil(shape.main.length * reach));
    g.clear();
    const layers = [
      [under, CHAIN_COLOR.under, underAlpha],
      [glowWidth, CHAIN_COLOR.glow, glowAlpha],
      [bodyWidth, CHAIN_COLOR.glow, 0.95],
      [coreWidth, CHAIN_COLOR.core, 1],
    ] as const;
    for (const [width, color, alpha] of layers) {
      const first = shape.main[0];
      if (!first) return;
      g.moveTo(first.x, first.y);
      for (let i = 1; i < shown; i++) g.lineTo(shape.main[i]?.x ?? first.x, shape.main[i]?.y ?? first.y);
      g.stroke({ width, color, alpha, join: 'round', cap: 'round' });
      for (const branch of shape.branches) {
        const [start, ...rest] = branch.points;
        if (!start || branch.from >= shown) continue;
        g.moveTo(start.x, start.y);
        for (const p of rest) g.lineTo(p.x, p.y);
        g.stroke({ width: width * branchWidth, color, alpha, join: 'round', cap: 'round' });
      }
    }
  }

  /** Strikes from a to b along an arc across the board: grows, flickers with fresh jitter, then fades on its own. Resolves once it has arrived. */
  async strike(a: Point, b: Point): Promise<void> {
    const { bulge, bulgeMax, inset, grow, flicker, redraws, fade, calmHold } = TUNING.combo.bolt;
    const arc = arcBetween(a, b, this.centre, bulge, bulgeMax, inset);
    const g = this.take(false);
    const seed = (this.counter += 1) * 7919;
    const calm = prefersReducedMotion();
    if (!calm) void this.zap(a, b, grow + flicker * redraws);
    if (calm) {
      this.draw(g, this.shape(arc, jitterSource(seed)), 1);
      await this.tweener.wait(calmHold);
    } else {
      await this.tweener.run(grow, (v) => this.draw(g, this.shape(arc, jitterSource(seed)), v), easeOut);
      for (let i = 1; i < redraws; i++) {
        this.draw(g, this.shape(arc, jitterSource(seed + i * 104729)), 1);
        await this.tweener.wait(flicker);
      }
    }
    void this.tweener.run(calm ? flicker : fade, (v) => (g.alpha = 1 - v)).then(() => this.give(g));
  }

  /** A bright burst over a whole tile: a white plate that swells and fades. Reduced motion keeps the plate but not the swell. */
  flash(at: Point): Promise<void> {
    const { flash, flashAlpha, flashGrow, flashPad } = TUNING.combo.hit;
    const g = this.take(false);
    const half = this.tileHalf + flashPad;
    g.position.set(at.x, at.y);
    g.roundRect(-half, -half, half * 2, half * 2, FLASH_RADIUS).fill({ color: CHAIN_COLOR.core, alpha: flashAlpha }).stroke({ width: TUNING.combo.preview.outline, color: CHAIN_COLOR.glow });
    const calm = prefersReducedMotion();
    return this.tweener
      .run(calm ? flash / 2 : flash, (v) => {
        g.alpha = 1 - v;
        if (!calm) g.scale.set(1 + flashGrow * v);
      }, easeOut)
      .then(() => this.give(g));
  }

  /** Rays thrown out from a point. */
  spark(at: Point): Promise<void> {
    const { sparks, sparkLength, sparkSpread, sparkWidth, sparkTime, sparkScale } = TUNING.combo.bolt;
    const g = this.take(true);
    g.position.set(at.x, at.y);
    const rand = jitterSource((this.counter += 1) * 31337);
    const angles = Array.from({ length: sparks }, (_, i) => (i / sparks) * TAU + rand() * sparkSpread * 0.25);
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
      .then(() => this.give(g));
  }
}

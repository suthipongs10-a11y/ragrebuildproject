import { Container, Graphics, GraphicsContext } from 'pixi.js';
import type { Ease, Tweener } from '../anim/tween';
import { easeIn, easeOut } from '../anim/tween';
import { LAYOUT } from '../layout';
import { SKILL_COLOR } from '../theme';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';
import { ParticlePool } from './particles';
import type { CastCtx } from './types';

const WHITE = 0xffffff;
const UNDER_PAD = 6;
const UNDER_ALPHA = 0.65;
const MID_LIFT = 90;
const contexts = new Map<string, GraphicsContext>();

/** A Graphics that shares one cached context: a shape is drawn once and reused by every cast. */
export function shape(key: string, draw: (c: GraphicsContext) => void): Graphics {
  let ctx = contexts.get(key);
  if (!ctx) {
    ctx = new GraphicsContext();
    draw(ctx);
    contexts.set(key, ctx);
  }
  return new Graphics(ctx);
}

function mix(a: number, b: number, k: number): number {
  const channel = (shift: number): number => Math.round(((a >> shift) & 0xff) * (1 - k) + ((b >> shift) & 0xff) * k);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

export interface RingSpec {
  rx: number;
  ry: number;
  color: number;
  line: number;
  time: number;
  from: number;
  to: number;
  alpha?: number;
}

export interface StarSpec {
  points: number;
  outer: number;
  inner: number;
  color: number;
  time: number;
  spin?: number;
}

/** Shared drawing and timing helpers for the skill effects; everything lands on the battle's effect layer. */
export class FxKit {
  readonly parts: ParticlePool;

  constructor(
    readonly battle: BattleView,
    readonly tweener: Tweener,
  ) {
    this.parts = new ParticlePool(battle.fx, tweener);
  }

  add<T extends Container>(node: T): T {
    this.battle.fx.addChild(node);
    return node;
  }

  drop(node: Container): void {
    this.battle.fx.removeChild(node);
    node.destroy();
  }

  /** Where hits land on an actor. */
  mid(actor: Actor): { x: number; y: number } {
    return { x: actor.x, y: actor.y - MID_LIFT };
  }

  fx(prefix: string, x: number, y: number, scale = 1, tint: number = WHITE): Promise<void> {
    return this.battle.fx.play(prefix, x, y, scale, tint);
  }

  shake(amount: number): void {
    this.battle.shake(amount);
  }

  /** Runs `update(t)` for `time`, then removes `node`. */
  life(node: Container, time: number, update: (t: number) => void, ease?: Ease): Promise<void> {
    return this.tweener.run(time, update, ease).then(() => this.drop(node));
  }

  /** Flat or round expanding (or, with from > to, closing) ring with a dark rim so it reads on any ground. */
  ring(x: number, y: number, o: RingSpec): Promise<void> {
    const g = new Graphics();
    g.ellipse(0, 0, o.rx, o.ry).stroke({ width: o.line + UNDER_PAD, color: SKILL_COLOR.dark, alpha: UNDER_ALPHA });
    g.ellipse(0, 0, o.rx, o.ry).stroke({ width: o.line, color: o.color });
    g.position.set(x, y);
    this.add(g);
    const alpha = o.alpha ?? 1;
    return this.life(g, o.time, (t) => {
      g.scale.set(o.from + (o.to - o.from) * t);
      g.alpha = alpha * (1 - t * t);
    }, easeOut);
  }

  /** A spiky burst: dark outline, bright body. */
  star(x: number, y: number, o: StarSpec): Promise<void> {
    const g = shape(`star${o.points}:${o.outer}:${o.inner}`, (c) => {
      const pts: number[] = [];
      for (let i = 0; i < o.points * 2; i++) {
        const radius = i % 2 === 0 ? o.outer : o.inner;
        const angle = (i / (o.points * 2)) * Math.PI * 2 - Math.PI / 2;
        pts.push(Math.cos(angle) * radius, Math.sin(angle) * radius);
      }
      c.poly(pts).fill(WHITE).stroke({ width: UNDER_PAD, color: SKILL_COLOR.dark });
    });
    g.tint = o.color;
    g.position.set(x, y);
    this.add(g);
    const spin = o.spin ?? 0;
    return this.life(g, o.time, (t) => {
      g.scale.set(0.4 + 0.75 * easeOut(Math.min(1, t * 2.2)));
      g.rotation = spin * t;
      g.alpha = t < 0.5 ? 1 : 1 - (t - 0.5) * 2;
    });
  }

  /** A bright stroke that shoots out from its start, then fades. */
  line(x1: number, y1: number, x2: number, y2: number, color: number, width: number, time: number): Promise<void> {
    const g = new Graphics();
    const length = Math.hypot(x2 - x1, y2 - y1);
    g.moveTo(0, 0).lineTo(length, 0).stroke({ width: width + UNDER_PAD, color: SKILL_COLOR.dark, alpha: UNDER_ALPHA, cap: 'round' });
    g.moveTo(0, 0).lineTo(length, 0).stroke({ width, color, cap: 'round' });
    g.position.set(x1, y1);
    g.rotation = Math.atan2(y2 - y1, x2 - x1);
    this.add(g);
    return this.life(g, time, (t) => {
      g.scale.x = Math.min(1, t * 3);
      g.alpha = t < 0.4 ? 1 : 1 - (t - 0.4) / 0.6;
    });
  }

  flashActor(actor: Actor, color: number, time: number): void {
    void this.tweener.run(time, (t) => {
      actor.body.tint = mix(color, WHITE, easeIn(t));
    }).then(() => {
      actor.body.tint = WHITE;
    });
  }

  flashScreen(color: number, alpha: number, time: number): void {
    const g = new Graphics().rect(0, 0, LAYOUT.battle.width, LAYOUT.battle.height).fill(color);
    this.add(g);
    void this.life(g, time, (t) => {
      g.alpha = alpha * (1 - t);
    });
  }

  /** Moves an actor's body over `time`, e.g. a rear-back or a lunge. */
  async moveBody(actor: Actor, x: number, y: number, time: number, ease: Ease = easeOut): Promise<void> {
    const fromX = actor.body.x;
    const fromY = actor.body.y;
    await this.tweener.run(time, (t) => {
      actor.body.x = fromX + (x - fromX) * t;
      actor.body.y = fromY + (y - fromY) * t;
    }, ease);
  }

  /** Holds the effect until the travelling wave of `c` has passed `x`. */
  async waitWave(c: CastCtx, x: number): Promise<void> {
    while (c.wave.live && (c.wave.x - x) * c.dir < 0) await this.tweener.wait(1);
  }

  /** Drives `c.wave.x` from `from` to `to`; hits that call waitWave land as it passes. */
  runWave(c: CastCtx, from: number, to: number, time: number, ease: Ease = easeOut, each?: (t: number, x: number) => void): Promise<void> {
    c.wave.x = from;
    c.wave.live = true;
    return this.tweener.run(time, (t) => {
      c.wave.x = from + (to - from) * t;
      each?.(t, c.wave.x);
    }, ease).then(() => {
      c.wave.live = false;
    });
  }
}

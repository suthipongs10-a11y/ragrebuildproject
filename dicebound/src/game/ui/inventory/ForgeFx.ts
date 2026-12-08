import { Container, Graphics, Sprite } from 'pixi.js';
import type { DustId } from '../../../data/itemSchema';
import { artStore } from '../../artStore';
import { prefersReducedMotion } from '../../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../../anim/tween';
import { drawDiamond } from './kit';
import { INV } from './tuning';

interface Point {
  x: number;
  y: number;
}

/** Smelting on the inventory screen: the tile dissolves, then dust flies to its counter. Pooled, and skipped under reduced motion. */
export class ForgeFx extends Container {
  private readonly ghost = new Graphics();
  private readonly motes: Graphics[] = [];
  private next = 0;
  /** Pooled `fx_smelt` / `fx_upgrade` bursts (additive light). */
  private readonly bursts: Sprite[] = [];
  private nextBurst = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    this.eventMode = 'none';
    this.ghost.visible = false;
    this.addChild(this.ghost);
    for (let i = 0; i < INV.dust.fx.bursts; i++) {
      const burst = new Sprite();
      burst.anchor.set(0.5);
      burst.blendMode = 'add';
      burst.visible = false;
      this.bursts.push(burst);
      this.addChild(burst);
    }
    for (let i = 0; i < INV.dust.fx.maxParticles; i++) {
      const mote = drawDiamond(new Graphics(), INV.dust.fx.size, 0xffffff);
      mote.visible = false;
      this.motes.push(mote);
      this.addChild(mote);
    }
  }

  /**
   * The painted burst of `kind` over a tile (`from` its top-left, `size` its width): six frames played once. Reduced motion
   * holds one still frame for a moment instead. Nothing happens without the art.
   */
  burst(kind: 'smelt' | 'upgrade', from: Point, size: number): void {
    const frames = artStore()?.sequence(`fx_${kind}`) ?? [];
    const sprite = this.bursts[this.nextBurst++ % this.bursts.length];
    const first = frames[0];
    if (!sprite || !first) return;
    const B = INV.dust.fx.burst;
    sprite.position.set(from.x + size / 2, from.y + size / 2);
    sprite.scale.set((size * B.scale) / first.width);
    sprite.visible = true;
    const calm = prefersReducedMotion();
    sprite.texture = calm ? (frames[B.calmFrame] ?? first) : first;
    sprite.alpha = B.alpha;
    const run = calm
      ? this.tweener.wait(B.calmMs)
      : this.tweener.run(B.frameMs * frames.length, (v) => {
          sprite.texture = frames[Math.min(frames.length - 1, Math.floor(v * frames.length))] ?? first;
          sprite.alpha = B.alpha * (1 - 0.35 * v);
        });
    void run.then(() => {
      sprite.visible = false;
    });
  }

  /** `from`: top-left of the smelted tile, `size` its width; `to`: the counter of `kind`. */
  smelt(from: Point, size: number, rarityColor: number, kind: DustId, amount: number, to: Point): void {
    this.burst('smelt', from, size);
    if (prefersReducedMotion()) return;
    const fx = INV.dust.fx;
    this.ghost.clear().roundRect(0, 0, size, size, INV.tile.radius).fill({ color: rarityColor, alpha: 0.7 }).stroke({ width: 6, color: 0xffffff });
    this.ghost.pivot.set(size / 2);
    this.ghost.position.set(from.x + size / 2, from.y + size / 2);
    this.ghost.visible = true;
    void this.tweener
      .run(fx.dissolveMs, (v) => {
        this.ghost.alpha = 1 - v;
        this.ghost.scale.set(1 - 0.5 * v);
        this.ghost.rotation = v * 0.5;
      }, easeIn)
      .then(() => {
        this.ghost.visible = false;
      });
    const count = Math.min(fx.maxParticles, Math.max(1, amount * fx.perDust));
    for (let i = 0; i < count; i++) this.fly(i, { x: from.x + size / 2, y: from.y + size / 2 }, to, INV.dust.color[kind]);
  }

  private fly(index: number, from: Point, to: Point, color: number): void {
    const fx = INV.dust.fx;
    const mote = this.motes[this.next++ % this.motes.length];
    if (!mote) return;
    // Each mote leaves in its own direction and arcs up, so they fan out instead of travelling as one line.
    const spread = (index % 2 === 0 ? 1 : -1) * (fx.arc / 2 + index * 6);
    void this.tweener.wait(fx.stagger * index + fx.dissolveMs / 2).then(() =>
      this.tweener.run(fx.flyMs, (v) => {
        mote.visible = true;
        mote.tint = color;
        mote.position.set(from.x + (to.x - from.x) * v + spread * Math.sin(v * Math.PI), from.y + (to.y - from.y) * v - fx.arc * Math.sin(v * Math.PI));
        mote.alpha = 1 - 0.5 * v;
        mote.scale.set(1 - 0.4 * v);
      }, easeOut).then(() => {
        mote.visible = false;
      }),
    );
  }
}

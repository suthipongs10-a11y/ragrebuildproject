import { Sprite, type Texture } from 'pixi.js';
import { artStore } from '../artStore';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';

/** One reusable additive sprite that plays a numbered effect once, for widgets that own a spot (a gauge, a charm slot) and have no fx layer. */
export class ShotFx extends Sprite {
  private run = 0;

  constructor(private readonly tweener: Tweener, private readonly prefix: string) {
    super();
    this.anchor.set(0.5);
    this.blendMode = 'add';
    this.eventMode = 'none';
    this.visible = false;
  }

  /** Plays at (x, y) in the parent's space, `size` px across. Skipped under reduced motion or without art. */
  async play(x: number, y: number, size: number): Promise<void> {
    const art = artStore();
    const frames: Texture[] = art ? art.sequence(this.prefix) : [];
    const first = frames[0];
    if (!first || prefersReducedMotion()) return;
    const token = ++this.run;
    this.texture = first;
    this.width = this.height = size;
    this.position.set(x, y);
    this.visible = true;
    await this.tweener.run(frames.length * TUNING.fx.frame, (v) => {
      this.texture = frames[Math.min(frames.length - 1, Math.floor(v * frames.length))] as Texture;
    });
    if (token === this.run) this.visible = false;
  }
}

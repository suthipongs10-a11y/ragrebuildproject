import { Sprite, type Texture } from 'pixi.js';
import { artStore } from '../artStore';
import { prefersReducedMotion, TUNING } from '../anim/tuning';

/** A looping additive effect that follows its owner: frames advance from the render clock, so it needs no ticker or tween. */
export class LoopFx extends Sprite {
  private frames: Texture[] = [];

  /** `count` limits the loop to the first frames of the sequence (a shield bubble's later frames are its hit and break). */
  constructor(private readonly prefix: string, private readonly count = Number.POSITIVE_INFINITY) {
    super();
    this.anchor.set(0.5);
    this.blendMode = 'add';
    this.eventMode = 'none';
    this.visible = false;
    this.onRender = () => {
      const n = this.frames.length;
      if (n === 0) return;
      const step = prefersReducedMotion() ? 0 : Math.floor(performance.now() / TUNING.fx.loopFrame);
      this.texture = this.frames[step % n] as Texture;
    };
  }

  /** Shows the loop `size` px across at (x, y); stays hidden when the art is missing. */
  place(x: number, y: number, size: number): void {
    const art = artStore();
    this.frames = art ? art.sequence(this.prefix).slice(0, this.count) : [];
    this.visible = this.frames.length > 0;
    if (!this.visible) return;
    this.texture = this.frames[0] as Texture;
    this.width = this.height = size;
    this.position.set(x, y);
  }

  hide(): void {
    this.visible = false;
    this.frames = [];
  }
}

import { Sprite } from 'pixi.js';

/** A bright additive copy of the body that fades out: the white flash of a blow (a tint alone cannot go whiter). */
export class HitFlash extends Sprite {
  constructor(private readonly body: Sprite) {
    super();
    this.anchor.set(0.5, 1);
    this.blendMode = 'add';
    this.alpha = 0;
    this.visible = false;
    body.addChild(this);
  }

  /** Call after the new pose is set; `share` 0..1 is how bright it starts. */
  start(share: number): void {
    this.texture = this.body.texture;
    this.visible = true;
    this.alpha = share;
  }

  /** `t` 0..1 through the flash. */
  fade(share: number, t: number): void {
    this.alpha = share * (1 - t);
    if (t >= 1) this.visible = false;
  }
}

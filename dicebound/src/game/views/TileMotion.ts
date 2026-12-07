import type { Sprite } from 'pixi.js';
import { linear, type Ease, type Tweener } from '../anim/tween';
import type { Point } from './arcMath';

/**
 * Scale and lift tweens on a board tile's icon and frame. The newest tween on a tile wins, and a tile always returns
 * to its resting scale and place, so a dip or a hop never becomes the new normal.
 */
export class TileMotion {
  private readonly scaleIds: number[] = [];
  private readonly scaleBusy: number[] = [];
  private readonly rest: Array<{ icon: number; frame: number }> = [];
  private readonly hopIds: number[] = [];

  constructor(
    private readonly icons: Sprite[],
    private readonly frames: Sprite[],
    private readonly tweener: Tweener,
    private readonly home: (index: number) => Point,
  ) {}

  /** Scales the tile by `factor(t)` and puts it back. */
  async scale(index: number, time: number, factor: (t: number) => number, ease: Ease = linear): Promise<void> {
    const icon = this.icons[index];
    const frame = this.frames[index];
    if (!icon || !frame) return;
    const busy = this.scaleBusy[index] ?? 0;
    // Resting scale is read only while nothing else is scaling the tile.
    const rest = busy === 0 || !this.rest[index] ? { icon: icon.scale.x, frame: frame.scale.x } : (this.rest[index] as { icon: number; frame: number });
    this.rest[index] = rest;
    this.scaleBusy[index] = busy + 1;
    const id = (this.scaleIds[index] = (this.scaleIds[index] ?? 0) + 1);
    await this.tweener.run(time, (t) => {
      if (id !== this.scaleIds[index]) return;
      const k = factor(t);
      icon.scale.set(rest.icon * k);
      frame.scale.set(rest.frame * k);
    }, ease);
    this.scaleBusy[index] = (this.scaleBusy[index] ?? 1) - 1;
    if (id !== this.scaleIds[index]) return;
    icon.scale.set(rest.icon);
    frame.scale.set(rest.frame);
  }

  /** Lifts the tile by `height(t)` px and sets it back on its slot. */
  async lift(index: number, time: number, height: (t: number) => number): Promise<void> {
    const icon = this.icons[index];
    const frame = this.frames[index];
    if (!icon || !frame) return;
    const at = this.home(index);
    const id = (this.hopIds[index] = (this.hopIds[index] ?? 0) + 1);
    await this.tweener.run(time, (t) => {
      if (id !== this.hopIds[index]) return;
      icon.y = at.y - height(t);
      frame.y = icon.y;
    });
    if (id !== this.hopIds[index]) return;
    icon.y = at.y;
    frame.y = at.y;
  }

  /** Puts every tile straight back (a new run or a loaded save). */
  settleAll(): void {
    this.icons.forEach((icon, index) => {
      this.hopIds[index] = (this.hopIds[index] ?? 0) + 1;
      icon.y = this.home(index).y;
      const frame = this.frames[index];
      if (frame) frame.y = icon.y;
    });
  }
}

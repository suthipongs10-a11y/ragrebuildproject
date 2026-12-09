import { Container } from 'pixi.js';
import { PATH_TUNING, type MarkName } from '../anim/pathTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { backOut, type Tweener } from '../anim/tween';
import type { Actor } from './Actor';
import { statusNode } from './pathShapes';

const S = PATH_TUNING.status;

/** Path status icons in a row over a fighter's head: one per status, popped in when laid, gone when it ends. */
export class StatusRow extends Container {
  private readonly icons = new Map<MarkName, Container>();

  constructor(
    private readonly actor: Actor,
    private readonly tweener: Tweener,
  ) {
    super();
    this.eventMode = 'none';
    actor.addChild(this);
  }

  has(name: MarkName): boolean {
    return this.icons.has(name);
  }

  get count(): number {
    return this.icons.size;
  }

  /** Shows or hides `name`; `animate` pops a new icon in. */
  set(name: MarkName, on: boolean, animate: boolean): void {
    const had = this.icons.get(name);
    if (!on) {
      if (had) {
        this.removeChild(had);
        had.destroy({ children: true });
        this.icons.delete(name);
        this.layout();
      }
      return;
    }
    if (had) return;
    const icon = statusNode(name, S.icon);
    this.icons.set(name, icon);
    this.addChild(icon);
    this.layout();
    if (animate && !prefersReducedMotion()) void this.tweener.run(S.pop, (t) => icon.scale.set(1 + (S.popScale - 1) * (1 - t)), backOut);
  }

  /** Icons are centred just over the head: the drawn body's own height, whatever size the layout draws it at. */
  layout(): void {
    const names = [...this.icons.keys()];
    const total = names.length * S.icon + (names.length - 1) * S.gap;
    names.forEach((name, i) => this.icons.get(name)?.position.set(-total / 2 + S.icon / 2 + i * (S.icon + S.gap), 0));
    this.position.set(0, -(this.actor.bodyHeight + S.headGap + S.icon / 2));
  }

  /** The tip of the row in battle px (from the actor's feet, its scale applied), where a number over the icons should float. */
  get top(): number {
    return (this.y - S.icon / 2) * this.actor.scale.y;
  }
}

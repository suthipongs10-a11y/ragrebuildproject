import { Container, Graphics, Text } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { backOut, type Tweener } from '../anim/tween';
import { FONT_FAMILY, UI_COLOR } from '../theme';

/** A gold plate over an elite monster's head with its trait name. */
export class EliteBadge extends Container {
  private readonly plate = new Graphics();
  private readonly text = new Text({
    text: '',
    style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: TUNING.difficulty.badge.font, fill: TUNING.difficulty.badge.color, stroke: { color: UI_COLOR.black, width: TUNING.difficulty.badge.line } },
  });

  constructor(private readonly tweener: Tweener) {
    super();
    this.text.anchor.set(0.5);
    this.addChild(this.plate, this.text);
    this.eventMode = 'none';
  }

  /** `bottom` is the y of the monster's head (negative, above its feet). */
  show(label: string, bottom: number): void {
    const b = TUNING.difficulty.badge;
    this.text.text = label;
    const width = this.text.width + b.padX * 2;
    const height = this.text.height + b.padY * 2;
    this.plate.clear().roundRect(-width / 2, -height / 2, width, height, b.radius).fill({ color: b.plate, alpha: b.plateAlpha }).stroke({ width: b.line, color: b.color });
    this.position.set(0, bottom - b.gap - height / 2);
    this.visible = true;
    if (prefersReducedMotion()) return;
    void this.tweener.run(b.pop, (v) => this.scale.set(b.startScale - (b.startScale - 1) * backOut(v)));
  }
}

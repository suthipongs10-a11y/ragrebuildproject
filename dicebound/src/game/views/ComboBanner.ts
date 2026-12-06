import { Container, Graphics } from 'pixi.js';
import { DESIGN_WIDTH } from '../../app/viewport';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import { LAYOUT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

/** A short punchy word across the middle of the screen: the combo's name over what it gave. */
export class ComboBanner extends Container {
  private readonly plate = new Graphics();
  private readonly title = label('', TUNING.combo.banner.title, UI_COLOR.text, true);
  private readonly sub = label('', TUNING.combo.banner.sub, UI_COLOR.text, true);

  constructor(private readonly tweener: Tweener) {
    super();
    this.title.anchor.set(0.5);
    this.sub.anchor.set(0.5);
    this.addChild(this.plate, this.title, this.sub);
    this.position.set(DESIGN_WIDTH / 2, LAYOUT.banner.y);
    this.eventMode = 'none';
    this.visible = false;
  }

  async show(title: string, sub: string, color: number, big: boolean, options: { subSize?: number; hold?: number } = {}): Promise<void> {
    const b = TUNING.combo.banner;
    const calm = prefersReducedMotion();
    this.title.text = title;
    this.title.style.fill = color;
    this.title.style.fontSize = big ? b.tripleTitle : b.title;
    this.sub.text = sub;
    this.sub.style.fontSize = options.subSize ?? b.sub;
    this.title.position.set(0, 0);
    this.sub.position.set(0, this.title.height / 2 + b.gap + this.sub.height / 2);
    const width = Math.max(this.title.width, this.sub.width) + b.platePadX * 2;
    const top = -this.title.height / 2 - b.platePadY;
    const bottom = this.sub.y + this.sub.height / 2 + b.platePadY;
    this.plate.clear().roundRect(-width / 2, top, width, bottom - top, b.platePadY).fill({ color: UI_COLOR.black, alpha: b.plateAlpha });
    this.visible = true;
    await this.tweener.run(b.in, (v) => {
      this.alpha = v;
      this.scale.set(calm ? 1 : b.startScale - (b.startScale - 1) * v);
    }, easeOut);
    await this.tweener.wait(options.hold ?? (calm ? b.holdCalm : b.hold));
    await this.tweener.run(b.out, (v) => (this.alpha = 1 - v), easeIn);
    this.visible = false;
  }
}

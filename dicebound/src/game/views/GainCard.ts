import { Container, Graphics, Sprite } from 'pixi.js';
import { GAIN } from '../anim/gainTuning';
import { backOut, easeIn, type Tweener } from '../anim/tween';
import { prefersReducedMotion } from '../anim/tuning';
import { realFrame } from '../artStore';
import { txt } from '../ui/inventory/kit';

export interface GainSpec {
  icon: string | null;
  title: string;
  sub?: string;
  color: number;
  dest: { x: number; y: number };
  hold?: number;
}

/** One reusable card that shows a gain long enough to read, then shrinks into its receiver. */
export class GainCard extends Container {
  private readonly back = new Graphics();
  private readonly icon = new Sprite();
  private readonly title = txt('', GAIN.card.title, 0xffffff, { bold: true, wrap: GAIN.card.w - GAIN.card.icon - GAIN.card.pad * 3 });
  private readonly sub = txt('', GAIN.card.sub, 0xffffff, { wrap: GAIN.card.w - GAIN.card.icon - GAIN.card.pad * 3 });

  constructor(private readonly tweener: Tweener) {
    super();
    this.visible = false;
    this.eventMode = 'none';
    this.icon.anchor.set(0.5);
    this.addChild(this.back, this.icon, this.title, this.sub);
  }

  async show(spec: GainSpec): Promise<void> {
    const { card, at, pop, fly } = GAIN;
    const tex = spec.icon ? realFrame(spec.icon) : null;
    const textX = tex ? card.pad * 2 + card.icon : card.pad * 1.5;
    this.title.text = spec.title;
    this.title.style.fill = spec.color;
    this.sub.text = spec.sub ?? '';
    this.sub.visible = !!spec.sub;
    const textH = this.title.height + (spec.sub ? card.gapY + this.sub.height : 0);
    const h = Math.max(card.h, textH + card.pad * 2);
    this.back.clear().roundRect(-card.w / 2, -h / 2, card.w, h, card.radius).fill({ color: card.back, alpha: card.backAlpha }).stroke({ width: card.line, color: spec.color });
    this.icon.visible = tex !== null;
    if (tex) {
      this.icon.texture = tex;
      this.icon.scale.set(Math.min(card.icon / tex.width, card.icon / tex.height));
      this.icon.position.set(-card.w / 2 + card.pad + card.icon / 2, 0);
    }
    this.title.position.set(-card.w / 2 + textX, -textH / 2);
    this.sub.position.set(-card.w / 2 + textX, this.title.y + this.title.height + card.gapY);
    this.position.set(at.x, at.y);
    this.alpha = 1;
    this.visible = true;
    const calm = prefersReducedMotion();
    if (calm) {
      this.scale.set(1);
      await this.tweener.wait(Math.min(spec.hold ?? GAIN.hold, GAIN.holdCalm));
    } else {
      await this.tweener.run(pop.time, (v) => this.scale.set(pop.from + (1 - pop.from) * v), backOut);
      await this.tweener.wait(spec.hold ?? GAIN.hold);
      await this.tweener.run(fly.time, (v) => {
        this.position.set(at.x + (spec.dest.x - at.x) * v, at.y + (spec.dest.y - at.y) * v);
        this.scale.set(1 + (fly.endScale - 1) * v);
        this.alpha = 1 + (fly.fade - 1) * v;
      }, easeIn);
    }
    this.visible = false;
  }
}

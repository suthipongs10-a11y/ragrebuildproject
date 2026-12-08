import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

const H = ROAMER_TUNING.reach.hint;
const TAU = Math.PI * 2;

/**
 * Beside the die: a small purse and the faces that would catch it ("Roll 3 · 5", "Nudge 4"), or "Catch it!"
 * pulsing in gold when the roll in hand already does. Hidden when the purse is out of reach.
 */
export class PurseHint extends Container {
  private readonly icon = new Sprite();
  private readonly plate = new Graphics();
  private readonly text = label('', H.font, UI_COLOR.gold, true);
  private catching = false;
  private clock = 0;
  private shown = '';

  constructor(icon: Texture) {
    super();
    this.eventMode = 'none';
    this.icon.texture = icon;
    this.icon.anchor.set(0.5, 1);
    this.icon.scale.set(H.icon / icon.height);
    this.text.anchor.set(0.5, 0);
    this.addChild(this.icon, this.plate, this.text);
    this.position.set(H.x, H.y);
    this.visible = false;
  }

  /** `text` empty hides it; `catching` makes it the gold call to move. */
  show(text: string, catching: boolean): void {
    this.visible = text !== '';
    this.catching = catching && this.visible;
    if (!this.visible) return;
    if (text !== this.shown || this.text.style.fontSize !== (catching ? H.catchFont : H.font)) {
      this.shown = text;
      this.text.text = text;
      this.text.style.fontSize = catching ? H.catchFont : H.font;
      this.text.style.fill = catching ? 0xffe27a : UI_COLOR.text;
      const w = this.text.width + H.padX * 2;
      const h = this.text.height + H.padY * 2;
      this.text.position.set(0, H.gap + H.padY);
      this.plate.clear().roundRect(-w / 2, H.gap, w, h, H.radius).fill({ color: H.plate, alpha: H.plateAlpha }).stroke({ width: H.line, color: ROAMER_TUNING.colors.purse });
    }
    if (!this.catching) this.scale.set(1);
  }

  update(deltaMs: number): void {
    if (!this.visible || !this.catching) return;
    this.clock += deltaMs;
    const wave = prefersReducedMotion() ? 0 : 0.5 + 0.5 * Math.sin((this.clock / H.period) * TAU);
    this.scale.set(1 + H.pulse * wave);
  }
}

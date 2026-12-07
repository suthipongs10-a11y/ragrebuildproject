import { Container, Text } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import { FONT_FAMILY, UI_COLOR } from '../theme';

const P = TUNING.living.pop;

/**
 * The rolled number: it pops big above the die, holds a beat, then curves down past the die's side into the pending
 * chip of the roll strip (`chip`, relative to the die centre). One text, reused; a new roll restarts it.
 */
export class ResultPop extends Container {
  private readonly text = new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: P.size, fill: P.plain, stroke: { color: UI_COLOR.black, width: P.stroke } } });
  private token = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    this.eventMode = 'none';
    this.text.anchor.set(0.5);
    this.text.visible = false;
    this.addChild(this.text);
  }

  pop(value: number, color: number, chip: { x: number; y: number } | null): void {
    const mine = ++this.token;
    const node = this.text;
    node.text = String(value);
    node.style.fill = color;
    node.visible = true;
    node.alpha = 1;
    node.position.set(0, -P.lift);
    const calm = prefersReducedMotion();
    node.scale.set(calm ? 1 : P.startScale);
    void this.tweener
      .run(P.in, (v) => {
        if (mine !== this.token || calm) return;
        // Overshoot past full size, then settle back to it.
        node.scale.set(v < 0.7 ? P.startScale + (P.overshoot - P.startScale) * (v / 0.7) : P.overshoot - (P.overshoot - 1) * ((v - 0.7) / 0.3));
      }, easeOut)
      .then(() => (mine === this.token ? this.tweener.wait(P.hold) : undefined))
      .then(() => (mine === this.token ? this.fly(mine, calm ? null : chip) : undefined));
  }

  private async fly(mine: number, chip: { x: number; y: number } | null): Promise<void> {
    const node = this.text;
    const from = { x: node.x, y: node.y };
    // Without a chip (or with reduced motion) the number just fades where it is.
    const to = chip ?? from;
    const bend = chip ? { x: P.curve, y: (from.y + to.y) / 2 } : from;
    await this.tweener.run(P.fly, (u) => {
      if (mine !== this.token) return;
      const a = (1 - u) * (1 - u);
      const b = 2 * u * (1 - u);
      const c = u * u;
      node.position.set(a * from.x + b * bend.x + c * to.x, a * from.y + b * bend.y + c * to.y);
      node.scale.set(1 - (1 - P.endScale) * u);
      node.alpha = chip ? 1 - Math.max(0, (u - 0.75) / 0.25) : 1 - u;
    }, easeIn);
    if (mine === this.token) node.visible = false;
  }

  clear(): void {
    this.token++;
    this.text.visible = false;
  }
}

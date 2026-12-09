import { Container, Graphics, Text } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { backOut, easeIn, type Tweener } from '../anim/tween';
import { LAYOUT } from '../layout';
import { FONT_FAMILY, SKILL_COLOR } from '../theme';

const POOL = 8;

export interface CalloutStyle {
  size: number;
  color: number;
  /** Underline colour for legendary and mythic casts (null = none). */
  accent: number | null;
  stroke: number;
}

/** The skill's name popping above its caster: pooled text, one tween per use. */
export class SkillCallout {
  private readonly free: Container[] = [];
  /** Callouts on screen: a new one near the same x takes the lowest slot nobody close to it holds. */
  private readonly live: { x: number; slot: number }[] = [];

  constructor(
    private readonly layer: Container,
    private readonly tweener: Tweener,
  ) {
    for (let i = 0; i < POOL; i++) {
      const holder = new Container();
      const bar = new Graphics();
      const text = new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: 40, fill: 0xffffff, stroke: { color: SKILL_COLOR.dark, width: 8 }, align: 'center' } });
      text.anchor.set(0.5);
      holder.addChild(bar, text);
      this.free.push(holder);
    }
  }

  async show(label: string, x: number, y: number, style: CalloutStyle): Promise<void> {
    const holder = this.free.pop();
    if (!holder) return;
    const { in: pop, hold, out, rise, startScale, stack, overlapX } = TUNING.skill.cast.callout;
    const entry = { x, slot: 0 };
    while (this.live.some((o) => o.slot === entry.slot && Math.abs(o.x - x) < overlapX)) entry.slot++;
    this.live.push(entry);
    y -= entry.slot * stack;
    const [bar, text] = holder.children as [Graphics, Text];
    text.text = label;
    text.style.fontSize = style.size;
    text.style.fill = style.color;
    text.style.stroke = { color: style.accent === SKILL_COLOR.mythic ? 0x3a0008 : SKILL_COLOR.dark, width: style.stroke };
    bar.clear();
    if (style.accent !== null) {
      const half = text.width / 2;
      const under = style.size * 0.62;
      bar.moveTo(-half, under).lineTo(half, under).stroke({ width: TUNING.skill.cast.callout.underline + 6, color: SKILL_COLOR.dark, cap: 'round' });
      bar.moveTo(-half, under).lineTo(half, under).stroke({ width: TUNING.skill.cast.callout.underline, color: style.accent, cap: 'round' });
    }
    // A long name over a fighter near the panel's edge would run off it (the archer stands at the far left).
    const reach = text.width / 2 + TUNING.skill.cast.callout.edge;
    x = Math.max(reach, Math.min(LAYOUT.battle.width - reach, x));
    holder.position.set(x, y);
    holder.alpha = 1;
    this.layer.addChild(holder);
    const calm = prefersReducedMotion();
    await this.tweener.run(calm ? 1 : pop, (t) => {
      holder.scale.set(calm ? 1 : startScale + (1 - startScale) * backOut(t));
    });
    holder.scale.set(1);
    await this.tweener.wait(hold);
    await this.tweener.run(out, (t) => {
      holder.alpha = 1 - t;
      holder.y = y - rise * t;
    }, easeIn);
    this.layer.removeChild(holder);
    this.live.splice(this.live.indexOf(entry), 1);
    this.free.push(holder);
  }
}

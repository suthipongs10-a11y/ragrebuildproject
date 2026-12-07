import { Container, Graphics, Text } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { backOut, easeIn, type Tweener } from '../anim/tween';
import { FONT_FAMILY, RARITY_COLOR, SKILL_COLOR, UI_COLOR } from '../theme';

/** "<skill name> Lv N" across the board when a class skill levels up. */
export class SkillBanner extends Container {
  private readonly plate = new Graphics();
  private readonly skillLabel: Text;
  private readonly level: Text;
  private readonly unit: Text;

  constructor(
    private readonly tweener: Tweener,
    centerX: number,
  ) {
    super();
    const { width, height, title, level } = TUNING.skill.levelUp.banner;
    this.plate.roundRect(-width / 2, -height / 2, width, height, 18).fill({ color: UI_COLOR.panel, alpha: 0.92 }).stroke({ width: 6, color: RARITY_COLOR.legendary });
    const style = (size: number, fill: number): Text => {
      const text = new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: size, fill, stroke: { color: SKILL_COLOR.dark, width: Math.ceil(size / 6) }, align: 'center', wordWrap: true, wordWrapWidth: width - 40 } });
      text.anchor.set(0.5);
      return text;
    };
    this.unit = style(title * 0.62, UI_COLOR.dim);
    this.skillLabel = style(title, UI_COLOR.text);
    this.level = style(level, RARITY_COLOR.legendary);
    this.unit.position.set(0, -height * 0.35);
    this.skillLabel.position.set(0, -height * 0.14);
    this.level.position.set(0, height * 0.2);
    this.addChild(this.plate, this.unit, this.skillLabel, this.level);
    this.position.set(centerX, TUNING.skill.levelUp.banner.y);
    this.visible = false;
    this.eventMode = 'none';
  }

  async play(unit: string, skill: string, level: string, holdOverride?: number): Promise<void> {
    const { in: pop, hold: baseHold, out, startScale } = TUNING.skill.levelUp.banner;
    this.unit.text = unit;
    this.skillLabel.text = skill;
    this.level.text = level;
    this.visible = true;
    this.alpha = 1;
    const calm = prefersReducedMotion();
    await this.tweener.run(calm ? 1 : pop, (t) => {
      this.scale.set(calm ? 1 : startScale + (1 - startScale) * backOut(t));
    });
    this.scale.set(1);
    await this.tweener.wait(holdOverride ?? baseHold);
    await this.tweener.run(out, (t) => {
      this.alpha = 1 - t;
    }, easeIn);
    this.visible = false;
  }
}

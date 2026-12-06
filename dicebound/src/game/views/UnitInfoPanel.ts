import { Container, Graphics, Text } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { FONT_FAMILY, RARITY_COLOR, SKILL_COLOR, UI_COLOR } from '../theme';
import type { FighterInfo } from '../skillText';

function line(size: number, color: number, wrap: number): Text {
  const text = new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontSize: size, fill: color, fontWeight: '700', stroke: { color: UI_COLOR.black, width: Math.ceil(size / 8) }, wordWrap: true, wordWrapWidth: wrap } });
  text.eventMode = 'none';
  return text;
}

/** A compact card over the battle panel: the tapped fighter's skill, its level, what it does and the gauge. Tap it to close. */
export class UnitInfoPanel extends Container {
  readonly fighter: number;
  private readonly back = new Graphics();
  private readonly title: Text;
  private readonly skill: Text;
  private readonly desc: Text;
  private readonly bonus: Text;
  private readonly charge: Text;

  constructor(uid: number, onClose: () => void) {
    super();
    this.fighter = uid;
    const { width, pad, title, skill, body, small } = TUNING.skill.info;
    const wrap = width - pad * 2;
    this.title = line(title, UI_COLOR.text, wrap);
    this.skill = line(skill, UI_COLOR.gold, wrap);
    this.desc = line(body, UI_COLOR.text, wrap);
    this.bonus = line(small, RARITY_COLOR.legendary, wrap);
    this.charge = line(small, SKILL_COLOR.shield, wrap);
    this.addChild(this.back, this.title, this.skill, this.desc, this.bonus, this.charge);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', onClose);
  }

  show(info: FighterInfo): void {
    const { width, pad, radius, back, line: border } = TUNING.skill.info;
    this.title.text = info.title;
    this.skill.text = info.level ? `${info.skill}   ${info.level}` : info.skill;
    this.desc.text = info.desc;
    this.bonus.text = info.bonus.join('\n');
    this.bonus.style.fill = info.tier === 'mythic' ? RARITY_COLOR.mythic : RARITY_COLOR.legendary;
    this.charge.text = info.charge;
    let y = pad;
    for (const text of [this.title, this.skill, this.desc, this.bonus, this.charge]) {
      text.position.set(pad, y);
      if (text.text !== '') y += text.height + 6;
    }
    this.back.clear().roundRect(0, 0, width, y + pad - 6, radius).fill({ color: UI_COLOR.panel, alpha: back }).stroke({ width: border, color: UI_COLOR.panelLine });
  }
}

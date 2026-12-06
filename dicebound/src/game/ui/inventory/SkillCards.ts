import { Container, Graphics, type Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import type { UnitSkillDef } from '../../../data/gameSchema';
import { skillLevel } from '../../../sim/skillLevels';
import { levelPower, skillTier } from '../../../sim/skills';
import { unitStats } from '../../../sim/stats';
import type { RunState, UnitState } from '../../../sim/types';
import { bonusLines, skillName, skillValues, unitSkillOf } from '../../skillText';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { masteryOf } from './itemModel';
import { roundBox, txt } from './kit';
import { INV } from './tuning';

const PERCENT = 100;

/** The class's two skills as two cards: tap the idle one to switch. Read-only when `pick` is null. */
export class SkillCards extends Container {
  private readonly head = txt('', INV.text.title, UI_COLOR.gold, { bold: true });

  constructor() {
    super();
    this.head.position.set(0, INV.skills.headY - INV.bag.y);
    this.addChild(this.head);
  }

  show(content: Content, state: RunState, unit: UnitState, pick: ((skillId: string) => void) | null): void {
    for (const child of this.removeChildren()) if (child !== this.head) child.destroy({ children: true });
    this.addChild(this.head);
    this.head.text = t('ui.skill');
    const skills = content.units[unit.unitId]?.skills ?? [];
    const active = unitSkillOf(content, unit)?.id;
    const width = (INV.bag.w - INV.skills.gap * (skills.length - 1)) / Math.max(1, skills.length);
    skills.forEach((skill, i) => {
      const card = this.card(content, state, unit, skill, skill.id === active, width, skill.id === active ? null : pick);
      card.position.set(i * (width + INV.skills.gap), INV.skills.cardY - INV.bag.y);
      this.addChild(card);
    });
  }

  private card(content: Content, state: RunState, unit: UnitState, skill: UnitSkillDef, active: boolean, width: number, pick: ((id: string) => void) | null): Container {
    const { pad, cardH, title, line, body, activeBorder } = INV.skills;
    const view = new Container();
    const edge = active ? UI_COLOR.gold : UI_COLOR.panelLine;
    view.addChild(roundBox(width, cardH, INV.card.radius, active ? 0x3a2548 : 0x2b1a36, edge, active ? activeBorder : 4));
    const mastery = masteryOf(content, unit);
    const base = skillLevel(state, unit.unitId);
    const level = base + mastery;
    const magic = 1 + unitStats(content, state, unit).magic / PERCENT;
    const tier = skillTier(unit);
    const wrap = width - pad * 2;
    const levelText = `${t('skill.level', { n: base, max: content.rules.skills.maxLevel })}${mastery > 0 ? ` +${mastery}` : ''}`;
    const tierText = tier === 'normal' ? '' : `  ·  ${t('inv.skill_tier', { tier: t(`rarity.${tier}`) })}`;
    const rows: Text[] = [
      txt(skillName(skill.id), title, UI_COLOR.text, { bold: true, wrap }),
      txt(levelText + tierText, line, tier === 'normal' ? (mastery > 0 ? UI_COLOR.gold : UI_COLOR.dim) : RARITY_COLOR[tier], { bold: true, wrap }),
      txt(t(`skill.${skill.id}.desc`, skillValues(skill, levelPower(skill, level) * magic)), body, UI_COLOR.text, { wrap }),
    ];
    if (tier !== 'normal') rows.push(txt(bonusLines(skill, tier, level).slice(1).join('\n'), line, RARITY_COLOR[tier], { wrap }));
    let y = pad;
    for (const row of rows) {
      row.position.set(pad, y);
      view.addChild(row);
      y += row.height + 6;
    }
    if (active) {
      const badge = txt(t('inv.skill_active'), INV.text.small, UI_COLOR.black, { bold: true });
      const back = new Graphics().roundRect(0, 0, badge.width + 28, badge.height + 6, 12).fill(UI_COLOR.gold);
      back.position.set(width - badge.width - 28 - pad, -(badge.height + 6) / 2);
      badge.position.set(back.x + 14, back.y + 3);
      badge.style.stroke = { color: UI_COLOR.gold, width: 0 };
      view.addChild(back, badge);
    }
    if (pick) {
      view.eventMode = 'static';
      view.cursor = 'pointer';
      view.on('pointertap', () => pick(skill.id));
    } else if (!active) view.alpha = 0.7;
    return view;
  }
}

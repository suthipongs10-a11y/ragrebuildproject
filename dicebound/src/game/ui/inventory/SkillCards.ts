import { Container, Graphics, type Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import type { UnitSkillDef } from '../../../data/gameSchema';
import { pathCards, pathDef, tierCard } from '../../../sim/paths';
import { skillLevel } from '../../../sim/skillLevels';
import { levelPower, skillTier } from '../../../sim/skills';
import { unitStats } from '../../../sim/stats';
import type { PathTierCard } from '../../../sim/pathTypes';
import type { Action, RunState, UnitState } from '../../../sim/types';
import { classPaths, setActivePathAction } from '../../heroPaths';
import { tierText } from '../../pathText';
import { bonusLines, skillName, skillValues, unitSkillOf } from '../../skillText';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { hexColor } from '../../anim/pathArt';
import { masteryOf } from './itemModel';
import { roundBox, txt } from './kit';
import { buildPathSlot, buildPathStrip } from './PathStrip';
import { skillIconNode } from './skillIcon';
import { SkillTip } from './SkillTip';
import { INV } from './tuning';

const PERCENT = 100;
const ELLIPSIS = '…';

/** Height `lines` lines of `size` text may take (line height plus the stroke's slack). */
const room = (size: number, lines: number): number => Math.round(size * 1.2) * lines + Math.ceil(size / 6);

/** Text that fits `lines` lines: tries each size in turn, then trims characters and adds an ellipsis. */
function fitted(text: string, sizes: readonly number[], wrap: number, lines: number, color: number): Text {
  let out = txt(text, sizes[0] ?? INV.text.small, color, { wrap });
  for (const size of sizes) {
    out.destroy();
    out = txt(text, size, color, { wrap });
    if (out.height <= room(size, lines)) return out;
  }
  const size = sizes[sizes.length - 1] ?? INV.text.small;
  let cut = text.length;
  while (cut > 1 && out.height > room(size, lines)) {
    cut--;
    out.text = text.slice(0, cut).trimEnd() + ELLIPSIS;
  }
  return out;
}

const NUMBER = /\d+(?:\.\d+)?%?/g;

/** "Lv4: 240%": the numbers of a tier's text that change at the next level, or null at the top / when none does. */
function nextLine(content: Content, row: PathTierCard, pathId: string, level: number): string | null {
  const nextLevel = level + 1;
  if (!row.unlocked || nextLevel > content.rules.skills.maxLevel) return null;
  const next = tierCard(content, pathDef(content, pathId), row.tier, nextLevel, nextLevel);
  const before = tierText(row.tier, row.id, row.numbers).desc.match(NUMBER) ?? [];
  const after = tierText(next.tier, next.id, next.numbers).desc.match(NUMBER) ?? [];
  const changed = after.filter((value, i) => before[i] !== undefined && before[i] !== value);
  return changed.length > 0 ? `${t('skill.up_level', { n: nextLevel })}: ${changed.join(' · ')}` : null;
}

/** The hero page's skill section: the class's two skills as icon chips, then the path strip(s). Tap an idle skill chip to switch. */
export class SkillCards extends Container {
  private readonly head = txt('', INV.text.title, UI_COLOR.gold, { bold: true });
  private readonly tip = new SkillTip();
  private pinned: string | null = null;

  constructor() {
    super();
    this.head.position.set(0, INV.skills.headY - INV.bag.y);
    this.addChild(this.head);
  }

  /** `act.pick` switches the unit's skill, `act.send` takes path actions; both null while the page is read-only. */
  show(content: Content, state: RunState, unit: UnitState, act: { pick: ((skillId: string) => void) | null; send: ((action: Action) => void) | null }): void {
    for (const child of this.removeChildren()) if (child !== this.head && child !== this.tip) child.destroy({ children: true });
    this.addChild(this.head);
    this.tip.hide();
    this.pinned = null;
    this.head.text = t('ui.skill');
    const S = INV.skills;
    const skills = content.units[unit.unitId]?.skills ?? [];
    const active = unitSkillOf(content, unit)?.id;
    const width = (INV.bag.w - S.gap * (skills.length - 1)) / Math.max(1, skills.length);
    const top = S.rowY - INV.bag.y;
    skills.forEach((skill, i) => {
      const chip = this.chip(content, state, unit, skill, skill.id === active, width, skill.id === active ? null : act.pick, top);
      chip.position.set(i * (width + S.gap), top);
      this.addChild(chip);
    });
    this.paths(content, state, unit, act.send, top + S.chipH + S.strip.gap);
    this.addChild(this.tip);
  }

  private paths(content: Content, state: RunState, unit: UnitState, send: ((action: Action) => void) | null, y: number): void {
    if (!content.paths.enabled) return;
    const S = INV.skills;
    const info = classPaths(content, state, unit.unitId);
    const cards = pathCards(content, state, unit.unitId);
    const level = skillLevel(state, unit.unitId);
    const two = info.learned.length >= 2;
    let at = y;
    const place = (node: Container, h: number): void => {
      node.position.set(0, at);
      this.addChild(node);
      at += h + S.strip.gap;
    };
    const first = info.learned.length === 0;
    if (first) {
      const unlock = content.paths.tiers.skill;
      place(buildPathSlot(level >= unlock ? t('inv.path_wait') : t('inv.path_none', { n: unlock }), level >= unlock), S.strip.slimH);
    }
    for (const pathId of info.learned) {
      const card = cards.find((c) => c.pathId === pathId);
      if (!card) continue;
      const rowY = at;
      const action = two && info.active !== pathId && send ? setActivePathAction(content, state, unit.unitId, pathId) : null;
      const strip = buildPathStrip({
        card,
        level: t('skill.level', { n: level, max: content.rules.skills.maxLevel }),
        active: two && info.active === pathId,
        onSwitch: action && send ? () => send(action) : null,
        onTier: (row, icon, how) => this.tier(row, icon, how, rowY, hexColor(card.color), row ? nextLine(content, row, pathId, level) : null),
      });
      place(strip, S.strip.h);
    }
    if (info.learned.length < 2) place(buildPathSlot(info.canLearnSecond ? t('inv.path_second_ready') : t('inv.path_second', { n: info.secondPathLevel }), info.canLearnSecond), S.strip.slimH);
  }

  private tier(row: Parameters<Parameters<typeof buildPathStrip>[0]['onTier']>[0], icon: Container, how: 'over' | 'tap' | 'out', stripY: number, accent: number, next: string | null): void {
    const key = row ? `${row.tier}:${row.id}` : null;
    if (how === 'out') {
      if (this.pinned === null) this.tip.hide();
      return;
    }
    if (!row || (how === 'over' && this.pinned !== null)) return;
    if (how === 'tap') {
      const same = this.pinned === key;
      this.pinned = same ? null : key;
      if (same) {
        this.tip.hide();
        return;
      }
    }
    const { name, desc } = tierText(row.tier, row.id, row.numbers);
    const lock = row.unlocked ? '' : `  ·  ${t('path.unlocksAt', { level: row.level })}`;
    this.tip.show({ tag: t(`path.tier.${row.tier}`) + lock, title: name, body: next ? `${desc}\n${next}` : desc, accent }, icon.x - INV.skills.tip.w / 2 + INV.skills.strip.icon / 2, stripY - INV.skills.tip.gapAbove);
  }

  private chip(content: Content, state: RunState, unit: UnitState, skill: UnitSkillDef, active: boolean, width: number, pick: ((id: string) => void) | null, top: number): Container {
    const S = INV.skills;
    const view = new Container();
    if (active) {
      for (const g of S.glow) view.addChild(new Graphics().roundRect(0, 0, width, S.chipH, INV.card.radius).stroke({ width: g.w, color: UI_COLOR.gold, alpha: g.alpha }));
    }
    view.addChild(roundBox(width, S.chipH, INV.card.radius, active ? 0x3a2548 : 0x2b1a36, active ? UI_COLOR.gold : UI_COLOR.panelLine, active ? S.activeBorder : 4));
    const mastery = masteryOf(content, unit);
    const base = skillLevel(state, unit.unitId);
    const level = base + mastery;
    const magic = 1 + unitStats(content, state, unit).magic / PERCENT;
    const tier = skillTier(unit);
    const desc = t(`skill.${skill.id}.desc`, skillValues(skill, levelPower(skill, level) * magic));
    const icon = skillIconNode(skill, unit.unitId, S.iconSize);
    icon.position.set(S.pad, S.pad);
    const textX = S.pad * 2 + S.iconSize;
    const levelText = `${t('skill.level', { n: base, max: content.rules.skills.maxLevel })}${mastery > 0 ? ` +${mastery}` : ''}`;
    const name = txt(skillName(skill.id), S.name, UI_COLOR.text, { bold: true });
    name.scale.set(Math.min(1, (width - textX - S.pad) / name.width));
    name.position.set(textX, S.pad);
    const lv = txt(levelText, S.line, mastery > 0 ? UI_COLOR.gold : UI_COLOR.dim, { bold: true });
    lv.position.set(textX, S.pad + S.name + S.nameGap);
    view.addChild(icon, name, lv);
    if (tier !== 'normal') {
      const tag = txt(t(`rarity.${tier}`), S.line, RARITY_COLOR[tier], { bold: true });
      tag.position.set(lv.x + lv.width + S.pad, lv.y);
      view.addChild(tag);
    }
    const body = fitted(desc, S.descSizes, width - S.pad * 2, S.descLines, UI_COLOR.text);
    body.position.set(S.pad, S.pad * 2 + S.iconSize - S.pad / 2);
    view.addChild(body);
    if (active) {
      const badge = txt(t('inv.skill_active'), S.pill, UI_COLOR.black, { bold: true });
      const back = new Graphics().roundRect(0, 0, badge.width + S.pad * 2, badge.height + 4, 12).fill(UI_COLOR.gold);
      back.position.set(width - back.width - S.pad, -(badge.height + 4) / 2);
      badge.position.set(back.x + S.pad, back.y + 2);
      badge.style.stroke = { color: UI_COLOR.gold, width: 0 };
      view.addChild(back, badge);
    }
    const bonus = tier === 'normal' ? '' : bonusLines(skill, tier, level).slice(1).join('\n');
    view.eventMode = 'static';
    const tipText = { tag: `${levelText}${tier === 'normal' ? '' : `  ·  ${t(`rarity.${tier}`)}`}`, title: skillName(skill.id), body: bonus ? `${desc}\n${bonus}` : desc, accent: active ? UI_COLOR.gold : UI_COLOR.dim };
    view.on('pointerover', () => this.tip.show(tipText, view.x, top - S.tip.gapAbove));
    view.on('pointerout', () => this.tip.hide());
    if (pick) {
      view.cursor = 'pointer';
      view.on('pointertap', () => pick(skill.id));
    } else if (!active) view.alpha = S.idleAlpha;
    return view;
  }
}

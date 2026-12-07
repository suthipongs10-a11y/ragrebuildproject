import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { Rarity, SkillDef, SkillEffect, UnitSkillDef } from '../data/gameSchema';
import { skillLevel } from '../sim/skillLevels';
import type { RunState, UnitState } from '../sim/types';

interface SkillHolder {
  skills?: UnitSkillDef[];
}

/** The skill a unit casts: the one it was given, else its class's first. The one place that reads where a class keeps its skills. */
export function unitSkillOf(content: Content, unit: Pick<UnitState, 'unitId' | 'skillId'>): UnitSkillDef | undefined {
  const list = (content.units[unit.unitId] as SkillHolder | undefined)?.skills ?? [];
  return list.find((skill) => skill.id === unit.skillId) ?? list[0];
}

/** The skill a class casts on this run: that of the first member of the class on the team, else the class's first. */
export function classSkillOf(content: Content, state: RunState, unitId: string): UnitSkillDef | undefined {
  return unitSkillOf(content, { unitId, skillId: state.team.find((u) => u.unitId === unitId)?.skillId ?? null });
}

/** The level multiplier of a class skill (past the table the last entry holds). */
export function skillPower(def: SkillDef, level: number): number {
  return 'powerByLevel' in def ? (def.powerByLevel[Math.min(level, def.powerByLevel.length) - 1] ?? 1) : 1;
}

/** Numbers for the {dmg} {heal} {shield} {n} {atk} placeholders, from the data times the level's power. */
export function skillValues(def: SkillDef, power: number): Record<string, number> {
  const values: Record<string, number> = {};
  for (const effect of def.effects) {
    if (effect.kind === 'damage') {
      values.dmg ??= Math.round(effect.atkPct * power);
      // A capped damage effect (Chain Lightning) names how many foes it reaches.
      if (effect.maxTargets !== undefined) values.n ??= effect.maxTargets;
    } else if (effect.kind === 'heal') values.heal ??= Math.round(effect.maxHpPct * power);
    else if (effect.kind === 'shield') values.shield ??= Math.round(effect.maxHpPct * power);
    else if (effect.kind === 'taunt') values.n = effect.attacks;
    else if (effect.kind === 'poison') values.n = effect.stacks;
    else if (effect.kind === 'enrage' || effect.kind === 'empower') values.atk = Math.round(effect.atkPct);
  }
  return values;
}

export const skillName = (skillId: string): string => t(`skill.${skillId}.name`);

export function skillDescription(def: SkillDef, level: number): string {
  return t(`skill.${def.id}.desc`, skillValues(def, skillPower(def, level)));
}

function effectLine(effect: SkillEffect, power: number): string | null {
  const target = 'target' in effect ? t(`skill.target.${effect.target}`) : '';
  if (effect.kind === 'damage') return t('skill.eff.damage', { pct: Math.round(effect.atkPct * power), target });
  if (effect.kind === 'heal') return t('skill.eff.heal', { pct: Math.round(effect.maxHpPct * power), target });
  if (effect.kind === 'shield') return t('skill.eff.shield', { pct: Math.round(effect.maxHpPct * power), target });
  return null;
}

/** The skill tier a unit casts at comes from the weapon in its hand (units themselves are always common). */
function weaponRarity(unit: UnitState): Rarity {
  return unit.equipment.weapon?.rarity ?? 'common';
}

/** What a legendary or mythic weapon adds on top of the base skill. */
export function bonusLines(def: UnitSkillDef, rarity: Rarity, level: number): string[] {
  if (rarity !== 'legendary' && rarity !== 'mythic') return [];
  const power = skillPower(def, level);
  const lines = (rarity === 'mythic' ? def.mythic : def.legendary).flatMap((effect) => effectLine(effect, power) ?? []);
  return lines.length > 0 ? [t(`skill.bonus.${rarity}`), ...lines] : [];
}

export interface FighterInfo {
  title: string;
  skill: string;
  level: string;
  desc: string;
  bonus: string[];
  charge: string;
  tier: Rarity;
}

/** What the unit info panel shows for a team unit or a skilled monster, or null if it has no skill. */
export function fighterInfo(content: Content, state: RunState, uid: number, monsterId: string | undefined): FighterInfo | null {
  if (monsterId !== undefined) {
    const enemy = state.enemies.find((e) => e.uid === uid);
    const def = content.monsters[monsterId]?.skill;
    if (!def || !enemy) return null;
    return { title: t(`monster.${monsterId}.name`), skill: skillName(def.id), level: '', desc: skillDescription(def, 1), bonus: [], charge: t('skill.charge', { n: enemy.charge, max: def.charge }), tier: 'common' };
  }
  const unit = state.team.find((u) => u.uid === uid);
  const def = unit ? unitSkillOf(content, unit) : undefined;
  if (!unit || !def) return null;
  const level = skillLevel(state, unit.unitId);
  return {
    title: `${t(`unit.${unit.unitId}.name`)}  ${'★'.repeat(unit.tier)}`,
    skill: skillName(def.id),
    level: t('skill.level', { n: level, max: content.rules.skills.maxLevel }),
    desc: skillDescription(def, level),
    bonus: bonusLines(def, weaponRarity(unit), level),
    charge: t('skill.charge', { n: unit.charge, max: def.charge }),
    tier: weaponRarity(unit),
  };
}

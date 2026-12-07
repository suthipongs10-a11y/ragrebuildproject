import type { UnitSkillDef } from '../../data/gameSchema';
import type { PathTier, PathTierCard } from '../../sim/pathTypes';

/** Art ids of the skill icons (pack still to be drawn; every user falls back to a drawn icon while an id is absent). */
export const classSkillIconId = (skillId: string): string => `icon_skill_${skillId}`;
export const pathSkillIconId = (skillId: string): string => `icon_path_${skillId}`;
export const pathTraitIconId = (traitId: string): string => `icon_trait_${traitId}`;
export const pathUltIconId = (ultimateId: string): string => `icon_ult_${ultimateId}`;

/**
 * The icon id of one path tier. Empowered has no icon of its own: it wears the path skill's, so `skillId` (the id of the
 * path's tier-1 skill row) is needed for it.
 */
export function tierIconId(row: Pick<PathTierCard, 'tier' | 'id'>, skillId: string): string {
  const byTier: Record<PathTier, string> = {
    skill: pathSkillIconId(row.id),
    trait: pathTraitIconId(row.id),
    empowered: pathSkillIconId(skillId),
    ultimate: pathUltIconId(row.id),
  };
  return byTier[row.tier];
}

/** What a class skill's drawn stand-in shows. */
export type SkillGlyph = 'burst' | 'fork' | 'shield' | 'heal' | 'poison';

/** The glyph for a skill, read from its effects: poison, then heal, then shield / taunt, then a multi-target or a single hit. */
export function skillGlyph(skill: UnitSkillDef): SkillGlyph {
  const kinds = new Set(skill.effects.map((effect) => effect.kind));
  if (kinds.has('poison')) return 'poison';
  if (kinds.has('heal')) return 'heal';
  if (kinds.has('shield') || kinds.has('taunt')) return 'shield';
  const multi = skill.effects.some((effect) => effect.kind === 'damage' && (effect.target === 'foe_all' || effect.target === 'foe_rear' || (effect.maxTargets ?? 1) > 1));
  return multi ? 'fork' : 'burst';
}

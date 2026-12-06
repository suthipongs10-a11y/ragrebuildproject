import { MONSTER_AURAS } from './monsterAuras';
import { MONSTER_STRIKES } from './monsterStrikes';
import { PLAYER_SKILLS } from './playerSkills';
import type { SkillFxDef } from './types';

/** skillId -> its own effect. One entry per skill in units.json / monsters.json. */
export const SKILL_FX: Record<string, SkillFxDef> = { ...PLAYER_SKILLS, ...MONSTER_STRIKES, ...MONSTER_AURAS };

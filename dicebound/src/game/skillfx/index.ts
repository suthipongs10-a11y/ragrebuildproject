import { CINDER_SKILLS } from './cinderSkills';
import { REACH_SKILLS } from './reachSkills';
import { CLASS_SKILLS_B } from './classSkillsB';
import { CLASS_SKILLS_B2 } from './classSkillsB2';
import { MONSTER_AURAS } from './monsterAuras';
import { MONSTER_STRIKES } from './monsterStrikes';
import { PLAYER_SKILLS } from './playerSkills';
import type { SkillFxDef } from './types';

/** skillId -> its own effect. One entry per skill in units.json / monsters.json. */
export const SKILL_FX: Record<string, SkillFxDef> = { ...PLAYER_SKILLS, ...CLASS_SKILLS_B, ...CLASS_SKILLS_B2, ...MONSTER_STRIKES, ...MONSTER_AURAS, ...CINDER_SKILLS, ...REACH_SKILLS };

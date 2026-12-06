import { z } from 'zod';
import { lapSchema, modsSchema, monsterSkillSchema, RARITIES, raritySchema, type LapDef } from './gameSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/** The board mode's difficulty levels, easiest first. A run keeps its level from creation to the end. */
export const DIFFICULTY_IDS = ['normal', 'hard', 'hell'] as const;
export const difficultyIdSchema = z.enum(DIFFICULTY_IDS);
export type DifficultyId = z.infer<typeof difficultyIdSchema>;

/**
 * Mechanics a difficulty or a run modifier switches on, all built from battle primitives that already exist.
 * Values from the difficulty and from every rolled modifier add up.
 */
export const runRulesSchema = z
  .object({
    /** Chance (percent) that a fresh wave carries one elite (a monster with a trait from eliteTraits). */
    eliteChancePct: z.number().min(0).max(100),
    /** Chance (percent) that the lead of an elite gate also carries a trait. */
    gateEliteChancePct: z.number().min(0).max(100),
    /** Skill gauges of every monster are this much smaller (never below minSkillCharge). */
    enemyChargeCut: z.number().int().nonnegative(),
    /** Poison stacks every monster's plain attack adds. */
    enemyPoisonOnHit: z.number().int().nonnegative(),
    /** Bosses heal this share (percent) of their max HP at the start of each of their turns. */
    bossHealPct: z.number().nonnegative(),
    /** Every monster enters the field with a shield of this share (percent) of its max HP. */
    enemyShieldPct: z.number().nonnegative(),
    /** Items that drop (landings, waves, gates) come this many rarity levels higher. */
    dropRarityLift: z.number().int().nonnegative(),
    /** Risk tiles and hazards hurt this much more (percent). */
    riskHarmPct: z.number().nonnegative(),
  })
  .partial()
  .strict();
export type RunRules = z.infer<typeof runRulesSchema>;
export type RunRuleKey = keyof RunRules;

/** A trait an elite monster carries. Each field is one existing primitive; a trait needs at least one. */
export const eliteTraitSchema = z
  .object({
    id,
    /** Starts the fight behind a shield of this share of its max HP. */
    shieldPct: z.number().positive().optional(),
    /** Poison stacks added by each plain attack. */
    poison: z.number().int().positive().optional(),
    /** The monster enrage rule (monsters.json `enrage`). */
    enrage: z.object({ belowPct: z.number().min(1).max(99), atkPct: z.number().positive() }).optional(),
    /** On death it splits into `count` copies of itself at `hpPct` of its max HP (summons; no trait). */
    split: z.object({ count: z.number().int().positive(), hpPct: z.number().positive().max(100) }).optional(),
    /** Each hit a unit lands on it sends this share (percent) of the damage back (thorns, the other way round). */
    reflectPct: z.number().positive().max(100).optional(),
  })
  .strict()
  .refine((t) => t.shieldPct !== undefined || t.poison !== undefined || t.enrage !== undefined || t.split !== undefined || t.reflectPct !== undefined, 'an elite trait needs at least one effect');
export type EliteTraitDef = z.infer<typeof eliteTraitSchema>;

/** A Hell run modifier: passive mods (the shared vocabulary) and/or run rules. */
export const runModifierSchema = z.object({ id, icon: id, mods: modsSchema.default({}), rules: runRulesSchema.default({}) }).strict();
export type RunModifierDef = z.infer<typeof runModifierSchema>;

/** At `belowPct` of its HP a boss swaps to `skill` (a key of `skills`) and its gauge shrinks by `chargeCut`. */
export const bossPhaseSchema = z.object({ belowPct: z.number().min(1).max(99), skill: id, chargeCut: z.number().int().nonnegative() }).strict();
export type BossPhaseDef = z.infer<typeof bossPhaseSchema>;

const byRarity = z.record(raritySchema, z.number().nonnegative());

export const difficultySchema = z
  .object({
    id: difficultyIdSchema,
    /** Lap set the run plays: 'normal' is laps.json, anything else a key of the extra lap files. */
    laps: id,
    /** Winning a run on this level opens this one; null = always open. */
    unlockedBy: difficultyIdSchema.nullable(),
    /** Multiplies the currency a finished run banks. */
    shardMultiplier: z.number().positive(),
    /** Passive bonuses, same vocabulary as relics and ascension (the secondary knob). */
    mods: modsSchema,
    rules: runRulesSchema,
    /** Monsters without a skill get the one grantedSkills names for them. */
    grantSkills: z.boolean(),
    /** Bosses listed in bossPhases get their second phase. */
    bossPhases: z.boolean(),
    /** Elite waves (chance in rules.eliteChancePct): extra HP share and the traits that may be drawn. */
    elite: z.object({ hpPct: z.number().nonnegative(), traits: z.array(id).min(1) }).nullable(),
    /** How many run modifiers a run rolls, [min, max]. */
    modifierCount: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
    /** Item rarity weights by source stars (items.json drops.weightsByStars shape); null = the items.json table. */
    dropWeightsByStars: z.array(byRarity).nullable(),
    /** Laps whose won gate is followed by a charm offer; null = charms.json afterGateLaps. */
    charmAfterGateLaps: z.array(z.number().int().positive()).nullable(),
  })
  .strict();
export type DifficultyDef = z.infer<typeof difficultySchema>;

export const difficultiesFileSchema = z
  .object({
    /** Currency a finished run banks: laps cleared x perLap, plus winBonus on a win, all x the level's multiplier. */
    shards: z.object({ perLap: z.number().nonnegative(), winBonus: z.number().nonnegative() }).strict(),
    /** Smallest gauge any charge cut can leave a monster skill with. */
    minSkillCharge: z.number().int().positive(),
    /** Extra monster skills, by key (the skill's own `id` names its locale keys and effect). */
    skills: z.record(id, monsterSkillSchema),
    /** Monster id -> key of `skills`, for monsters that have no skill of their own. */
    grantedSkills: z.record(id, id),
    /** Boss monster id -> its second phase. */
    bossPhases: z.record(id, bossPhaseSchema),
    eliteTraits: z.array(eliteTraitSchema).min(1),
    modifiers: z.array(runModifierSchema),
    difficulties: z.array(difficultySchema),
  })
  .strict();
export type DifficultiesFile = z.infer<typeof difficultiesFileSchema>;

/** The parsed file, indexed. */
export interface DifficultyContent {
  shards: DifficultiesFile['shards'];
  minSkillCharge: number;
  skills: DifficultiesFile['skills'];
  grantedSkills: Record<string, string>;
  bossPhases: Record<string, BossPhaseDef>;
  eliteTraits: Record<string, EliteTraitDef>;
  modifiers: Record<string, RunModifierDef>;
  levels: Record<DifficultyId, DifficultyDef>;
  /** Lap list each level plays. */
  laps: Record<DifficultyId, LapDef[]>;
}

export const lapListSchema = z.array(lapSchema);

interface Refs {
  monsters: Record<string, { skill?: unknown; traits: string[] }>;
  wavePools: Record<string, unknown>;
  hazards: Record<string, unknown>;
  normalLaps: LapDef[];
  weightRows: number;
}

/** Cross-references and shapes zod cannot see (`lapSets`: the extra lap files only). Returns every problem found. */
export function validateDifficulties(file: DifficultiesFile, lapSets: Record<string, LapDef[]>, refs: Refs): string[] {
  const problems: string[] = [];
  const where = 'difficulties.json';
  const need = (what: string, table: Record<string, unknown>, ref: string): void => {
    if (!(ref in table)) problems.push(`${where}: unknown ${what} "${ref}"`);
  };
  const seen = new Set<string>();
  for (const level of file.difficulties) {
    if (seen.has(level.id)) problems.push(`${where}: duplicate difficulty "${level.id}"`);
    seen.add(level.id);
    need('lap set', { ...lapSets, normal: refs.normalLaps }, level.laps);
    if (level.unlockedBy === level.id) problems.push(`${where}: ${level.id} cannot unlock itself`);
    if (level.modifierCount[0] > level.modifierCount[1]) problems.push(`${where}: ${level.id} modifierCount min is above max`);
    if (level.modifierCount[1] > file.modifiers.length) problems.push(`${where}: ${level.id} wants more modifiers than exist`);
    for (const trait of level.elite?.traits ?? []) if (!file.eliteTraits.some((t) => t.id === trait)) problems.push(`${where}: unknown elite trait "${trait}"`);
    if (level.dropWeightsByStars && level.dropWeightsByStars.length !== refs.weightRows) problems.push(`${where}: ${level.id} dropWeightsByStars needs ${refs.weightRows} rows`);
    for (const row of level.dropWeightsByStars ?? []) if (RARITIES.some((r) => row[r] === undefined)) problems.push(`${where}: ${level.id} dropWeightsByStars rows need every rarity`);
    const laps = level.laps === 'normal' ? refs.normalLaps : (lapSets[level.laps] ?? []);
    for (const lap of level.charmAfterGateLaps ?? []) if (lap >= laps.length) problems.push(`${where}: ${level.id} has no lap after the gate of lap ${lap}`);
  }
  for (const want of DIFFICULTY_IDS) if (!seen.has(want)) problems.push(`${where}: missing difficulty "${want}"`);
  for (const [monster, skill] of Object.entries(file.grantedSkills)) {
    need('monster', refs.monsters, monster);
    need('skill', file.skills, skill);
    if (refs.monsters[monster]?.skill !== undefined) problems.push(`${where}: ${monster} already has a skill`);
  }
  for (const [boss, phase] of Object.entries(file.bossPhases)) {
    need('monster', refs.monsters, boss);
    need('skill', file.skills, phase.skill);
    if (!refs.monsters[boss]?.traits.includes('boss')) problems.push(`${where}: ${boss} is not a boss`);
  }
  // Backdrops and boards are picked by act theme: extra laps may only reuse the act/theme pairs of laps.json.
  const pairs = new Set(refs.normalLaps.map((lap) => `${lap.act}:${lap.theme}`));
  for (const [set, laps] of Object.entries(lapSets)) {
    laps.forEach((lap, i) => {
      const file = `laps_${set}.json`;
      if (lap.lap !== i + 1) problems.push(`${file}: entry ${i} should be lap ${i + 1}`);
      if (!pairs.has(`${lap.act}:${lap.theme}`)) problems.push(`${file}: lap ${lap.lap} act ${lap.act} / theme ${lap.theme} is not an act of laps.json`);
      if (!(lap.wavePool in refs.wavePools)) problems.push(`${file}: unknown wave pool "${lap.wavePool}"`);
      for (const m of lap.gate.monsters) if (!(m in refs.monsters)) problems.push(`${file}: unknown monster "${m}"`);
      if (lap.hazard && !(lap.hazard.kind in refs.hazards)) problems.push(`${file}: unknown hazard "${lap.hazard.kind}"`);
    });
    if (laps.length === 0) problems.push(`laps_${set}.json: at least one lap is required`);
  }
  return problems;
}

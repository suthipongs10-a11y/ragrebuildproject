import { z } from 'zod';
import { DIFFICULTY_IDS, difficultyIdSchema, type DifficultyId } from './difficultySchema';
import { dustIdSchema } from './dustIds';
import { periodicSchema } from './mechanicSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');
const pct = z.number().positive().max(100);

/** Things a base monster already does that rule an affix out (they would stack into something unreadable or unfair). */
export const AFFIX_CLASHES = ['summon', 'onDeath', 'enrage', 'healer'] as const;
export const affixClashSchema = z.enum(AFFIX_CLASHES);
export type AffixClash = z.infer<typeof affixClashSchema>;

/**
 * One elite affix. Every rule is a battle primitive; an affix needs at least one:
 * - enrage: below `belowPct` of its HP it hits `atkPct`% harder, once (the monster enrage rule);
 * - split: on death it splits into `count` plain copies of itself at `hpPct`% of their max HP;
 * - reflectPct: a unit's plain hit sends this share of the damage back (class skills are not reflected);
 * - lifestealPct: its hits heal it for this share of the HP they take off (shields soak it away);
 * - hitCapPct: one hit never takes more than this share of its max HP (poison and thorns go past it);
 * - summon: on every `every`-th round it calls `count` copies of the weakest monster of the lap's wave pool,
 *   never more than `max` of them alive; the round before, it announces the call;
 * - periodic: moves in the shared monster vocabulary (mechanics.periodic), e.g. a ward or a rally.
 */
export const eliteAffixSchema = z
  .object({
    id,
    /** Aura, ring and tag colour, '#rrggbb'. */
    color: z.string().regex(/^#[0-9a-f]{6}$/i, 'colours are #rrggbb'),
    /** An existing icon frame (assets/manifest.json). */
    icon: id,
    /** Two affixes on one elite never share a tag. */
    tag: z.enum(['offense', 'defense', 'support', 'swarm']),
    /** Dust the kill pays out. */
    dust: dustIdSchema,
    /** Relative draw weight among the affixes a monster may take. */
    weight: z.number().positive().default(1),
    /** A base monster with any of these never takes the affix. */
    clashes: z.array(affixClashSchema).default([]),
    enrage: z.object({ belowPct: z.number().min(1).max(99), atkPct: z.number().positive() }).strict().optional(),
    split: z.object({ count: z.number().int().positive(), hpPct: pct }).strict().optional(),
    reflectPct: pct.optional(),
    lifestealPct: pct.optional(),
    hitCapPct: pct.optional(),
    summon: z.object({ every: z.number().int().min(2), count: z.number().int().positive(), max: z.number().int().positive() }).strict().optional(),
    periodic: z.array(periodicSchema).min(1).optional(),
  })
  .strict()
  .refine(
    (a) => [a.enrage, a.split, a.reflectPct, a.lifestealPct, a.hitCapPct, a.summon, a.periodic].some((rule) => rule !== undefined),
    'an elite affix needs at least one rule',
  );
export type EliteAffixDef = z.infer<typeof eliteAffixSchema>;

/**
 * When elites appear on one difficulty. A regular wave drawn on lap `fromLap` or later carries an elite with
 * `chancePct` + `perLapPct` per lap past `fromLap` (never above `maxChancePct`, plus any eliteChancePct run rule);
 * each further elite up to `maxPerWave` takes the same chance again. `affixes`: how many an elite carries from a lap on.
 */
export const eliteLevelSchema = z
  .object({
    fromLap: z.number().int().positive(),
    chancePct: z.number().min(0).max(100),
    perLapPct: z.number().nonnegative(),
    maxChancePct: z.number().min(0).max(100),
    maxPerWave: z.number().int().positive(),
    affixes: z.array(z.object({ fromLap: z.number().int().positive(), count: z.number().int().positive() }).strict()).min(1),
    /** The elite's HP and attack over the plain monster's, percent. */
    hpPct: z.number().nonnegative(),
    atkPct: z.number().nonnegative(),
    /** Paid when an elite dies: dust of its affix's kind, and gold on top of the monster's own bounty. */
    rewardDust: z.number().int().nonnegative(),
    rewardGold: z.number().int().nonnegative(),
  })
  .strict();
export type EliteLevelDef = z.infer<typeof eliteLevelSchema>;

export const elitesFileSchema = z
  .object({
    /** Monsters with any of these traits, or these mechanics, are never made elite (bosses, gate leaders, pillars, thieves that flee). */
    excludeTraits: z.array(z.enum(['flying', 'thief', 'elite', 'boss'])),
    excludeMechanics: z.array(z.enum(['idle', 'flee'])),
    /** The clear of a wave whose elite was slain drops with at least `chancePct`, lifted `lift` rarity levels. */
    spoils: z.object({ chancePct: z.number().min(0).max(100), lift: z.number().int().nonnegative() }).strict(),
    levels: z.record(difficultyIdSchema, eliteLevelSchema),
    affixes: z.array(eliteAffixSchema).min(1),
  })
  .strict();
export type ElitesFile = z.infer<typeof elitesFileSchema>;

export interface EliteContent {
  excludeTraits: ElitesFile['excludeTraits'];
  excludeMechanics: ElitesFile['excludeMechanics'];
  spoils: ElitesFile['spoils'];
  levels: Record<DifficultyId, EliteLevelDef>;
  affixes: Record<string, EliteAffixDef>;
}

/** Cross-references zod cannot see. */
export function validateElites(file: ElitesFile, monsters: Record<string, unknown>): string[] {
  const problems: string[] = [];
  const where = 'elites.json';
  const seen = new Set<string>();
  for (const affix of file.affixes) {
    if (seen.has(affix.id)) problems.push(`${where}: duplicate affix "${affix.id}"`);
    seen.add(affix.id);
    if (affix.summon && affix.summon.count > affix.summon.max) problems.push(`${where}: ${affix.id} summons more than its cap`);
    for (const move of affix.periodic ?? []) {
      for (const effect of move.effects) if (effect.kind === 'summon') for (const m of effect.monsters) if (!(m in monsters)) problems.push(`${where}: unknown monster "${m}"`);
    }
  }
  for (const level of DIFFICULTY_IDS) {
    const def = file.levels[level];
    if (!def) {
      problems.push(`${where}: missing level "${level}"`);
      continue;
    }
    if (def.maxChancePct < def.chancePct) problems.push(`${where}: ${level} maxChancePct is below chancePct`);
    if (def.affixes.some((step) => step.count > new Set(file.affixes.map((a) => a.tag)).size)) problems.push(`${where}: ${level} wants more affixes than there are tags`);
  }
  return problems;
}

export function indexElites(file: ElitesFile): EliteContent {
  return {
    excludeTraits: file.excludeTraits,
    excludeMechanics: file.excludeMechanics,
    spoils: file.spoils,
    levels: file.levels as Record<DifficultyId, EliteLevelDef>,
    affixes: Object.fromEntries(file.affixes.map((a) => [a.id, a])),
  };
}

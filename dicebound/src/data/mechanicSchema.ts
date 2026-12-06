import { z } from 'zod';
import { dustIdSchema } from './dustIds';
import { monsterSkillEffect } from './skillSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * A move a monster makes on a fixed beat of its own rounds (its `age`): every `every`-th round it casts
 * `effects` (named `skill.<id>`). `phase` limits it to a boss phase (see `phase2BelowPct`). A `free` move
 * comes on top of the monster's turn; any other replaces it.
 */
export const periodicSchema = z
  .object({
    id,
    every: z.number().int().positive(),
    effects: z.array(monsterSkillEffect).min(1),
    phase: z.union([z.literal(1), z.literal(2)]).optional(),
    free: z.boolean().optional(),
  })
  .strict();
export type PeriodicDef = z.infer<typeof periodicSchema>;

/**
 * Monster tricks beyond the skill gauge, each one small, generic and data-driven:
 * - guard: takes `pct`% less damage until its `untilRound`-th round is over (or, with `breakOnSkill`, a class skill hits it);
 * - plates: starts with `count`; each one swallows one damaging hit whole; one grows back every `regenEvery` rounds (up to `count`);
 * - shelter: takes `pct`% less damage while any `monster` of its side still stands;
 * - flee: leaves the field at the end of round `afterRound` (no bounty), stealing `stealDust` from the largest dust pile;
 * - phase2BelowPct: below this share of its max HP it enters phase 2 once (plates break, phase-2 moves start);
 * - idle: never attacks or casts; only its periodic moves happen.
 */
export const mechanicsSchema = z
  .object({
    periodic: z.array(periodicSchema).min(1).optional(),
    guard: z.object({ pct: z.number().positive().max(100), untilRound: z.number().int().positive(), breakOnSkill: z.boolean() }).strict().optional(),
    plates: z.object({ count: z.number().int().positive(), regenEvery: z.number().int().positive() }).strict().optional(),
    shelter: z.object({ monster: id, pct: z.number().positive().max(100) }).strict().optional(),
    flee: z.object({ afterRound: z.number().int().positive(), stealDust: z.number().int().positive() }).strict().optional(),
    phase2BelowPct: z.number().min(1).max(99).optional(),
    idle: z.boolean().optional(),
  })
  .strict();
export type MechanicsDef = z.infer<typeof mechanicsSchema>;

/** What a monster leaves on death beyond the old spawn / explosion: dust for the team, or a burning pool. */
export const deathDustSchema = z.object({ kind: dustIdSchema, amount: z.number().int().positive() }).strict();
/** A pool burns every living unit for `maxHpPct`% of its max HP at each round start, `rounds` times; a new one refreshes it. */
export const deathPoolSchema = z.object({ maxHpPct: z.number().positive(), rounds: z.number().int().positive() }).strict();

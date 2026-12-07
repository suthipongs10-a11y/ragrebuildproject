import { z } from 'zod';

const count = z.number().int().nonnegative();
const steps = z.number().int().positive();
const pct = z.number().min(0).max(100);

/** When a wanderer may turn up: from lap `minLap`, `spawnChancePct` at each lap start (never twice at once). */
const appearance = {
  enabled: z.boolean(),
  minLap: z.number().int().positive(),
  spawnChancePct: pct,
  /** Its time on the board: on the last turn its intent says it is going, and it goes. */
  maxTurns: z.number().int().min(2),
};

/** Mossbell's free gift with a stall visit (one drawn by weight): a team heal or nudges for this lap. */
export const stallGiftSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('heal_pct'), value: z.number().positive(), weight: z.number().positive() }).strict(),
  z.object({ kind: z.literal('nudge'), value: steps, weight: z.number().positive() }).strict(),
]);
export type StallGiftDef = z.infer<typeof stallGiftSchema>;

/** A Glimmerhare gift: force dice, an item `lift` rarities above a wave drop, or xp for every unit (xp_all scale). */
export const hareGiftSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('force_die'), value: steps }).strict(),
  z.object({ kind: z.literal('item'), lift: count }).strict(),
  z.object({ kind: z.literal('xp_all'), value: steps }).strict(),
]);
export type HareGiftDef = z.infer<typeof hareGiftSchema>;

/** Mossbell, the friendly pedlar: 1 step clockwise, rests every `restEvery`-th turn, keeps a step away from the pawn. */
export const mossbellSchema = z
  .object({
    ...appearance,
    steps,
    restEvery: z.number().int().min(2),
    /** Landing on him opens a stall of `items` shop offers (+`critExtraItems` on a crit) at `discountPct` off, plus a gift. */
    stall: z.object({ items: steps, critExtraItems: count, discountPct: pct }).strict(),
    gifts: z.array(stallGiftSchema).min(1),
    /** Passing him: a tip, and he rests on his next turn. */
    passTipGold: count,
    maxVisits: steps,
  })
  .strict();

/** Tollgnaw, the pest: hunts the pawn along the shorter arc, sniffs every `sniffEvery`-th turn, steals and tolls gold. */
export const tollgnawSchema = z
  .object({
    ...appearance,
    /** It never turns up while the purse holds less than this. */
    minPlayerGold: count,
    steps,
    sniffEvery: z.number().int().min(2),
    /** Walking onto the pawn: `stealPct` of the gold, at least `stealMin` and at most `stealMax` (never more than there is). */
    stealPct: pct,
    stealMin: count,
    stealMax: count,
    /** After a theft it hops this far away from the pawn and rests this many turns. */
    fleeSteps: steps,
    restAfterSteal: count,
    /** Passing it: this much gold goes into its sack. */
    passToll: count,
    /** Landing on it: the sack back at `beatPayoutPct` percent plus `beatBonusGold` (the bonus is what a crit or molten tile raises). */
    beatPayoutPct: z.number().nonnegative(),
    beatBonusGold: count,
  })
  .strict();

/** The Glimmerhare: shy and lucky, flees the pawn when it comes within `fleeRange` behind, otherwise sits still. */
export const glimmerhareSchema = z
  .object({
    ...appearance,
    /** No new hare until this many laps after one turned up. */
    cooldownLaps: count,
    fleeRange: steps,
    fleeStepsMin: steps,
    fleeStepsMax: steps,
    /** Passing it: its next move gains this many steps, and (once per hare) this many rerolls this lap. */
    startleSteps: count,
    startleRerolls: count,
    gifts: z.array(hareGiftSchema).min(1),
    giftChoices: steps,
    /** Extra picks a crit gives (a molten tile gives one more as well). */
    critExtraPicks: count,
  })
  .strict();

export const WANDERER_IDS = ['tollgnaw', 'mossbell', 'glimmerhare'] as const;
export type WandererId = (typeof WANDERER_IDS)[number];

/**
 * Board wanderers (wanderers.json). They never stop on the gate (it counts as a step), never share a tile, spawn at
 * least `minSpawnDistance` steps from the pawn both ways, act in `moveOrder` after the landed tile and before the fight,
 * and show their next move one turn ahead.
 */
export const wanderersFileSchema = z
  .object({
    enabled: z.boolean(),
    minSpawnDistance: steps,
    moveOrder: z.array(z.enum(WANDERER_IDS)).length(WANDERER_IDS.length),
    mossbell: mossbellSchema,
    tollgnaw: tollgnawSchema,
    glimmerhare: glimmerhareSchema,
  })
  .strict();
export type WanderersDef = z.infer<typeof wanderersFileSchema>;
export type MossbellDef = WanderersDef['mossbell'];
export type TollgnawDef = WanderersDef['tollgnaw'];
export type GlimmerhareDef = WanderersDef['glimmerhare'];

/** Cross-references zod cannot see. */
export function validateWanderers(file: WanderersDef): string[] {
  const problems: string[] = [];
  const where = 'wanderers.json';
  if (new Set(file.moveOrder).size !== file.moveOrder.length) problems.push(`${where}: moveOrder repeats a wanderer`);
  if (file.tollgnaw.stealMin > file.tollgnaw.stealMax) problems.push(`${where}: tollgnaw stealMin is above stealMax`);
  if (file.glimmerhare.fleeStepsMin > file.glimmerhare.fleeStepsMax) problems.push(`${where}: glimmerhare fleeStepsMin is above fleeStepsMax`);
  if (file.glimmerhare.giftChoices > file.glimmerhare.gifts.length) problems.push(`${where}: glimmerhare offers more gifts than it has`);
  return problems;
}

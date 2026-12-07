import { z } from 'zod';
import { raritySchema } from './gameSchema';

/** One number per lap band (fortune_spirits.json `bandFromLaps`). */
const byBand = z.array(z.number().nonnegative()).min(1);
const pct = z.number().min(0).max(100);
const mult = z.number().min(0);

/**
 * A blessing a spirit may offer, with its value for each lap band. Everything a card shows (class, tile, dust kind,
 * die side, relic, charm) is drawn from the spirit stream when the offer opens.
 * - gold, force_die, rerolls (free rerolls this lap), nudges, heal_pct (team heal, % of max HP), xp_all (every unit): `values`;
 * - skill_level: `classes` distinct owned classes, each `values` levels; tile_upgrade: `values` upgrades of +1 star,
 *   each on an owned tile still below the top star; item: an item of `rarities`; die_face: `faces` on the lowest blank side;
 * - dust: `values` of one dust kind; heart: `values` hearts, or `fullGold` gold when the hearts are full; relic, charm: one.
 */
export const blessingDefSchema = z.discriminatedUnion('kind', [
  z.object({ id: z.string(), kind: z.enum(['gold', 'force_die', 'rerolls', 'nudges', 'heal_pct', 'xp_all', 'dust', 'tile_upgrade']), values: byBand }).strict(),
  z.object({ id: z.string(), kind: z.literal('skill_level'), values: byBand, classes: byBand }).strict(),
  z.object({ id: z.string(), kind: z.literal('item'), rarities: z.array(raritySchema).min(1) }).strict(),
  z.object({ id: z.string(), kind: z.literal('die_face'), faces: z.array(z.string()).min(1) }).strict(),
  z.object({ id: z.string(), kind: z.literal('heart'), values: byBand, fullGold: byBand }).strict(),
  z.object({ id: z.string(), kind: z.enum(['relic', 'charm']) }).strict(),
]);
export type BlessingDef = z.infer<typeof blessingDefSchema>;
export type BlessingKind = BlessingDef['kind'];

/** How likely a spirit is to follow its combo: base + perLap per lap after the first + pity, capped, then x the chasing multiplier. */
const chanceSchema = z.object({ basePct: pct, perLapPct: pct, pityPct: pct, capPct: pct }).strict();

const spiritSchema = z
  .object({
    id: z.string(),
    /** Locale key of its arrival line. */
    lineKey: z.string(),
    /** Blessings on offer (drawn without replacement from `pool`); the player takes one. */
    offer: z.number().int().positive(),
    pool: z.array(blessingDefSchema).min(1),
  })
  .strict();

/** How the final die of a combo was come by, and what that does to a spirit's chance and to pity. */
export const COMPLETED_BY = ['roll', 'reroll', 'nudge', 'force'] as const;
export type CompletedBy = (typeof COMPLETED_BY)[number];
/** A spirit's chance is multiplied by `chanceMult`, and the pity a miss adds by `pityMult`. */
const chasingSchema = z.object({ chanceMult: mult, pityMult: mult }).strict();

/**
 * Fortune spirits (fortune_spirits.json): a triple or a straight may draw a spirit that offers blessings; a 6-6-6 is the
 * jackpot, pays part of the pot and always brings Auntie Sixfold (unless a force die made it: then it is a triple, with
 * the pot share cut). All their randomness comes from their own stream (`streamSalt` x the run seed), never the run's rng.
 */
export const spiritsFileSchema = z
  .object({
    enabled: z.boolean(),
    streamSalt: z.number().int().nonnegative(),
    /** First lap of each band; values `byBand` have one entry per band (the last band runs to the end of the run). */
    bandFromLaps: z.array(z.number().int().positive()).min(1),
    chasing: z.object(Object.fromEntries(COMPLETED_BY.map((by) => [by, chasingSchema])) as Record<CompletedBy, typeof chasingSchema>).strict(),
    /** Intensity of the view's fanfare per combo kind. */
    fanfare: z.object({ pair: z.number().int().positive(), triple: z.number().int().positive(), straight: z.number().int().positive(), jackpot: z.number().int().positive() }).strict(),
    jackpot: z
      .object({
        /** The die value three of which make the jackpot. */
        face: z.number().int().positive(),
        potSharePct: z.array(pct).min(1),
        /** A force-completed jackpot pays this share of its usual pot share. */
        forcedShareMult: mult,
        /** Ways of making the last die that still count as a natural jackpot (Auntie comes). */
        naturalBy: z.array(z.enum(COMPLETED_BY)).min(1),
      })
      .strict(),
    triple: spiritSchema.extend({ id: z.literal('spirit_triple'), chance: chanceSchema }).strict(),
    straight: spiritSchema.extend({ id: z.literal('spirit_straight'), chance: chanceSchema }).strict(),
    jackpotSpirit: spiritSchema.extend({ id: z.literal('spirit_jackpot') }).strict(),
  })
  .strict();
export type SpiritsDef = z.infer<typeof spiritsFileSchema>;
export type SpiritDef = SpiritsDef['triple'] | SpiritsDef['straight'] | SpiritsDef['jackpotSpirit'];

/** Cross-references zod cannot see: band arrays of the right length, known faces, units and offers that fit. */
export function validateSpirits(file: SpiritsDef, refs: { faces: Record<string, unknown>; dieMax: number }): string[] {
  const problems: string[] = [];
  const where = 'fortune_spirits.json';
  const bands = file.bandFromLaps.length;
  if (file.bandFromLaps[0] !== 1) problems.push(`${where}: bandFromLaps must start at lap 1`);
  file.bandFromLaps.forEach((lap, i) => {
    if (i > 0 && lap <= (file.bandFromLaps[i - 1] ?? 0)) problems.push(`${where}: bandFromLaps must rise`);
  });
  if (file.jackpot.potSharePct.length !== bands) problems.push(`${where}: jackpot.potSharePct needs ${bands} entries`);
  if (file.jackpot.face > refs.dieMax) problems.push(`${where}: jackpot.face is not on the die`);
  const ids = new Set<string>();
  for (const spirit of [file.triple, file.straight, file.jackpotSpirit]) {
    if (ids.has(spirit.id)) problems.push(`${where}: duplicate spirit id "${spirit.id}"`);
    ids.add(spirit.id);
    if (spirit.offer > spirit.pool.length) problems.push(`${where}: ${spirit.id} offers more blessings than its pool has`);
    const blessingIds = new Set<string>();
    for (const b of spirit.pool) {
      if (blessingIds.has(b.id)) problems.push(`${where}: ${spirit.id} repeats blessing "${b.id}"`);
      blessingIds.add(b.id);
      const lists = 'values' in b ? [b.values, ...('classes' in b ? [b.classes] : []), ...('fullGold' in b ? [b.fullGold] : [])] : 'rarities' in b ? [b.rarities] : 'faces' in b ? [b.faces] : [];
      for (const list of lists) if (list.length !== bands) problems.push(`${where}: ${spirit.id}.${b.id} needs ${bands} values (one per band)`);
      if (b.kind === 'die_face') for (const face of b.faces) if (!(face in refs.faces)) problems.push(`${where}: ${spirit.id}.${b.id} unknown face "${face}"`);
    }
  }
  return problems;
}

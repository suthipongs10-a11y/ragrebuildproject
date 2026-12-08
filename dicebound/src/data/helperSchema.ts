import { z } from 'zod';
import { dustIdSchema, type DustId } from './itemSchema';
import { damageFx, healFx, poisonFx, shieldFx } from './skillSchema';
import { familiarSchema, indexFamiliars, validateFamiliars, type FamiliarContent } from './familiarSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * A helper's round, written with the skill vocabulary (skillSchema): plain damage, heal, poison and shield effects,
 * planned like a skill. Percentages are of the helper's own ATK / of the healed or shielded unit's max HP.
 */
const helperEffect = z.discriminatedUnion('kind', [damageFx, healFx, poisonFx, shieldFx]);
export type HelperEffect = z.infer<typeof helperEffect>;

export const HELPER_TIERS = ['small', 'dragon'] as const;
export type HelperTier = (typeof HELPER_TIERS)[number];

/**
 * Rules shared by every helper of a tier. `requires`: what the run must have done before one can be crafted
 * ('smelt_legendary': smelted a legendary or mythic item). `maxOwned`: helpers of the tier a run may hold at once.
 */
const tierRuleSchema = z.object({
  requires: z.enum(['smelt_legendary']).optional(),
  maxOwned: z.number().int().positive().optional(),
});
export type HelperTierRule = z.infer<typeof tierRuleSchema>;

/**
 * A summoned ally (helpers.json). `hpPct` / `atkPct`: share of the real team's average max HP / attack at battle start.
 * `flying`: single-target enemy attacks skip it while a ground ally stands. `frontline`: stands before the first unit
 * (so it is hit first); other ground helpers stand behind the last one. `firstHitCrit`: its first damage of each battle
 * is a critical hit. `onDeath`: damage (share of its ATK) dealt to one random living enemy as it falls.
 * `special`: on every `every`-th round of a fight (rounds every, 2*every, ...) it uses these effects instead of `effects`.
 */
export const helperSchema = z.object({
  id,
  tier: z.enum(HELPER_TIERS),
  cost: z.partialRecord(dustIdSchema, z.number().int().positive()),
  hpPct: z.number().positive().max(500),
  atkPct: z.number().min(0).max(500),
  flying: z.boolean(),
  frontline: z.boolean().default(false),
  firstHitCrit: z.boolean().default(false),
  effects: z.array(helperEffect).min(1),
  onDeath: z.object({ atkPct: z.number().positive().max(500) }).optional(),
  special: z.object({ every: z.number().int().min(2), effects: z.array(helperEffect).min(1) }).optional(),
});
export type HelperDef = z.infer<typeof helperSchema>;

export const helpersFileSchema = z.object({
  /** Different helpers a run may hold at once. */
  maxActive: z.number().int().positive(),
  /** Crafting an owned helper again adds a star, up to this. */
  maxStars: z.number().int().positive(),
  /** HP and ATK added per star above the first, in percent. */
  starBonusPct: z.number().min(0),
  tiers: z.object({ small: tierRuleSchema, dragon: tierRuleSchema }),
  helpers: z.array(helperSchema).min(1),
  /** Perch on one hero and change its attacks (familiarSchema.ts); they take no helper place. */
  familiars: z.array(familiarSchema).default([]),
});
export type HelpersFile = z.infer<typeof helpersFileSchema>;

/** helpers.json indexed: `order` is the file order (the altar's card order). */
export interface HelperContent {
  maxActive: number;
  maxStars: number;
  starBonusPct: number;
  tiers: Record<HelperTier, HelperTierRule>;
  order: string[];
  byId: Record<string, HelperDef>;
  familiars: FamiliarContent;
}

/** Cross-checks the schema cannot: unique ids, a real cost, an attacker that has attack. */
export function validateHelpers(file: HelpersFile): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const helper of file.helpers) {
    if (seen.has(helper.id)) problems.push(`helpers.json: duplicate id "${helper.id}"`);
    seen.add(helper.id);
    const cost = Object.values(helper.cost);
    if (cost.length === 0) problems.push(`helpers.json: ${helper.id} needs a cost`);
    const all = [...helper.effects, ...(helper.special?.effects ?? [])];
    const hits = all.some((e) => e.kind === 'damage') || helper.onDeath !== undefined;
    if (hits && helper.atkPct <= 0) problems.push(`helpers.json: ${helper.id} deals damage but has no atkPct`);
    if (helper.firstHitCrit && !helper.effects.some((e) => e.kind === 'damage')) problems.push(`helpers.json: ${helper.id} has firstHitCrit but never hits`);
  }
  if (file.maxStars > 5) problems.push('helpers.json: maxStars above 5');
  problems.push(...validateFamiliars(file.familiars, file.maxStars, file.helpers.map((h) => h.id)));
  return problems;
}

export function indexHelpers(file: HelpersFile): HelperContent {
  return { maxActive: file.maxActive, maxStars: file.maxStars, starBonusPct: file.starBonusPct, tiers: file.tiers, order: file.helpers.map((h) => h.id), byId: Object.fromEntries(file.helpers.map((h) => [h.id, h])), familiars: indexFamiliars(file.familiars) };
}

export type HelperCost = Partial<Record<DustId, number>>;

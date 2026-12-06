import { z } from 'zod';
import { dustIdSchema, type DustId } from './itemSchema';
import { damageFx, healFx, poisonFx } from './skillSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * A helper's round, written with the skill vocabulary (skillSchema): plain damage, heal and poison effects,
 * planned like a skill and fired every round. Percentages are of the helper's own ATK / of the healed unit's max HP.
 */
const helperEffect = z.discriminatedUnion('kind', [damageFx, healFx, poisonFx]);
export type HelperEffect = z.infer<typeof helperEffect>;

/**
 * A summoned ally (helpers.json). `hpPct` / `atkPct`: share of the real team's average max HP / attack at battle start.
 * `flying`: single-target enemy attacks skip it while a ground ally stands. `frontline`: stands before the first unit
 * (so it is hit first); other ground helpers stand behind the last one. `firstHitCrit`: its first damage of each battle
 * is a critical hit. `onDeath`: damage (share of its ATK) dealt to one random living enemy as it falls.
 */
export const helperSchema = z.object({
  id,
  tier: z.enum(['small']),
  cost: z.partialRecord(dustIdSchema, z.number().int().positive()),
  hpPct: z.number().positive().max(500),
  atkPct: z.number().min(0).max(500),
  flying: z.boolean(),
  frontline: z.boolean().default(false),
  firstHitCrit: z.boolean().default(false),
  effects: z.array(helperEffect).min(1),
  onDeath: z.object({ atkPct: z.number().positive().max(500) }).optional(),
});
export type HelperDef = z.infer<typeof helperSchema>;

export const helpersFileSchema = z.object({
  /** Different helpers a run may hold at once. */
  maxActive: z.number().int().positive(),
  /** Crafting an owned helper again adds a star, up to this. */
  maxStars: z.number().int().positive(),
  /** HP and ATK added per star above the first, in percent. */
  starBonusPct: z.number().min(0),
  helpers: z.array(helperSchema).min(1),
});
export type HelpersFile = z.infer<typeof helpersFileSchema>;

/** helpers.json indexed: `order` is the file order (the altar's card order). */
export interface HelperContent {
  maxActive: number;
  maxStars: number;
  starBonusPct: number;
  order: string[];
  byId: Record<string, HelperDef>;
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
    const hits = helper.effects.some((e) => e.kind === 'damage') || helper.onDeath !== undefined;
    if (hits && helper.atkPct <= 0) problems.push(`helpers.json: ${helper.id} deals damage but has no atkPct`);
    if (helper.firstHitCrit && !helper.effects.some((e) => e.kind === 'damage')) problems.push(`helpers.json: ${helper.id} has firstHitCrit but never hits`);
  }
  if (file.maxStars > 5) problems.push('helpers.json: maxStars above 5');
  return problems;
}

export function indexHelpers(file: HelpersFile): HelperContent {
  return { maxActive: file.maxActive, maxStars: file.maxStars, starBonusPct: file.starBonusPct, order: file.helpers.map((h) => h.id), byId: Object.fromEntries(file.helpers.map((h) => [h.id, h])) };
}

export type HelperCost = Partial<Record<DustId, number>>;

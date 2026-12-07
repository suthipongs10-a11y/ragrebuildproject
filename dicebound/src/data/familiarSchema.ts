import { z } from 'zod';
import { dustIdSchema } from './itemSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');
const cost = z.partialRecord(dustIdSchema, z.number().int().positive());

/**
 * A familiar's numbers at each star (index 0 = 1 star). Percentages:
 * ember: `firePct` more damage on each hit of the host, plus `poisonStacks` poison on the target hit;
 * dew: after each host attack the lowest-HP ally heals `healPct` of its own max HP;
 * hawk: the host's first attack of each fight is a crit, and every host crit deals `critDmgPct` more.
 */
const emberStar = z.object({ poisonStacks: z.number().int().min(0).max(8), firePct: z.number().min(0).max(200) }).strict();
const dewStar = z.object({ healPct: z.number().min(0).max(100) }).strict();
const hawkStar = z.object({ critDmgPct: z.number().min(0).max(300) }).strict();

/**
 * A familiar (helpers.json `familiars`): crafted at the altar like a helper, but it perches on one hero instead of
 * fighting on its own, and changes that hero's attacks. It takes no team slot and no helper place.
 */
export const familiarSchema = z.discriminatedUnion('kind', [
  z.object({ id, kind: z.literal('ember'), cost, stars: z.array(emberStar).min(1) }).strict(),
  z.object({ id, kind: z.literal('dew'), cost, stars: z.array(dewStar).min(1) }).strict(),
  z.object({ id, kind: z.literal('hawk'), cost, stars: z.array(hawkStar).min(1) }).strict(),
]);
export type FamiliarDef = z.infer<typeof familiarSchema>;
export type FamiliarKind = FamiliarDef['kind'];
export type EmberStar = z.infer<typeof emberStar>;
export type DewStar = z.infer<typeof dewStar>;
export type HawkStar = z.infer<typeof hawkStar>;

export interface FamiliarContent {
  /** File order: the altar's card order. */
  order: string[];
  byId: Record<string, FamiliarDef>;
}

/** Unique ids (also against the helpers), a real cost, and one row of numbers per star. */
export function validateFamiliars(list: FamiliarDef[], maxStars: number, helperIds: string[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>(helperIds);
  for (const familiar of list) {
    if (seen.has(familiar.id)) problems.push(`helpers.json: familiar id "${familiar.id}" is already used`);
    seen.add(familiar.id);
    if (Object.keys(familiar.cost).length === 0) problems.push(`helpers.json: familiar ${familiar.id} needs a cost`);
    if (familiar.stars.length !== maxStars) problems.push(`helpers.json: familiar ${familiar.id} needs ${maxStars} star rows`);
  }
  return problems;
}

export function indexFamiliars(list: FamiliarDef[]): FamiliarContent {
  return { order: list.map((f) => f.id), byId: Object.fromEntries(list.map((f) => [f.id, f])) };
}

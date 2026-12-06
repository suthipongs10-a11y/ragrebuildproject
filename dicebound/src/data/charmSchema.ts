import { z } from 'zod';
import { instantSchema, modsSchema, RARITIES, raritySchema, type Mods, type Rules } from './gameSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * Where the sim asks charms to act. `move`: the pawn moved (value = the die value it counted, null for a warp);
 * `combo`: a roll combo fired; `land`: the landed tile applied; `gateWon`: a gate fight was won; `lapStart`: a new lap began.
 */
export const CHARM_HOOKS = ['move', 'combo', 'land', 'gateWon', 'lapStart'] as const;
export type CharmHook = (typeof CHARM_HOOKS)[number];

/**
 * Rules a charm can bend, each read at one place in the sim:
 * pair_as_triple: a pair counts as a triple (perLap limits it) · nudge_carry: unused nudges carry into the next lap ·
 * revisit_boost: a tile already landed on this lap gives `value` times as much · risk_ward: risk tiles hurt `value`% less ·
 * cross_gate: chain lightning jumps over the gate · roll_shift: natural rolls are raised by `value` (never past the top face) ·
 * no_rerolls: rerolls cannot be used at all.
 */
export const CHARM_RULES = ['pair_as_triple', 'nudge_carry', 'revisit_boost', 'risk_ward', 'cross_gate', 'roll_shift', 'no_rerolls'] as const;
export type CharmRule = (typeof CHARM_RULES)[number];

const TILE_TYPES = ['gate', 'recruit', 'buff', 'economy', 'heal', 'risk'] as const;
const COMBOS = ['pair', 'straight', 'triple'] as const;

/** A trigger fires only when every condition given here holds. */
const filterSchema = z
  .object({
    /** The die value moved with is one of these. */
    values: z.array(z.number().int()).min(1),
    parity: z.enum(['even', 'odd']),
    combos: z.array(z.enum(COMBOS)).min(1),
    tileTypes: z.array(z.enum(TILE_TYPES)).min(1),
    /** Landing on a tile already landed on this lap (true) or not (false). */
    revisit: z.boolean(),
  })
  .partial()
  .strict();
export type CharmFilter = z.infer<typeof filterSchema>;

/**
 * What a trigger gives. instant: one of the shared instants · xp_weakest: XP to the living unit with the least XP ·
 * team_charge: skill charge to every living unit now · item: an item rolled on the `stars` drop row, lifted `steps` ·
 * skill_level: levels to a random class on the team · nudge: extra nudges this lap.
 */
export const charmGiftSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('instant'), instant: instantSchema }),
  z.object({ kind: z.literal('xp_weakest'), value: z.number().int().positive() }),
  z.object({ kind: z.literal('team_charge'), value: z.number().int().positive() }),
  z.object({ kind: z.literal('item'), stars: z.number().int().positive(), steps: z.number().int().nonnegative() }),
  z.object({ kind: z.literal('skill_level'), value: z.number().int().positive() }),
  z.object({ kind: z.literal('nudge'), value: z.number().int().positive() }),
]);
export type CharmGift = z.infer<typeof charmGiftSchema>;

/**
 * The generic effect kinds. mods: passive numbers, summed with relics and leaders · trigger: at a hook, when the
 * filter holds (on every `every`-th match, at most `perLap` times a lap), give the gifts · rule: bend one rule.
 */
export const charmEffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('mods'), mods: modsSchema }),
  z.object({
    kind: z.literal('trigger'),
    on: z.enum(CHARM_HOOKS),
    when: filterSchema.optional(),
    every: z.number().int().min(2).optional(),
    perLap: z.number().int().positive().optional(),
    gives: z.array(charmGiftSchema).min(1),
  }),
  z.object({ kind: z.literal('rule'), rule: z.enum(CHARM_RULES), value: z.number().positive().optional(), perLap: z.number().int().positive().optional() }),
]);
export type CharmEffect = z.infer<typeof charmEffectSchema>;

export const charmSchema = z.object({
  id,
  /** Asset id of the charm picture (assets/manifest.json). */
  icon: id,
  rarity: raritySchema,
  /** May be held more than once (only charms made of mods: their numbers simply add up). */
  stackable: z.boolean().default(false),
  /** A high-risk charm with a real downside; the UI marks it. */
  cursed: z.boolean().default(false),
  /** How much a smart bot wants it (higher = better); below zero it would rather take the skip gold. */
  botValue: z.number(),
  effects: z.array(charmEffectSchema).min(1),
});
export type CharmDef = z.infer<typeof charmSchema>;

const weightsSchema = z.record(raritySchema, z.number().nonnegative());

/** When charms are offered and how. */
export const charmOfferSchema = z.object({
  /** Most charms held at once; no offer is made at the cap. */
  max: z.number().int().positive(),
  /** Charms shown per offer. */
  offerCount: z.number().int().positive(),
  offerAtStart: z.boolean(),
  /** An offer follows a won gate on these laps (the lap whose gate was won). */
  afterGateLaps: z.array(z.number().int().positive()),
  /** Gold for passing on an offer. */
  skipGold: z.number().int().nonnegative(),
  /** Rarity weights of an offer; the last row whose fromLap is not past the current lap applies. */
  rarityWeights: z.array(z.object({ fromLap: z.number().int().positive(), weights: weightsSchema })).min(1),
});
export type CharmOfferDef = z.infer<typeof charmOfferSchema>;

export const charmsFileSchema = z.object({ offer: charmOfferSchema, charms: z.array(charmSchema).min(1) });
export type CharmsFile = z.infer<typeof charmsFileSchema>;

/** Cross-checks the charm file against the rules: problems as text, none = fine. */
export function validateCharms(file: CharmsFile, rules: Rules, lapCount: number): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const charm of file.charms) {
    if (seen.has(charm.id)) problems.push(`charms.json: duplicate id "${charm.id}"`);
    seen.add(charm.id);
    if (charm.stackable && charm.effects.some((effect) => effect.kind !== 'mods')) problems.push(`charms.json: ${charm.id} is stackable but has more than mods`);
    for (const effect of charm.effects) {
      if (effect.kind === 'trigger' && effect.when?.values?.some((v) => v < rules.die.min || v > rules.die.max)) problems.push(`charms.json: ${charm.id} filters on a value the die does not have`);
      if (effect.kind === 'rule' && RULES_WITH_VALUE.includes(effect.rule) && effect.value === undefined) problems.push(`charms.json: ${charm.id} rule ${effect.rule} needs a value`);
    }
  }
  const { offer } = file;
  if (offer.rarityWeights[0]?.fromLap !== 1) problems.push('charms.json: offer.rarityWeights must start at lap 1');
  for (const lap of offer.afterGateLaps) if (lap >= lapCount) problems.push(`charms.json: no lap follows the gate of lap ${lap}`);
  for (const rarity of RARITIES) if (!file.charms.some((c) => c.rarity === rarity)) problems.push(`charms.json: no ${rarity} charm`);
  if (file.charms.length < offer.offerCount) problems.push('charms.json: fewer charms than an offer shows');
  return problems;
}

/** Rules whose effect is a number. */
export const RULES_WITH_VALUE: readonly CharmRule[] = ['revisit_boost', 'risk_ward', 'roll_shift'];

/** The mods of a charm (all its `mods` effects added up). */
export function charmMods(charm: CharmDef): Mods {
  const out: Record<string, number> = {};
  for (const effect of charm.effects) {
    if (effect.kind !== 'mods') continue;
    for (const [key, value] of Object.entries(effect.mods)) out[key] = (out[key] ?? 0) + (value ?? 0);
  }
  return out as Mods;
}

const GIFT_PARAM: Record<Exclude<CharmGift['kind'], 'instant'>, string> = { xp_weakest: 'xp', team_charge: 'charge', item: 'stars', skill_level: 'levels', nudge: 'nudges' };

/**
 * The numbers a charm's description shows, by placeholder name (locale `charm.<id>.desc`): a mod by its key,
 * a trigger's `every` / `perLap`, a gift by its kind (an instant by the instant's kind, e.g. `gold`), a rule by its
 * name. Values are absolute: the text says whether it is a gain or a cost.
 */
export function charmParams(charm: CharmDef): Record<string, number> {
  const out: Record<string, number> = {};
  for (const effect of charm.effects) {
    if (effect.kind === 'mods') for (const [key, value] of Object.entries(effect.mods)) out[key] = Math.abs(value ?? 0);
    if (effect.kind === 'rule') {
      if (effect.value !== undefined) out[effect.rule] = effect.value;
      if (effect.perLap !== undefined) out['perLap'] = effect.perLap;
    }
    if (effect.kind !== 'trigger') continue;
    if (effect.every !== undefined) out['every'] = effect.every;
    if (effect.perLap !== undefined) out['perLap'] = effect.perLap;
    for (const gift of effect.gives) {
      if (gift.kind === 'instant') out[gift.instant.kind] = Math.abs(gift.instant.value);
      else out[GIFT_PARAM[gift.kind]] = gift.kind === 'item' ? gift.stars : gift.value;
    }
  }
  return out;
}

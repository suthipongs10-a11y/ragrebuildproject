import { z } from 'zod';
import { raritySchema } from './gameSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/** Where a piece of equipment is worn: every unit has one of each. */
export const ITEM_SLOTS = ['weapon', 'armor', 'accessory'] as const;
export const itemSlotSchema = z.enum(ITEM_SLOTS);
export type ItemSlot = z.infer<typeof itemSlotSchema>;

/**
 * What equipment can raise, every one a percentage: atk / hp raise the tier's attack / max HP,
 * def = share of each hit (after armor) shrugged off, speed = chance of a second plain action each round,
 * magic = skill power (and plain heals), crit = chance of a critical hit.
 */
export const ITEM_STATS = ['atk', 'def', 'hp', 'speed', 'magic', 'crit'] as const;
export const itemStatSchema = z.enum(ITEM_STATS);
export type ItemStat = z.infer<typeof itemStatSchema>;

/** The three forge dusts: smelting an item gives the dust of its slot, upgrading spends it. */
export const DUST_IDS = ['iron', 'hide', 'gem'] as const;
export const dustIdSchema = z.enum(DUST_IDS);
export type DustId = z.infer<typeof dustIdSchema>;

/** Special powers of legendary and mythic items, each one an existing battle mechanic. */
export const AFFIX_KINDS = ['lifesteal', 'battle_shield', 'poison_on_hit', 'charge_on_act', 'thorns', 'skill_level'] as const;

/** An item type: the slot, the stat it is built around, and (weapons) which classes can hold it; empty = anyone. */
export const itemBaseSchema = z.object({ id, icon: id, slot: itemSlotSchema, main: itemStatSchema, classes: z.array(id) });

/**
 * lifesteal: heals the wearer for value% of the damage it deals · battle_shield: shields the wearer for
 * value% of max HP as each battle starts · poison_on_hit: value poison stacks on every foe it hits ·
 * charge_on_act: value extra skill charge per plain action · thorns: value damage back to every attacker ·
 * skill_level: +value levels to the wearer's skill (may pass the class cap).
 */
export const affixSchema = z.object({ id, kind: z.enum(AFFIX_KINDS), value: z.object({ legendary: z.number().positive(), mythic: z.number().positive() }) });

const chance = z.number().min(0).max(1);
const byRarity = <T extends z.ZodType>(value: T) => z.record(raritySchema, value);

/** Where items come from, and how rare. */
const dropsSchema = z.object({
  /** Chance (percent, summing to 100) of each rarity, by star level of the source. */
  weightsByStars: z.array(byRarity(z.number().nonnegative())).min(1),
  /** Landing on one of these tiles drops an item with this chance, by the tile's stars. */
  tiles: z.record(id, z.array(chance)),
  /** The item family each tile drops (tile and combo drops only; waves, gates and the bazaar drop any slot). */
  tileSlots: z.record(id, itemSlotSchema),
  /** A landing where the normal drop missed still finds a common item of the tile's slot with this chance (a band of the drop omen just above the tile's chance). */
  plainFindChance: chance,
  /** A pair adds this much to the landing's drop chance (on any tile). A triple always drops (see rules.rollCombos.tripleOmenSteps). */
  pairBonus: chance,
  /** Winning a normal wave: chance of a drop, rolled on this star row. */
  wave: z.object({ chance, stars: z.number().int().positive() }),
  /** Winning a gate fight always drops, rolled on this star row and lifted `steps` levels. */
  gate: z.object({ elite: z.object({ stars: z.number().int().positive(), steps: z.number().int().nonnegative() }), boss: z.object({ stars: z.number().int().positive(), steps: z.number().int().nonnegative() }) }),
  /** The bazaar adds this many items to its offers, by its stars (rarity rolled on the same star row). */
  bazaarCountByStars: z.array(z.number().int().nonnegative()),
  bazaarPrice: byRarity(z.number().int().positive()),
});

/** Smelting and upgrading: which dust each slot makes, what a smelt yields, and what a rarity step costs. */
const forgeSchema = z.object({
  dustBySlot: z.record(itemSlotSchema, dustIdSchema),
  /** Dust an item of each rarity gives when smelted. */
  smeltYield: byRarity(z.number().int().positive()),
  /** Dust (of the item's own slot) to raise an item one rarity, by its CURRENT rarity; the top rarity has no entry. */
  upgradeCost: z.partialRecord(raritySchema, z.number().int().positive()),
});

export const itemsSchema = z.object({
  /** Items kept unworn; past this the least valuable one is sold on the spot. */
  inventoryMax: z.number().int().positive(),
  /** Stat gained per budget point, and the cap a unit's total from gear may reach. */
  stats: z.record(itemStatSchema, z.object({ perPoint: z.number().positive(), max: z.number().positive().optional() })),
  /** Stat budget (points) of an item of each rarity on lap 1. */
  budget: byRarity(z.number().positive()),
  /** Budget gained per lap after the first, percent. */
  budgetPerLapPct: z.number().nonnegative(),
  /** The budget is rolled within ± this percent. */
  budgetSpreadPct: z.number().min(0).max(100),
  /** Share of the budget the main stat gets when the item has extra stats. */
  mainShare: z.number().positive().max(1),
  /** Extra random stats an item of each rarity carries. */
  extraStats: byRarity(z.number().int().nonnegative()),
  /** Rarities that carry one special affix. */
  affixRarities: z.array(raritySchema),
  /** What an affix is worth, in budget points, when items are compared or ranked. */
  affixWorth: byRarity(z.number().nonnegative()),
  sellGold: byRarity(z.number().int().nonnegative()),
  /** A critical hit multiplies the damage by this. */
  critMultiplier: z.number().min(1),
  /** How much each role cares for each stat (missing = 1): picks who gets an item that is equipped automatically. */
  roleWeights: z.record(z.enum(['melee', 'backline', 'aoe', 'healer']), z.partialRecord(itemStatSchema, z.number().nonnegative())),
  bases: z.array(itemBaseSchema).min(1),
  affixes: z.array(affixSchema),
  drops: dropsSchema,
  forge: forgeSchema,
});

export type ItemBaseDef = z.infer<typeof itemBaseSchema>;
export type AffixDef = z.infer<typeof affixSchema>;
export type ItemsDef = z.infer<typeof itemsSchema>;

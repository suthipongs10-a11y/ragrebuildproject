import type { Content } from '../data/content';
import { RARITIES, type Rarity } from '../data/gameSchema';
import { ITEM_STATS, type ItemBaseDef, type ItemSlot, type ItemStat } from '../data/itemSchema';
import type { Rng } from './rng';
import type { ItemInstance, RunState, UnitState } from './types';

const PERCENT = 100;

/** Random pick without replacement. */
function drawSome<T>(rng: Rng, pool: readonly T[], count: number): T[] {
  const rest = [...pool];
  const out: T[] = [];
  while (out.length < count && rest.length > 0) out.push(...rest.splice(rng.int(0, rest.length - 1), 1));
  return out;
}

export function itemBase(content: Content, item: ItemInstance): ItemBaseDef {
  const base = content.itemBases[item.baseId];
  if (!base) throw new Error(`unknown item "${item.baseId}"`);
  return base;
}

/** `rarity` lifted `steps` levels, never past the top. */
export function liftRarity(rarity: Rarity, steps: number): Rarity {
  return RARITIES[Math.min(RARITIES.length - 1, RARITIES.indexOf(rarity) + steps)] ?? rarity;
}

/** Rarity a roll in [0, 1) stands for on the drop table of a source with `stars` (`table`: a run level's own weights). */
export function rarityForRoll(content: Content, stars: number, roll: number, table = content.items.drops.weightsByStars): Rarity {
  const weights = table[stars - 1];
  if (!weights) throw new Error(`no rarity weights for ${stars} stars`);
  const total = RARITIES.reduce((sum, rarity) => sum + weights[rarity], 0);
  const point = roll * total;
  let edge = 0;
  let last: Rarity = RARITIES[0];
  for (const rarity of RARITIES) {
    if (weights[rarity] <= 0) continue;
    edge += weights[rarity];
    last = rarity;
    if (point < edge) return rarity;
  }
  // Float rounding can leave the top edge a hair under the total.
  return last;
}

/**
 * Rolls one item of `rarity`: a random base, a budget from the rarity (growing each lap, give or take the
 * spread), the main stat taking its share and the rest split over random extra stats, plus an affix
 * for the rarities that carry one. Every draw goes through `rng`, so the same state rolls the same item.
 * `slot` limits the base to one item family (a tile's drop); the draw count is the same either way.
 */
export function rollItem(content: Content, state: RunState, rng: Rng, rarity: Rarity, slot: ItemSlot | null = null): ItemInstance {
  const rules = content.items;
  const pool = slot ? rules.bases.filter((candidate) => candidate.slot === slot) : rules.bases;
  const base = pool[rng.int(0, pool.length - 1)];
  if (!base) throw new Error('no item bases');
  const spread = rng.next() * 2 - 1;
  const budget = itemBudget(content, rarity, state.lap, spread);
  const extras = drawSome(rng, ITEM_STATS.filter((stat) => stat !== base.main), rules.extraStats[rarity]);
  const stats = splitBudget(content, base, budget, extras);
  const affix = rollAffix(content, rng, rarity);
  return { id: state.nextItemId++, baseId: base.id, slot: base.slot, rarity, stats, affix };
}

/** The main stat takes its share of `budget` and the rest is split over `extras` (the whole budget if there are none). */
function splitBudget(content: Content, base: ItemBaseDef, budget: number, extras: readonly ItemStat[]): Partial<Record<ItemStat, number>> {
  const mainPoints = extras.length === 0 ? budget : budget * content.items.mainShare;
  const stats: Partial<Record<ItemStat, number>> = { [base.main]: statValue(content, base.main, mainPoints) };
  for (const stat of extras) stats[stat] = statValue(content, stat, (budget - mainPoints) / extras.length);
  return stats;
}

/** A random affix id for rarities that carry one, else null. */
function rollAffix(content: Content, rng: Rng, rarity: Rarity): string | null {
  const affixes = Object.keys(content.affixes);
  return content.items.affixRarities.includes(rarity) && affixes.length > 0 ? (affixes[rng.int(0, affixes.length - 1)] ?? null) : null;
}

/**
 * `item` as the game would have rolled it at the higher `rarity`: same base, the stat kinds it has kept
 * (the higher rarity always has room for them), the extra stats and affix that rarity adds drawn from `rng`,
 * and every value from a fresh budget, but never below what the item already had.
 */
export function raiseItem(content: Content, state: RunState, rng: Rng, item: ItemInstance, rarity: Rarity): ItemInstance {
  const base = itemBase(content, item);
  const room = content.items.extraStats[rarity];
  const kept = ITEM_STATS.filter((stat) => stat !== base.main && item.stats[stat] !== undefined).slice(0, room);
  const budget = itemBudget(content, rarity, state.lap, rng.next() * 2 - 1);
  const added = drawSome(rng, ITEM_STATS.filter((stat) => stat !== base.main && !kept.includes(stat)), room - kept.length);
  const stats = splitBudget(content, base, budget, [...kept, ...added]);
  for (const stat of ITEM_STATS) {
    const old = item.stats[stat];
    const next = stats[stat];
    if (old !== undefined && next !== undefined) stats[stat] = Math.max(old, next);
  }
  const affix = item.affix ?? rollAffix(content, rng, rarity);
  return { ...item, rarity, stats, affix };
}

/** Stat budget (points) of an item of `rarity` found on `lap`; `spread` in [-1, 1] is the roll's share of the +- spread. */
function itemBudget(content: Content, rarity: Rarity, lap: number, spread: number): number {
  const rules = content.items;
  return rules.budget[rarity] * (1 + (rules.budgetPerLapPct * (lap - 1)) / PERCENT) * (1 + spread * (rules.budgetSpreadPct / PERCENT));
}

/** The lowest and highest main-stat value (percent) a base can roll at `rarity` on `lap`, from the same budget rollItem uses. */
export function mainStatRange(content: Content, baseId: string, rarity: Rarity, lap = 1): { min: number; max: number } {
  const base = content.itemBases[baseId];
  if (!base) throw new Error(`unknown item "${baseId}"`);
  const share = content.items.extraStats[rarity] === 0 ? 1 : content.items.mainShare;
  return { min: statValue(content, base.main, itemBudget(content, rarity, lap, -1) * share), max: statValue(content, base.main, itemBudget(content, rarity, lap, 1) * share) };
}

/** Points turned into a whole stat value; an item stat is never below 1. */
function statValue(content: Content, stat: ItemStat, points: number): number {
  return Math.max(1, Math.round(points * content.items.stats[stat].perPoint));
}

/** What an item is worth in budget points (its stats back over their rates, plus its affix): ranks items for selling and comparing. */
export function itemValue(content: Content, item: ItemInstance): number {
  let points = 0;
  for (const stat of ITEM_STATS) points += (item.stats[stat] ?? 0) / content.items.stats[stat].perPoint;
  return points + (item.affix ? content.items.affixWorth[item.rarity] : 0);
}

/** Like itemValue, weighted by how much the unit's role cares for each stat. */
export function itemValueFor(content: Content, unit: UnitState, item: ItemInstance | null): number {
  if (!item) return 0;
  const role = content.units[unit.unitId]?.role;
  const weights = role ? content.items.roleWeights[role] : {};
  let points = 0;
  for (const stat of ITEM_STATS) points += ((item.stats[stat] ?? 0) / content.items.stats[stat].perPoint) * (weights[stat] ?? 1);
  return points + (item.affix ? content.items.affixWorth[item.rarity] : 0);
}

/** Weapons may be limited to some classes; armor and accessories fit anyone. */
export function canUse(content: Content, unit: UnitState, item: ItemInstance): boolean {
  const classes = itemBase(content, item).classes;
  return classes.length === 0 || classes.includes(unit.unitId);
}

/** The lowest-valued item: the one an overflowing inventory sells (ties: lower rarity, then the oldest). */
export function leastValuable(content: Content, items: readonly ItemInstance[]): ItemInstance | undefined {
  return [...items].sort((a, b) => itemValue(content, a) - itemValue(content, b) || RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity) || a.id - b.id)[0];
}

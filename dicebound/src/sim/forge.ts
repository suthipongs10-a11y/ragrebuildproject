import type { Content } from '../data/content';
import { DUST_IDS, ITEM_SLOTS, type DustId } from '../data/itemSchema';
import { RARITIES, type Rarity } from '../data/gameSchema';
import { findItem, wear } from './inventory';
import { raiseItem } from './items';
import type { Rng } from './rng';
import type { DustGainSource } from './events';
import type { GameEvent, ItemInstance, RunState } from './types';

/** Dust in hand; a run saved before the forge existed has no `dust` field and counts as empty. */
export function dustOf(state: { dust?: Partial<Record<DustId, number>> }): Record<DustId, number> {
  return { iron: state.dust?.iron ?? 0, hide: state.dust?.hide ?? 0, gem: state.dust?.gem ?? 0 };
}

/** The forge's run flags; a run saved before they existed has none set. */
export const forgeFlagsOf = (state: { forgeFlags?: { smeltedLegendary?: boolean } }): { smeltedLegendary: boolean } => ({ smeltedLegendary: state.forgeFlags?.smeltedLegendary === true });

/** Smelting one of these rarities wakes the dragons for the rest of the run. */
const AWAKENING_RARITIES: readonly Rarity[] = ['legendary', 'mythic'];

export const dustKind = (content: Content, item: ItemInstance): DustId => content.items.forge.dustBySlot[item.slot];

/** Dust a smelt of `item` gives. */
export const smeltYield = (content: Content, item: ItemInstance): number => content.items.forge.smeltYield[item.rarity];

/** The rarity an upgrade would give, or null for the top one. */
export function nextRarity(rarity: Rarity): Rarity | null {
  return RARITIES[RARITIES.indexOf(rarity) + 1] ?? null;
}

/** Dust an upgrade of `item` costs, or null when it is already the top rarity. */
export const upgradeCost = (content: Content, item: ItemInstance): number | null => content.items.forge.upgradeCost[item.rarity] ?? null;

/** A worn item and who wears it. */
function findWorn(state: RunState, itemId: number): { item: ItemInstance; uid: number } | null {
  for (const unit of state.team) {
    for (const slot of ITEM_SLOTS) {
      const item = unit.equipment[slot];
      if (item?.id === itemId) return { item, uid: unit.uid };
    }
  }
  return null;
}

/** Smelting follows selling: only an item in the bag (a worn one must be taken off first). */
export const canSmelt = (state: RunState, itemId: number): boolean => findItem(state, itemId) !== undefined;

/** Upgrading works on a bag or worn item that is not top rarity, when the dust is there. */
export function canUpgrade(content: Content, state: RunState, itemId: number): boolean {
  const item = findItem(state, itemId) ?? findWorn(state, itemId)?.item;
  if (!item) return false;
  const cost = upgradeCost(content, item);
  return cost !== null && dustOf(state)[dustKind(content, item)] >= cost;
}

export function addDust(state: RunState, kind: DustId, delta: number): void {
  state.dust = { ...dustOf(state), [kind]: dustOf(state)[kind] + delta };
}

/** The dust kind with the most in hand (ties go to the first in DUST_IDS order). */
export function largestPile(state: RunState): DustId {
  const dust = dustOf(state);
  return DUST_IDS.reduce((best, kind) => (dust[kind] > dust[best] ? kind : best), DUST_IDS[0]);
}

/** Dust found outside the forge (a shattered tile, a slag vent, a kill). */
export function gainDust(state: RunState, kind: DustId, amount: number, source: DustGainSource, events: GameEvent[]): void {
  if (amount <= 0) return;
  addDust(state, kind, amount);
  events.push({ type: 'DustGained', dust: kind, amount, source });
}

/** A thief takes up to `amount` from the largest pile. */
export function stealDust(state: RunState, uid: number, amount: number, events: GameEvent[]): void {
  const kind = largestPile(state);
  const taken = Math.min(amount, dustOf(state)[kind]);
  if (taken <= 0) return;
  addDust(state, kind, -taken);
  events.push({ type: 'DustStolen', uid, dust: kind, amount: taken });
}

export function smeltItem(content: Content, state: RunState, itemId: number, events: GameEvent[]): void {
  const item = findItem(state, itemId);
  if (!item) throw new Error('no such item to smelt');
  state.inventory = state.inventory.filter((other) => other.id !== itemId);
  const dust = dustKind(content, item);
  const amount = smeltYield(content, item);
  addDust(state, dust, amount);
  // Only written once it is true, so runs that never smelt a top item keep the exact shape they always had.
  if (AWAKENING_RARITIES.includes(item.rarity)) state.forgeFlags = { ...state.forgeFlags, smeltedLegendary: true };
  events.push({ type: 'ItemSmelted', item, dust, amount });
}

export function upgradeItem(content: Content, state: RunState, rng: Rng, itemId: number, events: GameEvent[]): void {
  const bagIndex = state.inventory.findIndex((other) => other.id === itemId);
  const worn = findWorn(state, itemId);
  const before = state.inventory[bagIndex] ?? worn?.item;
  const rarity = before ? nextRarity(before.rarity) : null;
  const cost = before ? upgradeCost(content, before) : null;
  if (!before || !rarity || cost === null || !canUpgrade(content, state, itemId)) throw new Error('that item cannot be upgraded');
  const dust = dustKind(content, before);
  addDust(state, dust, -cost);
  const after = raiseItem(content, state, rng, before, rarity);
  if (worn) {
    const unit = state.team.find((u) => u.uid === worn.uid);
    if (unit) wear(content, state, unit, after, after.slot);
  } else state.inventory[bagIndex] = after;
  events.push({ type: 'ItemUpgraded', before, after, uid: worn?.uid ?? null, dust, spent: cost });
}

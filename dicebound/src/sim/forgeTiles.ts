import type { Content } from '../data/content';
import { RARITIES } from '../data/gameSchema';
import { DUST_IDS, ITEM_SLOTS, type ItemSlot } from '../data/itemSchema';
import { addDust, dustOf, gainDust, nextRarity } from './forge';
import { boardBurn } from './frostcrust';
import { wear } from './inventory';
import { raiseItem } from './items';
import { mod } from './mods';
import type { Rng } from './rng';
import { formation } from './team';
import type { GameEvent, ItemInstance, RunState, UnitState } from './types';

const PERCENT = 100;

/** The worn item an anvil raises: the lowest rarity that can still go up (team order, then slot order, breaks ties). */
function anvilTarget(state: RunState): { unit: UnitState; slot: ItemSlot; item: ItemInstance } | null {
  let best: { unit: UnitState; slot: ItemSlot; item: ItemInstance } | null = null;
  for (const unit of state.team) {
    for (const slot of ITEM_SLOTS) {
      const item = unit.equipment[slot];
      if (!item || nextRarity(item.rarity) === null) continue;
      if (!best || RARITIES.indexOf(item.rarity) < RARITIES.indexOf(best.item.rarity)) best = { unit, slot, item };
    }
  }
  return best;
}

/**
 * Anvil: when one dust pile holds at least `cost`, the largest such pile pays it and the lowest-rarity worn item
 * goes up one rarity (the forge's own raise). Nothing happens without the dust or an item to raise.
 */
export function strikeAnvil(content: Content, state: RunState, rng: Rng, cost: number, events: GameEvent[]): void {
  const dust = dustOf(state);
  const pile = [...DUST_IDS].sort((a, b) => dust[b] - dust[a]).find((kind) => dust[kind] >= cost);
  const target = anvilTarget(state);
  const rarity = target ? nextRarity(target.item.rarity) : null;
  if (!pile || !target || !rarity) return;
  addDust(state, pile, -cost);
  const after = raiseItem(content, state, rng, target.item, rarity);
  wear(content, state, target.unit, after, target.slot);
  events.push({ type: 'ItemUpgraded', before: target.item, after, uid: target.unit.uid, dust: pile, spent: cost });
}

/**
 * Slag vent (risk): at `winChance` (plus luck) it coughs up `amount` dust of one random kind, else every living
 * unit burns `burnPct`% of its max HP (never lethal; the lap's board-burn cap applies).
 */
export function ventSlag(content: Content, state: RunState, rng: Rng, winChance: number, amount: number, burnPct: number, events: GameEvent[]): void {
  const won = rng.next() < winChance + mod(content, state, 'luckPct') / PERCENT;
  events.push({ type: 'SlagVentResolved', won });
  if (won) {
    const kind = DUST_IDS[rng.int(0, DUST_IDS.length - 1)] ?? DUST_IDS[0];
    gainDust(state, kind, Math.round(amount), 'slag_vent', events);
    return;
  }
  boardBurn(content, state, formation(content, state), burnPct, 'slag_vent', events);
}

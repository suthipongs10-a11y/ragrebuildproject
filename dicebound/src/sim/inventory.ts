import type { Content } from '../data/content';
import type { ItemSlot } from '../data/itemSchema';
import { ITEM_SLOTS } from '../data/itemSchema';
import { changeGold } from './instant';
import { canUse, itemValueFor, leastValuable } from './items';
import { mod } from './mods';
import { keepUnitHp, unitDef } from './stats';
import type { DropSource, GameEvent, ItemInstance, RunState, UnitState } from './types';

/** Puts `item` in `slot` of `unit`, keeping its HP sane, and returns what was there. */
export function wear(content: Content, state: RunState, unit: UnitState, item: ItemInstance | null, slot: ItemSlot): ItemInstance | null {
  const old = unit.equipment[slot];
  keepUnitHp(content, state, unit, () => {
    unit.equipment[slot] = item;
  });
  return old;
}

const PERCENT = 100;

/** Bag places: items.json inventoryMax plus charm / relic slots. */
export function inventoryMax(content: Content, state: RunState): number {
  return Math.max(0, content.items.inventoryMax + mod(content, state, 'inventorySlots'));
}

/** Gold an item sells for (items.json sellGold, raised by sellPct). */
export function sellValue(content: Content, state: RunState, item: ItemInstance): number {
  return Math.round(content.items.sellGold[item.rarity] * (1 + mod(content, state, 'sellPct') / PERCENT));
}

/** Adds an item to the inventory; past the cap the least valuable one is sold on the spot. */
function stash(content: Content, state: RunState, item: ItemInstance, events: GameEvent[]): void {
  state.inventory.push(item);
  if (state.inventory.length <= inventoryMax(content, state)) return;
  const cheapest = leastValuable(content, state.inventory);
  if (cheapest) sell(content, state, cheapest, true, events);
}

function sell(content: Content, state: RunState, item: ItemInstance, auto: boolean, events: GameEvent[]): void {
  state.inventory = state.inventory.filter((other) => other.id !== item.id);
  const gold = sellValue(content, state, item);
  events.push({ type: 'ItemSold', item, gold, auto });
  changeGold(content, state, gold, 'sell', events, false);
}

/**
 * Who would wear a new item without a menu: a living unit that can use it and has that slot empty,
 * the one whose role values it most (then the higher tier, the front row, the older unit). Null if none.
 */
export function autoEquipTarget(content: Content, state: RunState, item: ItemInstance): UnitState | null {
  const open = state.team.filter((unit) => unit.hp > 0 && unit.equipment[item.slot] === null && canUse(content, unit, item));
  const ranked = open.sort(
    (a, b) => itemValueFor(content, b, item) - itemValueFor(content, a, item) || b.tier - a.tier || unitDef(content, a).row - unitDef(content, b).row || a.uid - b.uid,
  );
  return ranked[0] ?? null;
}

/** A found (or bought) item: announced, then worn by whoever has the slot free, else kept. */
export function gainItem(content: Content, state: RunState, item: ItemInstance, source: DropSource, events: GameEvent[], tileIndex?: number): void {
  events.push(tileIndex === undefined ? { type: 'ItemDropped', item, source } : { type: 'ItemDropped', item, source, tileIndex });
  const wearer = autoEquipTarget(content, state, item);
  if (wearer) {
    wear(content, state, wearer, item, item.slot);
    events.push({ type: 'ItemEquipped', uid: wearer.uid, slot: item.slot, item, replaced: null, auto: true });
    return;
  }
  stash(content, state, item, events);
}

export const findItem = (state: RunState, itemId: number): ItemInstance | undefined => state.inventory.find((item) => item.id === itemId);
export const findUnit = (state: RunState, uid: number): UnitState | undefined => state.team.find((unit) => unit.uid === uid);

/** Whether `equipItem` is allowed: the item is in the inventory and the unit can use it. */
export function canEquip(content: Content, state: RunState, itemId: number, uid: number): boolean {
  const item = findItem(state, itemId);
  const unit = findUnit(state, uid);
  return item !== undefined && unit !== undefined && canUse(content, unit, item);
}

/** Takes an item from the inventory onto a unit; whatever it wore in that slot goes back to the inventory in its place. */
export function equipItem(content: Content, state: RunState, itemId: number, uid: number, events: GameEvent[]): void {
  const item = findItem(state, itemId);
  const unit = findUnit(state, uid);
  if (!item || !unit || !canUse(content, unit, item)) throw new Error('that item cannot be equipped there');
  const index = state.inventory.indexOf(item);
  const replaced = wear(content, state, unit, item, item.slot);
  // The swapped-out item takes the new one's place, so equipping never overflows the inventory.
  if (replaced) state.inventory.splice(index, 1, replaced);
  else state.inventory.splice(index, 1);
  events.push({ type: 'ItemEquipped', uid, slot: item.slot, item, replaced, auto: false });
}

/** Unequipping needs a free inventory place. */
export function canUnequip(content: Content, state: RunState, uid: number, slot: ItemSlot): boolean {
  return findUnit(state, uid)?.equipment[slot] != null && state.inventory.length < inventoryMax(content, state);
}

export function unequipItem(content: Content, state: RunState, uid: number, slot: ItemSlot, events: GameEvent[]): void {
  const unit = findUnit(state, uid);
  const item = unit?.equipment[slot];
  if (!unit || !item || !canUnequip(content, state, uid, slot)) throw new Error('nothing to unequip there');
  wear(content, state, unit, null, slot);
  state.inventory.push(item);
  events.push({ type: 'ItemUnequipped', uid, slot, item });
}

export function sellItem(content: Content, state: RunState, itemId: number, events: GameEvent[]): void {
  const item = findItem(state, itemId);
  if (!item) throw new Error('no such item to sell');
  sell(content, state, item, false, events);
}

/**
 * A unit leaving the team hands its gear back: every worn item goes to the inventory (overflow is sold as usual).
 * No rule removes a unit today (the fallen stay on the team, gear and all); this is the contract for when one does.
 */
export function releaseGear(content: Content, state: RunState, unit: UnitState, events: GameEvent[]): void {
  for (const slot of ITEM_SLOTS) {
    const item = unit.equipment[slot];
    if (!item) continue;
    unit.equipment[slot] = null;
    events.push({ type: 'ItemUnequipped', uid: unit.uid, slot, item });
    stash(content, state, item, events);
  }
}

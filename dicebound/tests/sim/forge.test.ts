import { describe, expect, it } from 'vitest';
import { RARITIES, type Rarity } from '../../src/data/gameSchema';
import { ITEM_SLOTS, ITEM_STATS, type ItemSlot } from '../../src/data/itemSchema';
import { applyAction, IllegalActionError, legalActions } from '../../src/sim/apply';
import { dustOf, nextRarity } from '../../src/sim/forge';
import { rollItem } from '../../src/sim/items';
import { createRng } from '../../src/sim/rng';
import { maxHp } from '../../src/sim/team';
import type { ItemInstance, RunState, UnitState } from '../../src/sim/types';
import { content, eventsOf, start } from './helpers';

const NO_GEAR = { weapon: null, armor: null, accessory: null };
const unit = (uid: number, unitId: string): UnitState => ({ uid, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { ...NO_GEAR } });
const CHEAPEST_UPGRADES = RARITIES.slice(0, -1);

function camp(items: ItemInstance[] = []): RunState {
  const state = structuredClone(start(5));
  state.team = [unit(1, 'warrior')];
  for (const u of state.team) u.hp = maxHp(content, state, u);
  state.inventory = items;
  return state;
}
const make = (slot: ItemSlot, rarity: Rarity, id = 700): ItemInstance => {
  const rolled = rollItem(content, structuredClone(start(5)), createRng(id), rarity, slot);
  return { ...rolled, id };
};
const withDust = (state: RunState, n: number): RunState => ({ ...state, dust: { iron: n, hide: n, gem: n } });

describe('smelting', () => {
  it('gives the rarity yield as the dust of the slot, and removes the item', () => {
    for (const slot of ITEM_SLOTS) {
      for (const rarity of RARITIES) {
        const item = make(slot, rarity);
        const { state, events } = applyAction(content, camp([item]), { type: 'smeltItem', itemId: item.id });
        const kind = content.items.forge.dustBySlot[slot];
        expect(state.inventory).toEqual([]);
        expect(dustOf(state)[kind]).toBe(content.items.forge.smeltYield[rarity]);
        expect(eventsOf(events, 'ItemSmelted')).toEqual([{ type: 'ItemSmelted', item, dust: kind, amount: content.items.forge.smeltYield[rarity] }]);
      }
    }
    expect(content.items.forge.dustBySlot).toEqual({ weapon: 'iron', armor: 'hide', accessory: 'gem' });
    expect(RARITIES.map((r) => content.items.forge.smeltYield[r])).toEqual([1, 2, 4, 8, 16]);
  });

  it('cannot smelt a worn or missing item, or after the run ended', () => {
    const item = make('weapon', 'rare');
    const state = camp([]);
    (state.team[0] as UnitState).equipment.weapon = item;
    expect(() => applyAction(content, state, { type: 'smeltItem', itemId: item.id })).toThrow(IllegalActionError);
    expect(() => applyAction(content, camp(), { type: 'smeltItem', itemId: 12345 })).toThrow(IllegalActionError);
    const bag = camp([make('armor', 'common')]);
    expect(() => applyAction(content, { ...bag, phase: 'ended' }, { type: 'smeltItem', itemId: 700 })).toThrow(IllegalActionError);
  });
});

describe('upgrading', () => {
  it('costs the slot dust at the current rarity and raises exactly one step', () => {
    for (const slot of ITEM_SLOTS) {
      for (const rarity of CHEAPEST_UPGRADES) {
        const item = make(slot, rarity);
        const cost = content.items.forge.upgradeCost[rarity] ?? 0;
        const kind = content.items.forge.dustBySlot[slot];
        const { state, events } = applyAction(content, withDust(camp([item]), cost + 2), { type: 'upgradeItem', itemId: item.id });
        const after = state.inventory[0] as ItemInstance;
        expect(after.rarity).toBe(nextRarity(rarity));
        expect(after.id).toBe(item.id);
        expect(after.baseId).toBe(item.baseId);
        expect(dustOf(state)[kind]).toBe(2);
        for (const other of ['iron', 'hide', 'gem'] as const) if (other !== kind) expect(dustOf(state)[other]).toBe(cost + 2);
        expect(eventsOf(events, 'ItemUpgraded')).toEqual([{ type: 'ItemUpgraded', before: item, after, uid: null, dust: kind, spent: cost }]);
      }
    }
    expect(CHEAPEST_UPGRADES.map((r) => content.items.forge.upgradeCost[r])).toEqual([3, 6, 12, 24]);
  });

  it('never lowers a stat, keeps stat kinds and affix, and fills what the new rarity adds (many seeds)', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const slot = ITEM_SLOTS[seed % ITEM_SLOTS.length] as (typeof ITEM_SLOTS)[number];
      const rarity = CHEAPEST_UPGRADES[seed % CHEAPEST_UPGRADES.length] as Rarity;
      const state = withDust(structuredClone(start(seed)), 99);
      state.lap = 1 + (seed % 5);
      state.inventory = [{ ...rollItem(content, state, createRng(seed), rarity, slot) }];
      const item = state.inventory[0] as ItemInstance;
      const after = applyAction(content, state, { type: 'upgradeItem', itemId: item.id }).state.inventory[0] as ItemInstance;
      for (const stat of ITEM_STATS) {
        if (item.stats[stat] !== undefined) expect(after.stats[stat] ?? 0).toBeGreaterThanOrEqual(item.stats[stat] as number);
      }
      expect(Object.keys(after.stats).length).toBe(1 + content.items.extraStats[after.rarity]);
      expect(item.affix === null || after.affix === item.affix).toBe(true);
      expect(after.affix !== null).toBe(content.items.affixRarities.includes(after.rarity));
    }
  });

  it('works on a worn item (in place, HP kept sane) and is refused when short of dust or at mythic', () => {
    const item = make('armor', 'rare');
    const state = withDust(camp(), 50);
    (state.team[0] as UnitState).equipment.armor = item;
    const { state: after, events } = applyAction(content, state, { type: 'upgradeItem', itemId: item.id });
    expect((after.team[0] as UnitState).equipment.armor?.rarity).toBe('legendary');
    expect(eventsOf(events, 'ItemUpgraded')[0]?.uid).toBe(1);
    expect(after.inventory).toEqual([]);
    expect((after.team[0] as UnitState).hp).toBeLessThanOrEqual(maxHp(content, after, after.team[0] as UnitState));

    const poor = withDust(camp([make('weapon', 'rare')]), 0);
    expect(() => applyAction(content, poor, { type: 'upgradeItem', itemId: 700 })).toThrow(IllegalActionError);
    const wrongKind = camp([make('weapon', 'common')]);
    wrongKind.dust = { iron: 0, hide: 99, gem: 99 };
    expect(() => applyAction(content, wrongKind, { type: 'upgradeItem', itemId: 700 })).toThrow(IllegalActionError);
    const mythic = withDust(camp([make('weapon', 'mythic')]), 999);
    expect(() => applyAction(content, mythic, { type: 'upgradeItem', itemId: 700 })).toThrow(IllegalActionError);
    expect(legalActions(content, mythic).some((a) => a.type === 'upgradeItem')).toBe(false);
  });

  it('is listed as legal only when affordable, and in the same phases as selling', () => {
    const item = make('weapon', 'common');
    const rich = withDust(camp([item]), 3);
    expect(legalActions(content, rich).some((a) => a.type === 'upgradeItem')).toBe(true);
    expect(legalActions(content, camp([item])).some((a) => a.type === 'upgradeItem')).toBe(false);
    for (const phase of ['roll', 'decide', 'shop', 'reward'] as const) {
      const types = legalActions(content, { ...rich, phase }).map((a) => a.type);
      expect(types).toContain('sellItem');
      expect(types).toContain('smeltItem');
      expect(types).toContain('upgradeItem');
    }
  });

  it('is deterministic: same state and action give the same item and rng', () => {
    const run = (): RunState => applyAction(content, withDust(camp([make('accessory', 'advanced')]), 20), { type: 'upgradeItem', itemId: 700 }).state;
    expect(run()).toEqual(run());
  });
});

describe('old saves', () => {
  it('a state without dust reads as zeros, can smelt and then upgrade', () => {
    const state = camp([make('weapon', 'rare'), make('weapon', 'common', 701)]);
    delete (state as Partial<RunState>).dust;
    expect(dustOf(state)).toEqual({ iron: 0, hide: 0, gem: 0 });
    expect(legalActions(content, state).some((a) => a.type === 'upgradeItem')).toBe(false);
    const smelted = applyAction(content, state, { type: 'smeltItem', itemId: 700 }).state;
    expect(dustOf(smelted).iron).toBe(4);
    const upgraded = applyAction(content, smelted, { type: 'upgradeItem', itemId: 701 }).state;
    expect(upgraded.inventory[0]?.rarity).toBe('advanced');
    expect(dustOf(upgraded).iron).toBe(1);
  });
});

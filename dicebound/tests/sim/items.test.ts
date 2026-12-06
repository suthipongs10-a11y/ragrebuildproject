import { describe, expect, it } from 'vitest';
import { RARITIES, type Rarity } from '../../src/data/gameSchema';
import { applyAction, IllegalActionError } from '../../src/sim/apply';
import { gainItem, releaseGear } from '../../src/sim/inventory';
import { canUse, itemValue, rollItem } from '../../src/sim/items';
import { createRng } from '../../src/sim/rng';
import { gainUnitXp, maxHp } from '../../src/sim/team';
import type { GameEvent, ItemInstance, RunState, UnitState } from '../../src/sim/types';
import { content, eventsOf, start } from './helpers';

const NO_GEAR = { weapon: null, armor: null, accessory: null };
const unitOf = (uid: number, unitId: string, over: Partial<UnitState> = {}): UnitState => ({ uid, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { ...NO_GEAR }, ...over });
let nextId = 500;
const item = (baseId: string, rarity: Rarity, stats: ItemInstance['stats'], affix: string | null = null): ItemInstance => {
  const base = content.itemBases[baseId];
  if (!base) throw new Error(baseId);
  return { id: nextId++, baseId, slot: base.slot, rarity, stats, affix };
};

/** A run with the given units at full HP and an empty bag. */
function camp(units: UnitState[]): RunState {
  const state = structuredClone(start(3));
  state.team = units;
  for (const unit of state.team) unit.hp = maxHp(content, state, unit);
  state.inventory = [];
  return state;
}

describe('rolling items', () => {
  it('is deterministic: the same state and rng roll the same item, and ids count up', () => {
    const roll = (): ItemInstance[] => {
      const state = structuredClone(start(1));
      const rng = createRng(42);
      return RARITIES.map((rarity) => rollItem(content, state, rng, rarity));
    };
    const first = roll();
    expect(roll()).toEqual(first);
    expect(first.map((i) => i.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('gives the main stat plus the rarity\'s number of extra stats, and an affix only to legendary and mythic', () => {
    const state = structuredClone(start(1));
    const rng = createRng(7);
    for (let i = 0; i < 200; i++) {
      for (const rarity of RARITIES) {
        const rolled = rollItem(content, state, rng, rarity);
        const base = content.itemBases[rolled.baseId];
        expect(base?.slot).toBe(rolled.slot);
        expect(rolled.stats[base?.main ?? 'atk']).toBeGreaterThanOrEqual(1);
        expect(Object.keys(rolled.stats)).toHaveLength(1 + content.items.extraStats[rarity]);
        expect(rolled.affix !== null).toBe(content.items.affixRarities.includes(rarity));
      }
    }
  });

  it('rarer items are worth more on average, and later laps roll stronger items', () => {
    const mean = (rarity: Rarity, lap: number): number => {
      const state = { ...structuredClone(start(1)), lap };
      const rng = createRng(9);
      let total = 0;
      for (let i = 0; i < 300; i++) total += itemValue(content, rollItem(content, state, rng, rarity));
      return total / 300;
    };
    const means = RARITIES.map((rarity) => mean(rarity, 1));
    for (let i = 1; i < means.length; i++) expect(means[i]).toBeGreaterThan(means[i - 1] ?? 0);
    expect(mean('rare', 8)).toBeGreaterThan(mean('rare', 1));
  });

  it('limits some weapons to their classes; armor and accessories fit anyone', () => {
    const sword = item('sword', 'common', { atk: 3 });
    expect(canUse(content, unitOf(1, 'warrior'), sword)).toBe(true);
    expect(canUse(content, unitOf(1, 'knight'), sword)).toBe(true);
    expect(canUse(content, unitOf(1, 'archer'), sword)).toBe(false);
    expect(canUse(content, unitOf(1, 'archer'), item('bow', 'common', { atk: 3 }))).toBe(true);
    expect(canUse(content, unitOf(1, 'cleric'), item('staff', 'common', { magic: 20 }))).toBe(true);
    for (const unitId of Object.keys(content.units)) {
      expect(canUse(content, unitOf(1, unitId), item('plate', 'common', { def: 2 }))).toBe(true);
      expect(canUse(content, unitOf(1, unitId), item('ring', 'common', { crit: 8 }))).toBe(true);
    }
  });
});

describe('the bag and auto-equip', () => {
  it('puts a drop on the living unit that can use it and values it most, when its slot is empty', () => {
    const state = camp([unitOf(1, 'knight'), unitOf(2, 'archer'), unitOf(3, 'mage')]);
    const events: GameEvent[] = [];
    gainItem(content, state, item('bow', 'rare', { atk: 6 }), 'wave', events);
    expect(state.team[1]?.equipment.weapon?.baseId).toBe('bow');
    expect(eventsOf(events, 'ItemEquipped')[0]).toMatchObject({ uid: 2, slot: 'weapon', replaced: null, auto: true });
    gainItem(content, state, item('amulet', 'common', { magic: 20 }), 'wave', events);
    // Magic means most to the mage.
    expect(state.team[2]?.equipment.accessory?.baseId).toBe('amulet');
    expect(state.inventory).toEqual([]);
  });

  it('keeps the item in the bag when no living unit has the slot free, and never dresses the fallen', () => {
    const state = camp([unitOf(1, 'warrior'), unitOf(2, 'knight')]);
    if (state.team[1]) state.team[1].hp = 0;
    if (state.team[0]) state.team[0].equipment.weapon = item('sword', 'common', { atk: 2 });
    const events: GameEvent[] = [];
    const sword = item('sword', 'rare', { atk: 8 });
    gainItem(content, state, sword, 'tile', events, 4);
    expect(state.inventory).toEqual([sword]);
    expect(eventsOf(events, 'ItemDropped')).toEqual([{ type: 'ItemDropped', item: sword, source: 'tile', tileIndex: 4 }]);
    expect(eventsOf(events, 'ItemEquipped')).toEqual([]);
  });

  it('sells the least valuable item for gold when the bag overflows', () => {
    const state = camp([unitOf(1, 'archer', { equipment: { weapon: item('bow', 'common', { atk: 1 }), armor: item('plate', 'common', { def: 1 }), accessory: item('ring', 'common', { crit: 1 }) } })]);
    const events: GameEvent[] = [];
    for (let i = 0; i < content.items.inventoryMax; i++) gainItem(content, state, item('charm', 'rare', { hp: 50 }), 'wave', events);
    const junk = item('ring', 'common', { crit: 2 });
    const gold = state.gold;
    gainItem(content, state, junk, 'wave', events);
    expect(state.inventory).toHaveLength(content.items.inventoryMax);
    expect(state.inventory).not.toContainEqual(junk);
    expect(eventsOf(events, 'ItemSold')).toEqual([{ type: 'ItemSold', item: junk, gold: content.items.sellGold.common, auto: true }]);
    expect(state.gold).toBe(gold + content.items.sellGold.common);
  });
});

describe('equip, swap, unequip and sell', () => {
  const ready = (): RunState => {
    const state = camp([unitOf(1, 'warrior'), unitOf(2, 'archer')]);
    state.inventory = [item('sword', 'rare', { atk: 7 }), item('charm', 'advanced', { hp: 30 }), item('sword', 'common', { atk: 3 })];
    return state;
  };

  it('equips from the bag, then swaps the old item back into its place', () => {
    const state = ready();
    const [rare, , common] = state.inventory;
    if (!rare || !common) throw new Error('setup');
    const first = applyAction(content, state, { type: 'equipItem', itemId: common.id, uid: 1 });
    expect(first.state.team[0]?.equipment.weapon).toEqual(common);
    expect(first.state.inventory.map((i) => i.id)).toEqual([rare.id, state.inventory[1]?.id]);
    const second = applyAction(content, first.state, { type: 'equipItem', itemId: rare.id, uid: 1 });
    expect(second.state.team[0]?.equipment.weapon).toEqual(rare);
    expect(second.state.inventory[0]).toEqual(common);
    expect(second.events).toEqual([{ type: 'ItemEquipped', uid: 1, slot: 'weapon', item: rare, replaced: common, auto: false }]);
    // The archer cannot hold a sword.
    expect(() => applyAction(content, second.state, { type: 'equipItem', itemId: common.id, uid: 2 })).toThrow(IllegalActionError);
  });

  it('keeps HP sane: more max HP is granted, less never leaves a unit above its max', () => {
    const state = ready();
    const charm = state.inventory[1];
    if (!charm) throw new Error('setup');
    const warrior = state.team[0] as UnitState;
    warrior.hp -= 5;
    const before = maxHp(content, state, warrior);
    const worn = applyAction(content, state, { type: 'equipItem', itemId: charm.id, uid: 1 }).state;
    const after = worn.team[0] as UnitState;
    expect(maxHp(content, worn, after)).toBe(Math.round((content.units.warrior?.tiers[0]?.hp ?? 0) * 1.3));
    expect(after.hp).toBe(maxHp(content, worn, after) - 5);
    const off = applyAction(content, worn, { type: 'unequipItem', uid: 1, slot: 'accessory' });
    expect(off.events).toEqual([{ type: 'ItemUnequipped', uid: 1, slot: 'accessory', item: charm }]);
    expect(off.state.team[0]?.hp).toBe(before - 5);
    expect(off.state.inventory).toContainEqual(charm);
  });

  it('cannot unequip into a full bag', () => {
    const state = ready();
    state.team[0] = { ...(state.team[0] as UnitState), equipment: { ...NO_GEAR, armor: item('plate', 'common', { def: 1 }) } };
    state.inventory = Array.from({ length: content.items.inventoryMax }, () => item('charm', 'common', { hp: 6 }));
    expect(() => applyAction(content, state, { type: 'unequipItem', uid: 1, slot: 'armor' })).toThrow(IllegalActionError);
  });

  it('sells for gold by rarity', () => {
    const state = ready();
    const rare = state.inventory[0] as ItemInstance;
    const { state: after, events } = applyAction(content, state, { type: 'sellItem', itemId: rare.id });
    expect(after.inventory.map((i) => i.id)).not.toContain(rare.id);
    expect(after.gold).toBe(state.gold + content.items.sellGold.rare);
    expect(eventsOf(events, 'ItemSold')).toEqual([{ type: 'ItemSold', item: rare, gold: content.items.sellGold.rare, auto: false }]);
    expect(eventsOf(events, 'GoldChanged')[0]?.reason).toBe('sell');
  });

  it('is not allowed once the run has ended', () => {
    const state = { ...ready(), phase: 'ended' as const };
    expect(() => applyAction(content, state, { type: 'sellItem', itemId: state.inventory[0]?.id ?? 0 })).toThrow(IllegalActionError);
  });
});

describe('gear and the team', () => {
  it('stays on a fallen unit and counts again once it is revived', () => {
    const charm = item('charm', 'legendary', { hp: 40 });
    const state = camp([unitOf(1, 'knight', { equipment: { ...NO_GEAR, accessory: charm } })]);
    const knight = state.team[0] as UnitState;
    knight.hp = 0;
    const events: GameEvent[] = [];
    gainUnitXp(content, state, 'knight', 1, events);
    expect(knight.equipment.accessory).toEqual(charm);
    expect(knight.hp).toBe(Math.round(maxHp(content, state, knight) * content.rules.tileReviveShare));
    expect(maxHp(content, state, knight)).toBe(Math.round((content.units.knight?.tiers[0]?.hp ?? 0) * 1.4));
  });

  it('a unit leaving the team hands its gear back to the bag', () => {
    const sword = item('sword', 'rare', { atk: 5 });
    const state = camp([unitOf(1, 'warrior', { equipment: { ...NO_GEAR, weapon: sword } })]);
    const events: GameEvent[] = [];
    releaseGear(content, state, state.team[0] as UnitState, events);
    expect(state.inventory).toEqual([sword]);
    expect(state.team[0]?.equipment.weapon).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { defaultProfile, itemEntryId, migrateProfile, recordSeen } from '../../src/app/profile';
import { loadContent } from '../../src/data/content';
import { RARITIES } from '../../src/data/gameSchema';
import { mainStatRange, rollItem } from '../../src/sim/items';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import type { GameEvent, ItemInstance } from '../../src/sim/types';

const content = loadContent();

const dropped = (baseId: string, rarity: ItemInstance['rarity']): GameEvent => {
  const base = content.itemBases[baseId];
  if (!base) throw new Error(baseId);
  return { type: 'ItemDropped', item: { id: 1, baseId, slot: base.slot, rarity, stats: { [base.main]: 5 }, affix: null }, source: 'wave' };
};

describe('item collection', () => {
  it('records base:rarity for a received item and reports only what is new', () => {
    const profile = defaultProfile();
    expect(recordSeen(profile, [dropped('sword', 'rare')], [])).toBe(true);
    expect(profile.seen.items).toEqual(['sword:rare']);
    expect(recordSeen(profile, [dropped('sword', 'rare')], [])).toBe(false);
    // Another rarity of the same base is its own entry.
    expect(recordSeen(profile, [dropped('sword', 'mythic')], [])).toBe(true);
    expect(profile.seen.items).toEqual(['sword:rare', 'sword:mythic']);
  });

  it('records the new base:rarity of an upgraded item', () => {
    const profile = defaultProfile();
    const before = dropped('sword', 'rare');
    if (before.type !== 'ItemDropped') throw new Error('not a drop');
    const after: ItemInstance = { ...before.item, rarity: 'legendary' };
    const upgraded: GameEvent = { type: 'ItemUpgraded', before: before.item, after, uid: null, dust: 'iron', spent: 12 };
    expect(recordSeen(profile, [upgraded], [])).toBe(true);
    expect(profile.seen.items).toEqual(['sword:legendary']);
  });

  it('does not count shop stock that was only shown', () => {
    const profile = defaultProfile();
    const item = dropped('bow', 'common');
    if (item.type !== 'ItemDropped') throw new Error('not a drop');
    const shown: GameEvent = { type: 'ShopOpened', offers: [{ itemId: 'gear', relicId: null, unitId: null, item: item.item, cost: 5, sold: false }] };
    expect(recordSeen(profile, [shown], [])).toBe(false);
    expect(profile.seen.items).toEqual([]);
  });

  it('an item rolled by the sim lands in the book under its id', () => {
    const profile = defaultProfile();
    const state = createRun(content, 4).state;
    const item = rollItem(content, state, createRng(9), 'advanced');
    recordSeen(profile, [{ type: 'ItemDropped', item, source: 'gate' }], []);
    expect(profile.seen.items).toEqual([itemEntryId(item.baseId, 'advanced')]);
  });

  it('old saves without items load with an empty list', () => {
    const v3 = { saveVersion: 3, runs: 2, wins: 0, bestLap: 4, seen: { monsters: ['bat'], relics: [], tiles: [], faces: [] }, tips: [], settings: {} };
    const profile = migrateProfile(v3);
    expect(profile.seen.items).toEqual([]);
    expect(profile.seen.monsters).toEqual(['bat']);
  });

  it('the collection has one entry per base and rarity', () => {
    expect(content.items.bases.length * RARITIES.length).toBe(55);
  });

  it('the shown main-stat range brackets what the sim rolls', () => {
    const state = createRun(content, 4).state;
    const rng = createRng(21);
    for (let i = 0; i < 200; i++) {
      for (const rarity of RARITIES) {
        const item = rollItem(content, { ...state, lap: 1 }, rng, rarity);
        const base = content.itemBases[item.baseId];
        const range = mainStatRange(content, item.baseId, rarity, 1);
        const value = base ? item.stats[base.main] : undefined;
        expect(value).toBeGreaterThanOrEqual(range.min);
        expect(value).toBeLessThanOrEqual(range.max);
      }
    }
  });
});

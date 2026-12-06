import { describe, expect, it } from 'vitest';
import { buyNode, nodeStatus } from '../../src/sim/chipTree';
import { mod, nudgesPerLap, rerollsPerLap } from '../../src/sim/mods';
import { createRun } from '../../src/sim/run';
import { content } from './helpers';

const start = (perks?: string[]) => createRun(content, 11, { startCharmOffer: false, ...(perks ? { perks } : {}) }).state;

describe('Bone Chip tree data', () => {
  it('has four branches of six, priced 5 to 60, each node needing the one below', () => {
    expect(content.chipTree.order).toHaveLength(24);
    for (const branch of content.chipTree.branches) {
      const nodes = content.chipTree.order.map((id) => content.chipTree.byId[id]).filter((n) => n?.branch === branch);
      expect(nodes.map((n) => n?.cost)).toEqual([5, 10, 18, 28, 40, 60]);
      nodes.forEach((n, i) => expect(n?.requires ?? null).toBe(i === 0 ? null : nodes[i - 1]?.id));
    }
  });
});

describe('perks in a run', () => {
  it('mod totals include every owned perk', () => {
    const plain = start();
    const perked = start(['dice_1', 'dice_4', 'loot_5']);
    expect(mod(content, perked, 'rerollsPerLap') - mod(content, plain, 'rerollsPerLap')).toBe(2);
    expect(mod(content, perked, 'inventorySlots') - mod(content, plain, 'inventorySlots')).toBe(1);
    expect(rerollsPerLap(content, perked)).toBe(rerollsPerLap(content, plain) + 2);
  });

  it('loot_1 adds 15 starting gold, team_6 a heart, dice_2 a nudge', () => {
    const plain = start();
    expect(start(['loot_1']).gold).toBe(plain.gold + 15);
    expect(start(['team_6']).hearts).toBe(plain.hearts + 1);
    expect(nudgesPerLap(content, start(['dice_2']))).toBe(nudgesPerLap(content, plain) + 1);
  });

  it('a run with no perks matches one that never heard of them', () => {
    const without = start();
    const empty = start([]);
    expect(empty).toEqual(without);
    expect(without.perks).toEqual([]);
  });

  it('a saved run without the field still works', () => {
    const legacy = start();
    delete (legacy as Partial<typeof legacy>).perks;
    expect(mod(content, legacy, 'rerollsPerLap')).toBe(mod(content, start(), 'rerollsPerLap'));
  });

  it('an unknown perk id throws', () => {
    expect(() => createRun(content, 1, { perks: ['nope'] })).toThrow(/unknown chip perk/);
  });
});

describe('buying perks', () => {
  it('reports each status', () => {
    expect(nodeStatus(content, [], 100, 'dice_1')).toBe('available');
    expect(nodeStatus(content, [], 4, 'dice_1')).toBe('too_poor');
    expect(nodeStatus(content, [], 100, 'dice_2')).toBe('locked');
    expect(nodeStatus(content, ['dice_1'], 0, 'dice_1')).toBe('owned');
    expect(nodeStatus(content, ['dice_1'], 9, 'dice_2')).toBe('too_poor');
  });

  it('charges the cost, keeps order rules and never mutates its inputs', () => {
    const owned = ['dice_1'];
    const bought = buyNode(content, owned, 12, 'dice_2');
    expect(bought).toEqual({ owned: ['dice_1', 'dice_2'], shards: 2 });
    expect(owned).toEqual(['dice_1']);
    expect(buyNode(content, owned, 12, 'dice_3')).toBeNull();
    expect(buyNode(content, owned, 9, 'dice_2')).toBeNull();
    expect(buyNode(content, owned, 99, 'dice_1')).toBeNull();
    expect(buyNode(content, owned, 99, 'nope')).toBeNull();
  });
});

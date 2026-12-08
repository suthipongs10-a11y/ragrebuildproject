import { describe, expect, it } from 'vitest';
import { migrateRun } from '../../src/app/save';
import { chipTreeFileSchema, validateChipTree } from '../../src/data/chipTreeSchema';
import chipTreeJson from '../../src/data/game/chip_tree.json';
import { activeSide, buyNode, chipRunState, nodeStatus, ownedLoadouts, setFork } from '../../src/sim/chipTree';
import { mod, nudgesPerLap, rerollsPerLap } from '../../src/sim/mods';
import { createRun, type RunOptions } from '../../src/sim/run';
import type { RunState } from '../../src/sim/types';
import { content } from './helpers';

const start = (options: RunOptions = {}): RunState => createRun(content, 11, { startCharmOffer: false, ...options }).state;
const branch = (name: string): string[] => content.chipTree.order.filter((id) => content.chipTree.byId[id]?.branch === name);
const ALL = content.chipTree.order;

describe('Bone Chip tree data', () => {
  it('has four branches of six, priced 5 to 60, each node needing the one below', () => {
    expect(ALL).toHaveLength(24);
    for (const name of content.chipTree.branches) {
      const nodes = branch(name).map((id) => content.chipTree.byId[id]);
      expect(nodes.map((n) => n?.cost)).toEqual([5, 10, 18, 28, 40, 60]);
      nodes.forEach((n, i) => expect(n?.requires ?? null).toBe(i === 0 ? null : nodes[i - 1]?.id));
    }
  });

  it('gates 20 charms, 7 relics and 2 fates, as the design doc lists', () => {
    expect(content.chipTree.gated.charms).toHaveLength(20);
    expect(content.chipTree.gated.relics.sort()).toEqual(['hourglass', 'loaded_die', 'lucky_clover', 'greedy_pig', 'thorn_crown', 'treasure_map', 'war_banner'].sort());
    expect(content.chipTree.gated.fates.sort()).toEqual(['night_raid', 'smuggler']);
  });
});

describe('pool gating', () => {
  it('a run with no tree never sees gated charms, relics or fates', () => {
    const state = start();
    expect(state.chip.locked).toEqual(content.chipTree.gated);
    const offers = createRun(content, 3).state.charmOffer;
    for (const id of offers) expect(content.chipTree.gated.charms).not.toContain(id);
  });

  it('owning an unlock node opens exactly its ids', () => {
    const state = start({ perks: ['dice_hands', 'dice_combos'] });
    expect(state.chip.locked.charms).not.toContain('pairing_ribbon');
    expect(state.chip.locked.charms).toContain('gamblers_cube');
    expect(start({ perks: ALL }).chip.locked).toEqual({ charms: [], relics: [], fates: [] });
  });

  it('gated relics and fates never come up over many draws', async () => {
    const { unownedRelics, drawFate } = await import('../../src/sim/extras');
    const { createRng } = await import('../../src/sim/rng');
    const state = start();
    expect(unownedRelics(content, state).some((id) => content.chipTree.gated.relics.includes(id))).toBe(false);
    const rng = createRng(state.rng);
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const events: Array<{ type: string; fateId?: string }> = [];
      drawFate(content, structuredClone(state), rng, 2, events as never);
      for (const e of events) if (e.fateId) seen.add(e.fateId);
    }
    expect(seen.has('smuggler') || seen.has('night_raid')).toBe(false);
    expect(seen.size).toBeGreaterThan(3);
  });
});

describe('forks', () => {
  it('play side a unless b is chosen, and only owned forks count', () => {
    const plain = start();
    const a = start({ perks: ['dice_hands'] });
    const b = start({ perks: ['dice_hands'], forks: { dice_hands: 'b' } });
    expect(nudgesPerLap(content, a)).toBe(nudgesPerLap(content, plain) + 1);
    expect(rerollsPerLap(content, a)).toBe(rerollsPerLap(content, plain));
    expect(rerollsPerLap(content, b)).toBe(rerollsPerLap(content, plain) + 1);
    expect(start({ forks: { dice_hands: 'b' } }).chip.mods).toEqual({});
    expect(b.chip.forks).toEqual({ dice_hands: 'b' });
  });

  it('a run keeps the sides it started with', () => {
    const forks: Record<string, 'a' | 'b'> = { team_drill: 'a' };
    const state = start({ perks: ['team_drill'], forks });
    forks['team_drill'] = 'b';
    expect(state.chip.forks).toEqual({ team_drill: 'a' });
    expect(mod(content, state, 'xpBonus')).toBe(1);
  });

  it('setFork switches for free, only on owned forks, and never mutates', () => {
    const forks = { dice_hands: 'a' as const };
    expect(setFork(content, ['dice_hands'], forks, 'dice_hands', 'b')).toEqual({ dice_hands: 'b' });
    expect(forks).toEqual({ dice_hands: 'a' });
    expect(setFork(content, [], forks, 'dice_hands', 'b')).toBeNull();
    expect(setFork(content, ['dice_hands', 'dice_combos'], forks, 'dice_combos', 'b')).toBeNull();
    expect(activeSide({}, 'dice_hands')).toBe('a');
  });

  it('the vows trade hearts for power', () => {
    const plain = start();
    expect(start({ perks: branch('team') }).hearts).toBe(plain.hearts + 1);
    const b = start({ perks: branch('team'), forks: { team_vow: 'b' } });
    expect(b.hearts).toBe(plain.hearts - 1);
    // team_line plays its side a (ATK +8) alongside the vow's +12.
    expect(mod(content, b, 'teamAtkPct')).toBe(20);
  });

  it("the gambler's oath fits two faces and bans rerolls; the calm oath empties the face pool", () => {
    const oath = start({ perks: branch('dice') });
    expect(oath.dieFaces.filter((f) => f !== null)).toEqual(['star', 'double']);
    expect(rerollsPerLap(content, oath)).toBe(0);
    const calm = start({ perks: branch('dice'), forks: { dice_oath: 'b' } });
    expect(calm.rewardFaces).toEqual([]);
    expect(calm.dieFaces.every((f) => f === null)).toBe(true);
  });

  it('the purse ceiling stops gold at the cap', async () => {
    const { changeGold } = await import('../../src/sim/instant');
    const state = start({ perks: branch('loot') });
    state.gold = 290;
    changeGold(content, state, 50, 'tile', []);
    expect(state.gold).toBe(300);
  });
});

describe('loadout', () => {
  it('lists the options of owned loadout nodes only', () => {
    expect(ownedLoadouts(content, [])).toEqual([]);
    expect(ownedLoadouts(content, ['dice_hands', 'dice_combos', 'dice_kit']).map((o) => o.id)).toEqual(['face_star', 'face_gold', 'face_double']);
  });

  it('a face pick sits on the lowest blank non-crit side', () => {
    const state = start({ perks: ['dice_hands', 'dice_combos', 'dice_kit'], loadout: 'face_gold' });
    expect(state.dieFaces[0]).toBe('gold');
    expect(state.chip.loadout).toBe('face_gold');
  });

  it('a hero pick swaps the first starting hero', () => {
    const plain = start();
    const archer = start({ perks: ['team_drill', 'team_first'], loadout: 'hero_archer' });
    expect(plain.team.map((u) => u.unitId)).toContain('warrior');
    expect(archer.team.map((u) => u.unitId)).toContain('archer');
    expect(archer.team.map((u) => u.unitId)).not.toContain('warrior');
    expect(archer.team).toHaveLength(plain.team.length);
  });

  it('the wide offer shows one more card at the start only', () => {
    const perks = ['loot_pack', 'loot_charms', 'loot_offer'];
    const wide = createRun(content, 4, { perks, loadout: 'wide_offer' }).state;
    expect(wide.charmOffer).toHaveLength(content.charmOffer.offerCount + 1);
    expect(createRun(content, 4, { perks }).state.charmOffer).toHaveLength(content.charmOffer.offerCount);
  });

  it('the spirit call starts the spirits with full pity', () => {
    const state = start({ perks: ['fort_luck', 'fort_fates', 'fort_spirit'], loadout: 'spirit_call' });
    if (state.spirits) expect(state.spirits.pity).toEqual({ triple: 100, straight: 100 });
  });

  it('refuses a loadout no owned node offers, and unknown nodes', () => {
    expect(() => start({ loadout: 'face_star' })).toThrow(/not owned/);
    expect(() => start({ perks: ['nope'] })).toThrow(/unknown chip perk/);
    expect(() => chipRunState(content, [], {}, 'nope')).toThrow(/not owned/);
  });
});

describe('runs without the tree', () => {
  it('omitting perks equals an empty tree', () => {
    expect(start({ perks: [] })).toEqual(start());
    expect(start().perks).toEqual([]);
    expect(start().chip.mods).toEqual({});
  });

  it('a run saved by the v1 tree keeps its perks as frozen numbers and is not gated', () => {
    const v14 = structuredClone(start()) as unknown as Record<string, unknown>;
    delete v14['chip'];
    v14['perks'] = ['dice_1', 'dice_4', 'loot_5', 'team_6'];
    const loaded = migrateRun({ saveVersion: 14, state: v14 as unknown as RunState });
    expect(loaded?.chip).toEqual({ mods: { rerollsPerLap: 2, inventorySlots: 1, hearts: 1 }, forks: {}, loadout: null, locked: { charms: [], relics: [], fates: [] } });
    expect(loaded?.perks).toEqual([]);
    if (loaded) expect(rerollsPerLap(content, loaded)).toBe(rerollsPerLap(content, start()) + 2);
  });
});

describe('buying nodes', () => {
  it('reports each status', () => {
    expect(nodeStatus(content, [], 100, 'dice_hands')).toBe('available');
    expect(nodeStatus(content, [], 4, 'dice_hands')).toBe('too_poor');
    expect(nodeStatus(content, [], 100, 'dice_combos')).toBe('locked');
    expect(nodeStatus(content, ['dice_hands'], 0, 'dice_hands')).toBe('owned');
    expect(nodeStatus(content, ['dice_hands'], 9, 'dice_combos')).toBe('too_poor');
  });

  it('charges the cost, keeps order rules and never mutates its inputs', () => {
    const owned = ['dice_hands'];
    expect(buyNode(content, owned, 12, 'dice_combos')).toEqual({ owned: ['dice_hands', 'dice_combos'], shards: 2 });
    expect(owned).toEqual(['dice_hands']);
    expect(buyNode(content, owned, 12, 'dice_kit')).toBeNull();
    expect(buyNode(content, owned, 9, 'dice_combos')).toBeNull();
    expect(buyNode(content, owned, 99, 'dice_hands')).toBeNull();
    expect(buyNode(content, owned, 99, 'nope')).toBeNull();
  });
});

describe('chip tree validation', () => {
  const refs = { charms: content.charms, relics: content.relics, fates: content.fates.map((f) => f.id), faces: content.faces, units: content.units };
  const base = { branch: 'dice', cost: 5, requires: null, icon: 'icon_reroll' };

  it('the shipped tree is clean', () => {
    expect(validateChipTree(chipTreeFileSchema.parse(chipTreeJson), refs)).toEqual([]);
  });

  it('rejects a fork without both sides', () => {
    const file = { branches: ['dice'], nodes: [{ ...base, id: 'f', kind: 'fork', a: { icon: 'x', mods: { rerollsPerLap: 1 } } }] };
    expect(chipTreeFileSchema.safeParse(file).success).toBe(false);
  });

  it('reports unknown ids, empty sides, double gating, bad loadouts and broken prerequisites', () => {
    const file = chipTreeFileSchema.parse({
      branches: ['dice'],
      nodes: [
        { ...base, id: 'f', kind: 'fork', a: { icon: 'x', mods: {} }, b: { icon: 'x', mods: {}, faces: ['nope_face'] } },
        { ...base, id: 'u1', requires: 'f', kind: 'unlock', charms: ['spare_pip', 'nope_charm'], relics: ['nope_relic'], fates: ['nope_fate'] },
        { ...base, id: 'u2', requires: 'ghost', kind: 'unlock', charms: ['spare_pip'] },
        { ...base, id: 'l', requires: 'u1', kind: 'loadout', options: [{ id: 'o', icon: 'x', face: 'star', unit: 'knight' }, { id: 'o', icon: 'x', unit: 'nobody' }] },
        { ...base, id: 'e', kind: 'unlock' },
      ],
    });
    const problems = validateChipTree(file, refs).join('\n');
    const expected = ['does nothing', 'unknown face "nope_face"', 'unknown charm "nope_charm"', 'unknown relic "nope_relic"', 'unknown fate "nope_fate"', 'more than one node', 'unknown node "ghost"', 'exactly one of face, unit or mods', 'duplicate loadout option', 'unknown unit "nobody"', 'e unlocks nothing'];
    for (const bit of expected) expect(problems).toContain(bit);
  });
});

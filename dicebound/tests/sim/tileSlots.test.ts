import { describe, expect, it } from 'vitest';
import { RARITIES, type Rarity } from '../../src/data/gameSchema';
import type { ItemSlot } from '../../src/data/itemSchema';
import { applyAction } from '../../src/sim/apply';
import { gateDrop, waveDrop } from '../../src/sim/drops';
import { nudgeOptions } from '../../src/sim/nudge';
import { rollPromise } from '../../src/sim/promise';
import { omenRarity, tileDropChance, tileDropSlot } from '../../src/sim/rarity';
import { createRng } from '../../src/sim/rng';
import type { GameEvent, RunState } from '../../src/sim/types';
import { landingIndex } from '../../src/sim/wind';
import { content, eventsOf, play, start } from './helpers';

const SAMPLE: Record<ItemSlot, string> = { weapon: 'recruit_warrior', armor: 'recruit_knight', accessory: 'treasure_vault' };
const MAX_STEP = 6;
const PLAIN = content.items.drops.plainFindChance;

/** Rolls, puts `tileId` on the board `steps` ahead, plants the omens and walks there with a force die (no combo). */
function land(seed: number, tileId: string, steps: number, omen: number, dropOmen: number): { state: RunState; events: GameEvent[] } {
  const rolled = applyAction(content, { ...start(seed), rollHistory: [] }, { type: 'roll' }).state;
  const index = (rolled.position + steps) % rolled.board.length;
  const board = rolled.board.map((tile, i) => (i === index ? { tileId, stars: 1, hazard: null } : tile));
  return play({ ...rolled, board, omen, dropOmen, rollHistory: [], forceDice: rolled.forceDice + 1 }, [{ type: 'forceDie', face: steps }]);
}

const tileDrops = (events: GameEvent[]) => eventsOf(events, 'ItemDropped').filter((d) => d.source === 'tile' || d.source === 'combo');

describe('every tile drops one item family', () => {
  it('maps every tile except the gate and the bazaar to a slot', () => {
    const missing = Object.keys(content.tiles).filter((id) => tileDropSlot(content, id) === null);
    expect(missing.sort()).toEqual(['bazaar', 'gate']);
    expect(tileDropSlot(content, 'recruit_warrior')).toBe('weapon');
    expect(tileDropSlot(content, 'moonwell')).toBe('armor');
    expect(tileDropSlot(content, 'wind_vane')).toBe('accessory');
  });

  it('a tile drop is always a base of the tile slot, over many seeds', () => {
    for (const [slot, tileId] of Object.entries(SAMPLE)) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 60; seed++) {
        const drops = tileDrops(land(seed, tileId, 1 + (seed % MAX_STEP), (seed * 0.137) % 1, 0).events);
        expect(drops).toHaveLength(1);
        for (const drop of drops) {
          expect(drop.item.slot).toBe(slot);
          expect(content.itemBases[drop.item.baseId]?.slot).toBe(slot);
          seen.add(drop.item.baseId);
        }
      }
      expect(seen.size).toBeGreaterThan(1);
    }
  });

  it('a triple still drops on a tile, of that tile slot', () => {
    const rolled = applyAction(content, { ...start(3), rollHistory: [] }, { type: 'roll' }).state;
    const board = rolled.board.map((tile, i) => (i === 3 ? { tileId: 'recruit_mage', stars: 1, hazard: null } : tile));
    const { events } = play({ ...rolled, board, omen: 0.5, dropOmen: 0.99, rollHistory: [3, 3], forceDice: rolled.forceDice + 1 }, [{ type: 'forceDie', face: 3 }]);
    const drops = tileDrops(events);
    expect(drops.map((d) => [d.source, d.item.slot])).toEqual([['combo', 'weapon']]);
  });

  it('wave and gate drops still produce every slot', () => {
    const state = start(5);
    const slots = new Set<string>();
    const rng = createRng(99);
    for (let i = 0; i < 400; i++) {
      const events: GameEvent[] = [];
      waveDrop(content, { ...state, nextItemId: i }, rng, events);
      gateDrop(content, { ...state, nextItemId: i }, rng, i % 2 ? 'boss' : 'elite', events);
      for (const drop of eventsOf(events, 'ItemDropped')) slots.add(drop.item.slot);
    }
    expect([...slots].sort()).toEqual(['accessory', 'armor', 'weapon']);
  });
});

describe('a plain find', () => {
  const chance = tileDropChance(content, { tileId: 'moonwell', stars: 1, hazard: null });

  it('lands a common item of the tile slot just above the normal chance, and only there', () => {
    expect(chance).toBeGreaterThan(0);
    // omen 0.9999 would be a mythic if this were a normal drop.
    const found = tileDrops(land(4, 'moonwell', 2, 0.9999, chance + PLAIN / 2).events);
    expect(found.map((d) => [d.item.rarity, d.item.slot, d.source])).toEqual([['common', 'armor', 'tile']]);
    expect(tileDrops(land(4, 'moonwell', 2, 0.9999, chance + PLAIN + 1e-9).events)).toEqual([]);
    const normal = tileDrops(land(4, 'moonwell', 2, 0.9999, chance - 1e-9).events);
    expect(normal.map((d) => d.item.rarity)).toEqual(['mythic']);
  });

  it('never happens on a tile with no slot', () => {
    for (const tileId of ['bazaar']) expect(tileDrops(land(4, tileId, 2, 0.9999, 0.05).events)).toEqual([]);
  });

  it('happens about plainFindChance of the time on top of the normal chance, and is always common', () => {
    const rng = createRng(7);
    let plain = 0;
    const runs = 400;
    for (let i = 0; i < runs; i++) {
      const dropOmen = rng.next();
      const drops = tileDrops(land(1 + (i % 9), 'moonwell', 1 + (i % MAX_STEP), rng.next(), dropOmen).events);
      if (dropOmen >= chance && drops.length > 0) {
        plain++;
        expect(drops[0]?.item.rarity).toBe('common');
      }
      if (dropOmen >= chance + PLAIN) expect(drops).toEqual([]);
    }
    expect(plain / runs).toBeGreaterThan(PLAIN / 2);
    expect(plain / runs).toBeLessThan(PLAIN * 2);
  });
});

describe('the omen preview never lies', () => {
  it('omenRarity equals what the landing grants (or nothing), over many seeds and tiles', () => {
    const ids = Object.keys(content.items.drops.tileSlots);
    const rng = createRng(2024);
    let drops = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const tileId = ids[seed % ids.length] ?? 'moonwell';
      const steps = 1 + (seed % MAX_STEP);
      const omen = rng.next();
      const dropOmen = rng.next() * 0.5;
      const rolled = applyAction(content, { ...start(seed), rollHistory: [] }, { type: 'roll' }).state;
      const index = (rolled.position + steps) % rolled.board.length;
      const board = rolled.board.map((tile, i) => (i === index ? { tileId, stars: 1 + (seed % 3), hazard: null } : tile));
      const planted = { ...rolled, board, omen, dropOmen, rollHistory: [], forceDice: rolled.forceDice + 1 };
      const expected = omenRarity(content, planted, index, null);
      const got = tileDrops(play(planted, [{ type: 'forceDie', face: steps }]).events);
      expect(got.map((d) => d.item.rarity)).toEqual(expected ? [expected] : []);
      if (expected) drops++;
    }
    expect(drops).toBeGreaterThan(100);
  });
});

describe('rollPromise', () => {
  /** A state mid-decision: the pending roll is 3, every tile in reach is a bazaar (never drops), the pawn at 0. */
  function decide(omen: number, dropOmen: number, nudges: number, put: Record<number, string>): RunState {
    const rolled = applyAction(content, { ...start(2), rollHistory: [] }, { type: 'roll' }).state;
    const board = rolled.board.map((tile, i) => (i >= 1 && i <= MAX_STEP ? { tileId: put[i] ?? 'bazaar', stars: 1, hazard: null } : tile));
    return { ...rolled, board, omen, dropOmen, nudges, rollHistory: [], turnState: { ...rolled.turnState, roll: 3, warp: false, face: null } };
  }

  it('is null outside the decision phase', () => {
    expect(rollPromise(content, { ...decide(0.9999, 0, 0, { 3: 'recruit_knight' }), phase: 'roll' })).toBeNull();
  });

  it('is null when nothing rare or above is reachable', () => {
    expect(rollPromise(content, decide(0.9999, 0.9999, 1, { 3: 'recruit_knight', 2: 'recruit_mage' }))).toBeNull();
    expect(rollPromise(content, decide(0, 0, 1, { 3: 'recruit_knight' }))).toBeNull();
  });

  it('names the rarity of the tile the roll lands on', () => {
    expect(rollPromise(content, decide(0.9999, 0, 0, { 3: 'recruit_knight' }))).toBe('mythic');
    expect(rollPromise(content, decide(0.88, 0, 0, { 3: 'recruit_knight' }))).toBe(omenRarity(content, decide(0.88, 0, 0, { 3: 'recruit_knight' }), 3));
  });

  it('sees a nudge target only while a nudge is in hand', () => {
    expect(rollPromise(content, decide(0.9999, 0, 0, { 4: 'recruit_knight' }))).toBeNull();
    expect(rollPromise(content, decide(0.9999, 0, 1, { 4: 'recruit_knight' }))).toBe('mythic');
  });

  it('equals the best reachable rarity over many seeds', () => {
    const rng = createRng(31);
    const ids = Object.keys(content.items.drops.tileSlots);
    const seen = new Set<Rarity | null>();
    for (let i = 0; i < 400; i++) {
      const put: Record<number, string> = {};
      for (let tile = 1; tile <= MAX_STEP; tile++) put[tile] = ids[rng.int(0, ids.length - 1)] ?? 'bazaar';
      const state = decide(rng.next(), rng.next() * 0.4, rng.int(0, 1), put);
      const reach = [landingIndex(content, state, 3), ...nudgeOptions(content, state).map((o) => o.tileIndex)];
      const tops = [omenRarity(content, state, reach[0] ?? 0, 3), ...nudgeOptions(content, state).map((o) => omenRarity(content, state, o.tileIndex, o.value))];
      const best = tops.reduce<number>((top, r) => Math.max(top, r ? RARITIES.indexOf(r) : -1), -1);
      const expected = best >= RARITIES.indexOf('rare') ? (RARITIES[best] ?? null) : null;
      expect(rollPromise(content, state)).toBe(expected);
      seen.add(expected);
    }
    expect(seen.has(null)).toBe(true);
    expect(seen.has('legendary') || seen.has('mythic')).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { RARITIES } from '../../src/data/gameSchema';
import { applyAction } from '../../src/sim/apply';
import { playRun, randomBot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { omenRarity, rarityForOmen } from '../../src/sim/rarity';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, play, start } from './helpers';

/** Index of the first tile on the board with the given id. */
function tileIndex(state: RunState, tileId: string): number {
  const index = state.board.findIndex((tile) => tile.tileId === tileId);
  if (index < 0) throw new Error(`board has no ${tileId}`);
  return index;
}

/** Rolls, plants chosen omens, then walks onto `index` with a force die (a fresh history, so no combo). */
function landWithOmens(state: RunState, index: number, omen: number, dropOmen: number): { state: RunState; events: GameEvent[] } {
  const rolled = applyAction(content, { ...state, rollHistory: [] }, { type: 'roll' }).state;
  const steps = (index - rolled.position + rolled.board.length) % rolled.board.length;
  return play({ ...rolled, omen, dropOmen, rollHistory: [], forceDice: rolled.forceDice + 1 }, [{ type: 'forceDie', face: steps }]);
}

function omensOf(seed: number, rolls: number): Array<[number, number]> {
  const omens: Array<[number, number]> = [];
  let state = start(seed);
  for (let i = 0; i < rolls; i++) {
    state = applyAction(content, state, { type: 'roll' }).state;
    omens.push([state.omen, state.dropOmen]);
    state = { ...state, phase: 'roll' };
  }
  return omens;
}

describe('the omen now previews item drops', () => {
  it('starts with no omen and nothing that can drop', () => {
    const state = start(3);
    expect(state.omen).toBe(0);
    expect(state.dropOmen).toBe(1);
    expect(state.inventory).toEqual([]);
  });

  it('draws the same omen pair sequence from the same seed, always in [0, 1)', () => {
    const a = omensOf(11, 20);
    expect(omensOf(11, 20)).toEqual(a);
    expect(a.flat().every((omen) => omen >= 0 && omen < 1)).toBe(true);
    expect(new Set(a.map(([omen]) => omen)).size).toBeGreaterThan(1);
  });

  it('draws new omens on a reroll and keeps them for a force die', () => {
    const rolled = applyAction(content, start(5), { type: 'roll' }).state;
    const rerolled = applyAction(content, rolled, { type: 'reroll' }).state;
    expect([rerolled.omen, rerolled.dropOmen]).not.toEqual([rolled.omen, rolled.dropOmen]);
    const forced = applyAction(content, rolled, { type: 'forceDie', face: 2 }).state;
    expect([forced.omen, forced.dropOmen]).toEqual([rolled.omen, rolled.dropOmen]);
  });

  it('maps the omen through the weight table of the tile star level, mythic included', () => {
    const weights = content.items.drops.weightsByStars[0];
    if (!weights) throw new Error('no 1-star weights');
    const total = RARITIES.reduce((sum, rarity) => sum + weights[rarity], 0);
    expect(rarityForOmen(content, 1, 0)).toBe('common');
    expect(rarityForOmen(content, 1, (weights.common + weights.advanced / 2) / total)).toBe('advanced');
    expect(rarityForOmen(content, 1, 0.999999)).toBe('mythic');
  });

  it('is null on a tile with no drop chance, and when the drop omen misses', () => {
    const state = { ...start(2), dropOmen: 0 };
    // The bazaar is one of the two tiles with no drop chance and no slot (so no plain find either).
    expect(omenRarity(content, state, tileIndex(state, 'bazaar'))).toBeNull();
    const knight = tileIndex(state, 'recruit_knight');
    expect(omenRarity(content, state, knight)).toBe('common');
    expect(omenRarity(content, { ...state, dropOmen: 0.9999 }, knight)).toBeNull();
  });

  it('drops exactly the rarity the preview promised, on the tile it promised', () => {
    const base = start(7);
    const index = tileIndex(base, 'recruit_knight');
    const seen = new Set<string>();
    for (const omen of [0, 0.7, 0.9, 0.97, 0.999]) {
      const expected = omenRarity(content, { ...base, omen, dropOmen: 0, rollHistory: [] }, index, null);
      if (!expected) throw new Error('recruit tile previewed no drop');
      seen.add(expected);
      const drops = eventsOf(landWithOmens(base, index, omen, 0).events, 'ItemDropped').filter((d) => d.source !== 'wave');
      expect(drops.map((d) => [d.item.rarity, d.source, d.tileIndex])).toEqual([[expected, 'tile', index]]);
    }
    expect(seen.size).toBeGreaterThan(3);
    expect(eventsOf(landWithOmens(base, index, 0, 0.9999).events, 'ItemDropped').filter((d) => d.source !== 'wave')).toEqual([]);
  });

  it('a hazard that blocks the tile swallows its drop', () => {
    const base = start(7);
    const index = tileIndex(base, 'recruit_knight');
    const blocker = Object.values(content.hazards).find((h) => h.blocksTile);
    if (!blocker) throw new Error('no blocking hazard in the data');
    const covered = { ...base, dropOmen: 0, board: base.board.map((t, i) => (i === index ? { ...t, hazard: blocker.id } : t)) };
    expect(omenRarity(content, covered, index, null)).toBeNull();
  });
});

/** 40 whole runs: a few seconds alone, longer when the machine is busy. */
const LONG_TEST_MS = 60_000;

describe('unit rarity is gone', () => {
  it('no unit ever changes rarity and UnitRarityUp is never sent, over whole runs', () => {
    for (const bot of [randomBot, smartBot]) {
      for (let seed = 1; seed <= 20; seed++) {
        let ups = 0;
        const run = playRun(content, seed, bot, 6000, (events) => {
          ups += eventsOf(events, 'UnitRarityUp').length;
        });
        expect(ups).toBe(0);
        expect(run.state.team.every((unit) => unit.rarity === 'common')).toBe(true);
      }
    }
  }, LONG_TEST_MS);
});

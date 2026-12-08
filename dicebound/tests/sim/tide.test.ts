import { describe, expect, it } from 'vitest';
import { liftRarity } from '../../src/sim/items';
import { listedMaps, mapDef, mapUnlocked } from '../../src/sim/maps';
import { nudgeOptions } from '../../src/sim/nudge';
import { offeredPaths } from '../../src/sim/paths';
import { landingDrop, omenLevel, omenRarity } from '../../src/sim/rarity';
import { createRng, type Rng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import { formation, maxHp } from '../../src/sim/team';
import { currentTide, isShoal, tideForecast, tideRule } from '../../src/sim/tide';
import { dragTarget, landTideTile, noteLanding, startLapTide, sweepTarget, tideAfterTurn } from '../../src/sim/tideBoard';
import type { Action, GameEvent, RunState } from '../../src/sim/types';
import { landingIndex, passesGate } from '../../src/sim/wind';
import { content, contentWith, eventsOf, play } from './helpers';
import { RAW_CONTENT } from '../../src/data/content';

const REACH = 'ebbing_reach';
const rule = mapDef(content, REACH).tide;
if (!rule) throw new Error('ebbing_reach needs a tide rule');
const FLOOD_STEP = rule.period;

function reach(seed = 1): RunState {
  return createRun(content, seed, { mapId: REACH, startCharmOffer: false }).state;
}
function tideOf(state: RunState): NonNullable<RunState['tide']> {
  if (!state.tide) throw new Error('no tide');
  return state.tide;
}
/** A reach run at flood (or ebb), the pawn at `position`. */
function at(position: number, flood: boolean, seed = 1): RunState {
  const state = reach(seed);
  state.position = position;
  tideOf(state).step = flood ? FLOOD_STEP : 0;
  return state;
}
const indexOf = (state: RunState, tileId: string): number => state.board.findIndex((tile) => tile.tileId === tileId);
const effectOf = <K extends string>(tileId: string, kind: K) => {
  const effect = content.tiles[tileId]?.effect;
  if (!effect || effect.kind !== kind) throw new Error(`${tileId} is not ${kind}`);
  return effect as Extract<typeof effect, { kind: K }>;
};

/** The first `next()` answers `first`, everything after comes from a seeded stream. */
function rigged(first: number, seed = 9): Rng {
  const real = createRng(seed);
  let used = false;
  return { next: () => (used ? real.next() : ((used = true), first)), int: (a, b) => real.int(a, b), getState: () => real.getState() };
}

/** Roll, then force-move `face`; `omens` adjusts the omens drawn with the roll first. Then finish the turn (shop, upgrade). */
function turn(state: RunState, face: number, omens: (s: RunState) => void = () => undefined): { state: RunState; events: GameEvent[] } {
  const rolled = play({ ...state, forceDice: state.forceDice + 1 }, [{ type: 'roll' }]);
  omens(rolled.state);
  const moved = play(rolled.state, [{ type: 'forceDie', face }]);
  const events = [...rolled.events, ...moved.events];
  let current = moved.state;
  // A skill level a landing gives can open a path choice too: take the first path on offer.
  for (let i = 0; i < 6 && (current.phase === 'shop' || current.phase === 'upgrade' || current.phase === 'path'); i++) {
    const action: Action = current.phase === 'shop' ? { type: 'leaveShop' } : current.phase === 'path' ? { type: 'choosePath', pathId: offeredPaths(content, current)[0] ?? '' } : { type: 'skipUpgrade' };
    const step = play(current, [action]);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

describe('tide: the cycle and the forecast', () => {
  it('starts at ebb, announces it, and turns every period rolls: ebb x3, flood x3', () => {
    const { state, events } = createRun(content, 1, { mapId: REACH, startCharmOffer: false });
    expect(eventsOf(events, 'TideTurned')).toEqual([{ type: 'TideTurned', tide: 'ebb', forecast: ['ebb', 'ebb', 'ebb'] }]);
    expect(tideForecast(content, state, 7)).toEqual(['ebb', 'ebb', 'ebb', 'flood', 'flood', 'flood', 'ebb']);
    const seen: string[] = [];
    for (let i = 0; i < 7; i++) {
      seen.push(currentTide(content, state) ?? '-');
      tideAfterTurn(content, state, []);
    }
    expect(seen).toEqual(['ebb', 'ebb', 'ebb', 'flood', 'flood', 'flood', 'ebb']);
  });

  it('ticks once per played turn (not per reroll), and the forecast always matches what comes', () => {
    let state = at(1, false);
    const forecast = tideForecast(content, state, 4);
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      seen.push(currentTide(content, state) ?? '-');
      const rerolled = play(play(state, [{ type: 'roll' }]).state, [{ type: 'reroll' }]).state;
      expect(currentTide(content, rerolled)).toBe(seen[i]);
      state = turn(state, 1).state;
    }
    expect(seen).toEqual(forecast);
  });

  it('leaves other maps alone: no tide state, no tide events, no shoals', () => {
    for (const mapId of ['classic', 'gale_road', 'cinderfrost']) {
      const { state, events } = createRun(content, 1, { mapId, startCharmOffer: false });
      expect(tideRule(content, state)).toBeNull();
      expect(state.tide).toBeUndefined();
      expect(tideForecast(content, state, 3)).toEqual([]);
      expect(isShoal(content, state, 3)).toBe(false);
      expect(events.some((e) => e.type === 'TideTurned')).toBe(false);
    }
  });

  it('is on the map picker (its art is in), Normal only, opened by a Gale Road Normal win, and every third tile is a shoal (never gate or bazaar)', () => {
    expect(listedMaps(content)).toContain(REACH);
    expect(() => createRun(content, 1, { mapId: REACH, difficulty: 'hard' })).toThrow();
    expect(mapUnlocked(content, { mapWins: {} }, REACH)).toBe(false);
    expect(mapUnlocked(content, { mapWins: { gale_road: { normal: 1 } } }, REACH)).toBe(true);
    const state = reach();
    const shoals = state.board.flatMap((_, i) => (isShoal(content, state, i) ? [i] : []));
    expect(shoals).toEqual([3, 6, 9, 12, 15]);
    for (const i of shoals) expect(['gate', 'bazaar']).not.toContain(state.board[i]?.tileId);
  });

  it('refuses shoals on a gate or a bazaar, and a tide map without shoals', () => {
    const boards = (RAW_CONTENT.boards as Array<{ id: string; tiles: string[]; shoals?: number[] }>).map((b) => (b.id === REACH ? { ...b, shoals: [0, 14] } : b));
    expect(() => contentWith({ boards })).toThrow(/cannot be a gate or a bazaar/);
    const bare = (RAW_CONTENT.boards as Array<{ id: string }>).map((b) => (b.id === REACH ? { ...b, shoals: [] } : b));
    expect(() => contentWith({ boards: bare })).toThrow(/needs its own board with shoals/);
  });
});

describe('tide: flood movement and its preview', () => {
  it('at flood a move skips the shoals and does not count them; the preview and the gate check agree', () => {
    const ebb = at(1, false);
    const flood = at(1, true);
    expect(landingIndex(content, ebb, 2)).toBe(3);
    expect(landingIndex(content, flood, 2)).toBe(4);
    expect(landingIndex(content, flood, 5)).toBe(8);
    const nearGate = at(14, true);
    expect(landingIndex(content, nearGate, 2)).toBe(1);
    expect(passesGate(content, nearGate, 2)).toBe(true);
    expect(passesGate(content, at(13, true), 1)).toBe(false);
  });

  it('the real move lands where the preview said (force die and nudge alike)', () => {
    for (const face of [1, 2, 3, 4, 5, 6]) {
      const state = at(1, true);
      const preview = landingIndex(content, state, face);
      const { events } = turn(state, face);
      const moved = eventsOf(events, 'PawnMoved')[0];
      expect(moved?.to).toBe(preview);
      expect(isShoal(content, state, preview)).toBe(false);
      expect(eventsOf(events, 'TileLanded')[0]?.index).toBe(preview);
    }
    const rolled = play({ ...at(1, true), nudges: 1 }, [{ type: 'roll' }]).state;
    const options = nudgeOptions(content, rolled);
    expect(options.length).toBeGreaterThan(0);
    for (const option of options) {
      expect(eventsOf(play(rolled, [{ type: 'nudge', dir: option.dir }]).events, 'PawnMoved')[0]?.to).toBe(option.tileIndex);
    }
  });
});

describe('tide: swept by the flood', () => {
  it('a pawn on a shoal as the flood comes is carried to the 2nd dry tile ahead, which resolves (no fight after)', () => {
    const state = at(1, false);
    tideOf(state).step = FLOOD_STEP - 1;
    const { state: after, events } = turn(state, 2);
    const campfire = indexOf(after, 'heal_campfire');
    expect(eventsOf(events, 'PawnSwept')).toEqual([{ type: 'PawnSwept', from: 3, to: campfire }]);
    expect(after.position).toBe(campfire);
    const landed = eventsOf(events, 'TileLanded').map((e) => e.index);
    expect(landed).toEqual([3, campfire]);
    expect(events.findIndex((e) => e.type === 'PawnSwept')).toBeGreaterThan(events.findIndex((e) => e.type === 'TideTurned'));
    expect(after.phase).toBe('roll');
  });

  it('never carries the pawn onto or past the gate, and opens no bazaar', () => {
    expect(sweepTarget(content, at(15, true))).toBeNull();
    const state = at(12, true);
    expect(sweepTarget(content, state)).toBe(indexOf(state, 'bazaar'));
    const maps = (RAW_CONTENT.maps as Array<{ id: string; tide?: object }>).map((m) => (m.id === REACH ? { ...m, tide: { ...rule, sweptDryTiles: 5 } } : m));
    const far = contentWith({ maps });
    const s = createRun(far, 1, { mapId: REACH, startCharmOffer: false }).state;
    s.position = 12;
    tideOf(s).step = FLOOD_STEP;
    expect(sweepTarget(far, s)).toBe(14);
    const onBazaar = at(10, false);
    tideOf(onBazaar).step = FLOOD_STEP - 1;
    const { state: after, events } = turn(onBazaar, 2);
    expect(eventsOf(events, 'PawnSwept')[0]?.to).toBe(14);
    expect(eventsOf(events, 'ShopOpened')).toEqual([]);
    expect(after.phase).toBe('roll');
  });
});

describe('tide: tiles', () => {
  it('a Lantern Buoy holds the tide for the next 2 rolls, once per lap', () => {
    const state = at(indexOf(reach(), 'lantern_buoy') - 1, false);
    const { state: after, events } = turn(state, 1);
    const frozen = eventsOf(events, 'TideFrozen')[0];
    expect(frozen?.rolls).toBe(2);
    expect(tideOf(after).buoyUsed).toBe(true);
    // The roll that landed was the cycle's first ebb: the next two hold it, then the cycle runs on.
    expect(tideForecast(content, after, 6)).toEqual(['ebb', 'ebb', 'ebb', 'ebb', 'flood', 'flood']);
    expect(frozen?.forecast).toEqual(['ebb', 'ebb', 'ebb']);
    const again = { ...after, position: state.position };
    expect(eventsOf(turn(again, 1).events, 'TideFrozen')).toEqual([]);
    startLapTide(content, again, []);
    expect(tideOf(again).buoyUsed).toBe(false);
  });

  it('an Undertow Drain pays gold at ebb and drags the pawn back 1-3 dry tiles at flood (that tile resolves)', () => {
    const drain = indexOf(reach(), 'undertow_drain');
    const gold = effectOf('undertow_drain', 'undertow_drain').values[0];
    const ebb = turn(at(drain - 1, false), 1).events;
    expect(eventsOf(ebb, 'GoldChanged').filter((e) => e.reason === 'tile').map((e) => e.delta)).toEqual([gold]);
    const reached = new Set<number>();
    for (let seed = 1; seed <= 12; seed++) {
      const { state: after, events } = turn(at(drain - 1, true, seed), 1);
      const dragged = eventsOf(events, 'PawnDragged')[0];
      if (!dragged) throw new Error('no drag');
      expect(dragged.from).toBe(drain);
      expect([7, 5, 4]).toContain(dragged.to);
      reached.add(dragged.to);
      expect(eventsOf(events, 'TileLanded').map((e) => e.index)).toEqual([drain, dragged.to]);
      expect(after.position).toBe(dragged.to);
    }
    expect(reached.size).toBeGreaterThan(1);
    const flood = at(drain, true);
    expect(dragTarget(content, flood, drain, 2)).toBe(5);
    expect(dragTarget(content, flood, 2, 3)).toBe(1);
  });

  it('a Pearl Bed gives dust, an accessory a rarity up, or a clam bite (never lethal); under water it gives nothing', () => {
    const pearl = effectOf('pearl_bed', 'pearl_bed');
    const land = (state: RunState, roll: number): GameEvent[] => {
      const events: GameEvent[] = [];
      state.position = 3;
      landTideTile(content, state, rigged(roll), pearl, 1, 1, events);
      return events;
    };
    const dust = reach();
    expect(eventsOf(land(dust, 0), 'PearlBedResolved')[0]?.result).toEqual({ kind: 'dust', amount: pearl.values[0] });
    expect(dust.dust[pearl.dust]).toBe(pearl.values[0]);
    const item = reach();
    item.omen = 0.2;
    const dropped = eventsOf(land(item, pearl.dustChance + pearl.itemChance / 2), 'ItemDropped')[0];
    expect(dropped?.item.slot).toBe(pearl.itemSlot);
    expect(dropped?.item.rarity).toBe(liftRarity(omenLevel(content, item, 1), pearl.itemLift));
    const clam = reach();
    const front = formation(content, clam)[0];
    if (!front) throw new Error('no front');
    const result = eventsOf(land(clam, 0.999), 'PearlBedResolved')[0]?.result;
    const bite = Math.round((maxHp(content, clam, front) * pearl.clamPct) / 100);
    expect(result).toEqual({ kind: 'clam', uid: front.uid, damage: bite });
    const low = reach();
    const lowFront = formation(content, low)[0];
    if (lowFront) lowFront.hp = 1;
    expect(eventsOf(land(low, 0.999), 'PearlBedResolved')[0]?.result).toEqual({ kind: 'none' });
    expect(lowFront?.hp).toBe(1);
    const sunk = reach();
    tideOf(sunk).step = FLOOD_STEP;
    expect(eventsOf(land(sunk, 0), 'PearlBedResolved')[0]?.result).toEqual({ kind: 'none' });
  });
});

describe('tide: shoal finds and pity', () => {
  it('the shoal omen lifts a shoal drop at ebb only, and the landing drops exactly what the board showed', () => {
    const shoal = 6;
    const state = at(shoal - 3, false);
    state.dropOmen = 0;
    state.omen = 0.1;
    tideOf(state).omen = 0.01;
    const lifted = landingDrop(content, state, shoal, null);
    tideOf(state).omen = 0.99;
    const plain = landingDrop(content, state, shoal, null);
    expect(lifted && plain && liftRarity(plain.rarity, rule.shoalRaritySteps)).toBe(lifted?.rarity);
    tideOf(state).omen = 0.01;
    expect(landingDrop(content, state, shoal - 1, null)?.rarity).toBe(landingDrop(content, { ...state, tide: { ...tideOf(state), omen: 0.99 } }, shoal - 1, null)?.rarity);
    for (let seed = 1; seed <= 20; seed++) {
      let preview: string | null = null;
      const { events } = turn(at(shoal - 3, false, seed), 3, (s) => {
        s.dropOmen = 0;
        preview = omenRarity(content, s, landingIndex(content, s, 3), 3);
      });
      const drop = eventsOf(events, 'ItemDropped').find((e) => e.tileIndex === shoal);
      expect(drop?.item.rarity ?? null).toBe(preview);
    }
  });

  it('two laps in a row with no shoal landing make the next shoal landing at ebb a sure drop; landing uses it up', () => {
    const state = at(3, false);
    const events: GameEvent[] = [];
    startLapTide(content, state, events);
    expect(tideOf(state).pity).toBe(false);
    startLapTide(content, state, events);
    expect(tideOf(state).pity).toBe(true);
    expect(eventsOf(events, 'ShoalPity')).toHaveLength(1);
    state.dropOmen = 0.999;
    expect(landingDrop(content, state, 6, null)).not.toBeNull();
    expect(landingDrop(content, state, 5, null)?.plain ?? true).toBe(true);
    expect(landingDrop(content, { ...state, tide: { ...tideOf(state), step: FLOOD_STEP } }, 6, null)).toBeNull();
    noteLanding(content, state, 6);
    expect(tideOf(state).pity).toBe(false);
    const landed = at(3, false);
    startLapTide(content, landed, []);
    tideOf(landed).shoalLanded = true;
    startLapTide(content, landed, []);
    expect(tideOf(landed).pity).toBe(false);
  });

  it('keeps the run plain JSON', () => {
    const state = turn(at(1, true), 4).state;
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  });
});

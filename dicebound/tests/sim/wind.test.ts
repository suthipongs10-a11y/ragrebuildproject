import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { runLaps } from '../../src/sim/difficulty';
import { mapDef } from '../../src/sim/maps';
import { nudgeOptions } from '../../src/sim/nudge';
import { createRun } from '../../src/sim/run';
import type { GameEvent, RunState, Wind } from '../../src/sim/types';
import { landingIndex, moveSteps } from '../../src/sim/wind';
import { content, eventsOf, phaseActions, play } from './helpers';

const GALE = 'gale_road';
const rule = mapDef(content, GALE).wind;
if (!rule) throw new Error('gale_road needs a wind rule');

function gale(seed = 1): RunState {
  return createRun(content, seed, { mapId: GALE, startCharmOffer: false }).state;
}

/** A gale state in 'decide' with the pending roll and wind set (no special face, no crit). */
function decideWith(roll: number, wind: Wind, extra: Partial<RunState> = {}): RunState {
  const rolled = play(gale(), [{ type: 'roll' }]).state;
  return { ...rolled, ...extra, wind: { current: wind, forecast: 'tailwind' }, turnState: { ...rolled.turnState, roll, face: null, warp: false, crit: false, tileBoost: 1 } };
}

const vaneIndex = (state: RunState): number => state.board.findIndex((tile) => tile.tileId === 'wind_vane');

describe('wind (Gale Road)', () => {
  it('starts with a wind and a forecast, both announced', () => {
    const { state, events } = createRun(content, 7, { mapId: GALE });
    expect(state.map).toBe(GALE);
    expect(state.wind).not.toBeNull();
    expect(eventsOf(events, 'WindChanged')).toEqual([{ type: 'WindChanged', wind: state.wind?.current, forecast: state.wind?.forecast, source: 'lap' }]);
  });

  it('a tailwind adds its steps to the move, a headwind takes them away', () => {
    const tail = applyAction(content, decideWith(3, 'tailwind'), { type: 'move' });
    expect(eventsOf(tail.events, 'PawnMoved')[0]?.steps).toBe(3 + rule.tailwindSteps);
    const head = applyAction(content, decideWith(3, 'headwind'), { type: 'move' });
    expect(eventsOf(head.events, 'PawnMoved')[0]?.steps).toBe(3 + rule.headwindSteps);
  });

  it('a headwind never stops a move: it clamps at the minimum', () => {
    const { events } = applyAction(content, decideWith(content.rules.die.min, 'headwind'), { type: 'move' });
    expect(eventsOf(events, 'PawnMoved')[0]?.steps).toBe(rule.minSteps);
    expect(moveSteps(content, decideWith(1, 'headwind'), 1)).toBe(rule.minSteps);
  });

  it('combos and the roll history read the die value, not the steps walked', () => {
    const { state } = applyAction(content, decideWith(4, 'tailwind'), { type: 'move' });
    expect(state.rollHistory.slice(-1)).toEqual([4]);
  });

  it('a nudge shifts the die value first, then the wind applies, and its preview shows the real tile', () => {
    const state = decideWith(3, 'tailwind');
    const up = nudgeOptions(content, state).find((o) => o.dir === 1);
    expect(up?.tileIndex).toBe(landingIndex(content, state, 4));
    const { events, state: after } = applyAction(content, state, { type: 'nudge', dir: 1 });
    expect(eventsOf(events, 'PawnMoved')[0]?.steps).toBe(4 + rule.tailwindSteps);
    expect(after.position).toBe(up?.tileIndex);
  });

  it('a force die picks the die value; the wind still applies', () => {
    const state = decideWith(2, 'headwind', { forceDice: 1 });
    const { events } = applyAction(content, state, { type: 'forceDie', face: 5 });
    expect(eventsOf(events, 'PawnMoved')[0]?.steps).toBe(5 + rule.headwindSteps);
  });

  it('landing on a Wind Vane flips the wind and keeps the forecast', () => {
    const base = decideWith(3, 'tailwind');
    const at = vaneIndex(base);
    expect(at).toBeGreaterThan(0);
    // Stand so that a tailwind move of 3 ends on the vane.
    const state = { ...base, position: at - 3 - rule.tailwindSteps };
    const { state: after, events } = applyAction(content, state, { type: 'move' });
    expect(after.position).toBe(at);
    expect(after.wind).toEqual({ current: 'headwind', forecast: 'tailwind' });
    expect(eventsOf(events, 'WindChanged')).toEqual([{ type: 'WindChanged', wind: 'headwind', forecast: 'tailwind', source: 'vane' }]);
  });

  it('a 2-star vane adds a reroll, a 3-star vane also a nudge', () => {
    const base = decideWith(3, 'headwind');
    const at = vaneIndex(base);
    const landOn = (stars: number): { state: RunState; events: GameEvent[] } => {
      const board = base.board.map((tile, i) => (i === at ? { ...tile, stars } : tile));
      return applyAction(content, { ...base, board, position: at - 3 - rule.headwindSteps }, { type: 'move' });
    };
    const one = landOn(1);
    const two = landOn(2);
    const three = landOn(3);
    expect(two.state.rerollsLeft - one.state.rerollsLeft).toBe(1);
    expect(two.state.nudges - one.state.nudges).toBe(0);
    expect(three.state.rerollsLeft - one.state.rerollsLeft).toBe(1);
    expect(three.state.nudges - one.state.nudges).toBe(1);
    expect(one.state.wind?.current).toBe('tailwind');
  });

  it('each lap brings the wind its forecast promised, the same for the same seed', () => {
    const winds = (seed: number): GameEvent[] => {
      const seen: GameEvent[] = [];
      playRun(content, seed, smartBot, 12000, (events) => seen.push(...events.filter((e) => e.type === 'WindChanged')), { mapId: GALE });
      return seen;
    };
    const first = winds(3);
    expect(winds(3)).toEqual(first);
    const laps = eventsOf(first, 'WindChanged').filter((e) => e.source === 'lap');
    expect(laps.length).toBeGreaterThan(1);
    for (let i = 1; i < laps.length; i++) expect(laps[i]?.wind).toBe(laps[i - 1]?.forecast);
    // Different seeds do not all blow the same way.
    const opening = new Set(Array.from({ length: 20 }, (_, seed) => createRun(content, seed + 1, { mapId: GALE }).state.wind?.current));
    expect(opening.size).toBe(2);
  });

  it('plays its own laps, board and monsters, and only on Normal for now', () => {
    const state = gale();
    expect(runLaps(content, state)).toHaveLength(10);
    expect(runLaps(content, state)[0]?.gate.monsters).toEqual(['pit_boss']);
    expect(state.board.filter((tile) => tile.tileId === 'wind_vane')).toHaveLength(2);
    expect(state.enemies.every((e) => content.monsters[e.monsterId]?.act === 1)).toBe(true);
    expect(() => createRun(content, 1, { mapId: GALE, difficulty: 'hard' })).toThrow();
  });
});

describe('the original map is untouched by wind', () => {
  it('a default run is on the first map, with no wind and no wind event', () => {
    const { state, events } = createRun(content, 5);
    expect(state.map).toBe(content.maps.order[0]);
    expect(state.wind).toBeNull();
    expect(eventsOf(events, 'WindChanged')).toEqual([]);
    expect(createRun(content, 5, { mapId: state.map })).toEqual({ state, events });
  });

  it('moves exactly by the roll and never sees a Wind Vane', () => {
    const rolled = play(createRun(content, 2, { startCharmOffer: false }).state, [{ type: 'roll' }]).state;
    const roll = rolled.turnState.roll ?? 0;
    expect(moveSteps(content, rolled, roll)).toBe(roll);
    const { events } = applyAction(content, rolled, { type: 'move' });
    expect(eventsOf(events, 'PawnMoved')[0]?.steps).toBe(roll);
    expect(rolled.board.some((tile) => tile.tileId === 'wind_vane')).toBe(false);
  });

  it('a whole bot run never blows a wind', () => {
    let winds = 0;
    playRun(content, 9, smartBot, 12000, (events) => (winds += eventsOf(events, 'WindChanged').length));
    expect(winds).toBe(0);
    expect(phaseActions(createRun(content, 9, { startCharmOffer: false }).state)).toEqual([{ type: 'roll' }]);
  });
});

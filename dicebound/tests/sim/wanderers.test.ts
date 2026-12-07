import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import { actWanderers, stepOffFlood } from '../../src/sim/wanderAct';
import { planIntent, spawnWanderers } from '../../src/sim/wanderers';
import { ringDist } from '../../src/sim/roamerBoard';
import type { WandererIntent, WandererState } from '../../src/sim/roamerTypes';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, putWanderer, roamersWith, start } from './helpers';

const noBounty = roamersWith({ bounty: { enabled: false } });
const W = content.wanderers;

const put = putWanderer;

/** Plans `w` with the pawn where it stands, then (optionally after the pawn moves to `pawnTo`) lets every wanderer act. */
function planAndAct(state: RunState, w: WandererState, pawnTo?: number): { intent: WandererIntent; events: GameEvent[] } {
  w.intent = planIntent(content, state, createRng(7), w);
  const intent = structuredClone(w.intent);
  if (pawnTo !== undefined) state.position = pawnTo;
  const events: GameEvent[] = [];
  actWanderers(content, state, events);
  return { intent, events };
}

const at = (pawn: number, map?: string): RunState => ({ ...(map ? createRun(noBounty, 1, { mapId: map, startCharmOffer: false }).state : start(1, noBounty)), position: pawn });

describe('wanderers: appearing', () => {
  const always = roamersWith({
    bounty: { enabled: false },
    wanderers: { mossbell: { minLap: 1, spawnChancePct: 100 }, tollgnaw: { minLap: 1, spawnChancePct: 100 }, glimmerhare: { minLap: 1, spawnChancePct: 100 } },
  });

  it('none on lap 1 as shipped (they come from lap 2 and 3)', () => {
    for (let seed = 1; seed <= 10; seed++) expect(createRun(content, seed, { startCharmOffer: false }).state.wanderers).toEqual([]);
  });

  it('spawn on open tiles at least minSpawnDistance from the pawn (the hare in the far half), and show an intent', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { state, events } = createRun(always, seed, { startCharmOffer: false });
      expect(state.wanderers.map((w) => w.id).sort()).toEqual(['glimmerhare', 'mossbell', 'tollgnaw']);
      expect(new Set(state.wanderers.map((w) => w.tile)).size).toBe(3);
      for (const w of state.wanderers) {
        expect(w.tile).not.toBe(0);
        expect(ringDist(state, w.tile, state.position)).toBeGreaterThanOrEqual(w.id === 'glimmerhare' ? state.board.length / 4 : W.minSpawnDistance);
      }
      expect(eventsOf(events, 'WandererSpawned')).toHaveLength(3);
      expect(eventsOf(events, 'WandererIntent').map((e) => e.id).sort()).toEqual(['glimmerhare', 'mossbell', 'tollgnaw']);
      expect(state.hareLap).toBe(1);
    }
  });

  it('never on a frozen tile; Tollgnaw not when gold is short; the hare not within its cooldown', () => {
    const state = start(3, always);
    state.wanderers = [];
    state.board.forEach((tile, i) => {
      if (i !== 5 && i !== 9 && i !== 11) tile.frost = 'frozen';
    });
    spawnWanderers(always, state, createRng(4), []);
    for (const w of state.wanderers) expect([5, 9, 11]).toContain(w.tile);
    const poor: RunState = { ...start(3, always), wanderers: [], gold: W.tollgnaw.minPlayerGold - 1 };
    spawnWanderers(always, poor, createRng(4), []);
    expect(poor.wanderers.map((w) => w.id)).not.toContain('tollgnaw');
    const recent: RunState = { ...start(3, always), wanderers: [], lap: 5, hareLap: 5 - W.glimmerhare.cooldownLaps };
    spawnWanderers(always, recent, createRng(4), []);
    expect(recent.wanderers.map((w) => w.id)).not.toContain('glimmerhare');
  });
});

describe('Mossbell: moving', () => {
  it('steps clockwise and rests every restEvery-th turn', () => {
    const state = at(0);
    const w = put(state, 'mossbell', 5);
    expect(planAndAct(state, w).intent).toEqual({ kind: 'move', dir: 1, steps: 1, path: [6] });
    expect(w.tile).toBe(6);
    w.age = W.mossbell.restEvery - 1;
    const { intent, events } = planAndAct(state, w);
    expect(intent.kind).toBe('rest');
    expect(eventsOf(events, 'WandererIdled')[0]).toMatchObject({ id: 'mossbell', kind: 'rest' });
  });

  it('keeps a tile away from the pawn: waits when shown, blocked when the pawn came close', () => {
    const state = at(7);
    expect(planAndAct(state, put(state, 'mossbell', 5)).intent.kind).toBe('wait');
    const moved = at(0);
    const w = put(moved, 'mossbell', 5);
    const { events } = planAndAct(moved, w, 7);
    expect(w.tile).toBe(5);
    expect(eventsOf(events, 'WandererBlocked')[0]).toMatchObject({ at: 6, reason: 'pawn' });
  });

  it('is stopped by a frozen tile, another wanderer, the gate and a flooded shoal', () => {
    const frozen = at(0);
    frozen.board[6]!.frost = 'frozen';
    const w1 = put(frozen, 'mossbell', 5);
    w1.intent = { kind: 'move', dir: 1, steps: 1, path: [6] };
    const e1: GameEvent[] = [];
    actWanderers(content, frozen, e1);
    expect(eventsOf(e1, 'WandererBlocked')[0]?.reason).toBe('frozen');

    const taken = at(0);
    put(taken, 'tollgnaw', 6, { intent: { kind: 'sniff', dir: 1, steps: 0, path: [] } });
    const w2 = put(taken, 'mossbell', 5, { intent: { kind: 'move', dir: 1, steps: 1, path: [6] } });
    const e2: GameEvent[] = [];
    actWanderers(content, taken, e2);
    expect([w2.tile, eventsOf(e2, 'WandererBlocked')[0]?.reason]).toEqual([5, 'occupied']);

    const gate = at(4);
    const w3 = put(gate, 'mossbell', 15, { intent: { kind: 'move', dir: 1, steps: 1, path: [0] } });
    const e3: GameEvent[] = [];
    actWanderers(content, gate, e3);
    expect([w3.tile, eventsOf(e3, 'WandererBlocked')[0]?.reason]).toEqual([15, 'gate']);

    const flood = { ...at(0, 'ebbing_reach') };
    flood.tide = { ...flood.tide!, step: 3 };
    const w4 = put(flood, 'mossbell', 5, { intent: { kind: 'move', dir: 1, steps: 1, path: [6] } });
    const e4: GameEvent[] = [];
    actWanderers(content, flood, e4);
    expect([w4.tile, eventsOf(e4, 'WandererBlocked')[0]?.reason]).toEqual([5, 'flooded']);
  });

  it('steps off a tile the flood covers, to the next dry tile clockwise', () => {
    const flood = { ...at(0, 'ebbing_reach') };
    flood.tide = { ...flood.tide!, step: 3 };
    const w = put(flood, 'mossbell', 6);
    const events: GameEvent[] = [];
    stepOffFlood(content, flood, events);
    expect(w.tile).toBe(7);
    expect(eventsOf(events, 'WandererMoved')[0]).toMatchObject({ cause: 'tide', from: 6, to: 7 });
  });

  it('leaves after maxTurns, after maxVisits visits, and before the gate', () => {
    for (const [patch, pawn, reason] of [[{ age: W.mossbell.maxTurns - 1 }, 0, 'timeout'], [{ visits: W.mossbell.maxVisits }, 0, 'visits'], [{}, 12, 'gate']] as const) {
      const state = at(pawn);
      const w = put(state, 'mossbell', 5, patch);
      const { intent, events } = planAndAct(state, w);
      expect(intent.kind).toBe('leaving');
      expect(eventsOf(events, 'WandererLeft')[0]?.reason).toBe(reason);
      expect(state.wanderers).toEqual([]);
    }
  });
});

describe('Tollgnaw: hunting', () => {
  it('hunts along the shorter arc, counter-clockwise on a tie, crossing the gate', () => {
    expect(planIntent(content, at(0), createRng(1), put(at(0), 'tollgnaw', 10)).path).toEqual([11, 12]);
    expect(planIntent(content, at(0), createRng(1), put(at(0), 'tollgnaw', 4)).path).toEqual([3, 2]);
    expect(planIntent(content, at(0), createRng(1), put(at(0), 'tollgnaw', 8)).path).toEqual([7, 6]);
    expect(planIntent(content, at(1), createRng(1), put(at(1), 'tollgnaw', 15)).path).toEqual([0, 1]);
  });

  it('walks onto the pawn: steals stealPct (at least stealMin, at most stealMax), hops away and rests', () => {
    for (const [gold, stolen] of [[30, W.tollgnaw.stealMin], [400, W.tollgnaw.stealMax], [3, 3]] as const) {
      const state = { ...at(2), gold };
      const w = put(state, 'tollgnaw', 4);
      const { events } = planAndAct(state, w);
      expect(eventsOf(events, 'TollgnawStole')[0]).toMatchObject({ tile: 2, gold: stolen, sackTotal: stolen });
      expect(state.gold).toBe(gold - stolen);
      expect(eventsOf(events, 'WandererMoved').at(-1)).toMatchObject({ cause: 'flee', from: 2, to: 2 + W.tollgnaw.fleeSteps });
      expect(planIntent(content, state, createRng(1), w).kind).toBe('rest');
    }
  });

  it('sniffs every sniffEvery-th turn, swims through flooded shoals, and escapes with its sack', () => {
    const state = at(0);
    expect(planIntent(content, state, createRng(1), put(state, 'tollgnaw', 8, { age: W.tollgnaw.sniffEvery - 1 })).kind).toBe('sniff');
    const flood = { ...at(4, 'ebbing_reach'), nudges: 0 };
    flood.tide = { ...flood.tide!, step: 3 };
    expect(planIntent(content, flood, createRng(1), put(flood, 'tollgnaw', 2)).path).toEqual([3, 4]);
    const old = at(0);
    const w = put(old, 'tollgnaw', 8, { age: W.tollgnaw.maxTurns - 1, sack: 17 });
    const { intent, events } = planAndAct(old, w);
    expect(intent.kind).toBe('escaping');
    expect(eventsOf(events, 'WandererLeft')[0]).toMatchObject({ reason: 'escaped', goldLost: 17 });
  });

  it('never stays for a gate fight: it escapes on the turn the pawn crosses the gate, as does Mossbell; the hare hides', () => {
    const state = at(2);
    state.turnState = { ...state.turnState, passedGate: true };
    put(state, 'tollgnaw', 8, { sack: 5, intent: { kind: 'move', dir: -1, steps: 2, path: [7, 6] } });
    put(state, 'mossbell', 11);
    const hare = put(state, 'glimmerhare', 13, { age: 2 });
    const events: GameEvent[] = [];
    actWanderers(content, state, events);
    expect(eventsOf(events, 'WandererLeft').map((e) => [e.id, e.reason, e.goldLost])).toEqual([['tollgnaw', 'escaped', 5], ['mossbell', 'gate', 0]]);
    expect(eventsOf(events, 'WandererIdled')[0]).toMatchObject({ id: 'glimmerhare', kind: 'hidden' });
    expect(hare.age).toBe(2);
  });
});

describe('Glimmerhare: fleeing', () => {
  it('hops 1-3 clockwise when the pawn is within fleeRange behind, otherwise sits still', () => {
    for (let seed = 1; seed <= 10; seed++) {
      const state = at(0);
      const intent = planIntent(content, state, createRng(seed), put(state, 'glimmerhare', 4));
      expect(intent.kind).toBe('move');
      expect(intent.steps).toBeGreaterThanOrEqual(W.glimmerhare.fleeStepsMin);
      expect(intent.steps).toBeLessThanOrEqual(W.glimmerhare.fleeStepsMax);
      expect(intent.path[0]).toBe(5);
    }
    const far = at(0);
    expect(planIntent(content, far, createRng(1), put(far, 'glimmerhare', 4 + W.glimmerhare.fleeRange)).kind).toBe('wait');
  });

  it('never moves onto the pawn, and fades on its last turn', () => {
    const state = at(0);
    const w = put(state, 'glimmerhare', 3, { intent: { kind: 'move', dir: 1, steps: 3, path: [4, 5, 6] } });
    state.position = 5;
    const events: GameEvent[] = [];
    actWanderers(content, state, events);
    expect(w.tile).toBe(4);
    expect(eventsOf(events, 'WandererBlocked')[0]).toMatchObject({ at: 5, reason: 'pawn' });
    const old = at(0);
    const { intent, events: gone } = planAndAct(old, put(old, 'glimmerhare', 10, { age: W.glimmerhare.maxTurns - 1 }));
    expect(intent.kind).toBe('fading');
    expect(eventsOf(gone, 'WandererLeft')[0]?.reason).toBe('faded');
  });
});

import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { bountyReward, growBounty, placeBounty, slideBounty } from '../../src/sim/bounty';
import { createRun } from '../../src/sim/run';
import type { Rng } from '../../src/sim/rng';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, forceMove, noRoamers, play, roamersWith, start } from './helpers';

/** An rng that always draws the lowest value: placement lands exactly placeMinDist ahead. */
const lowest: Rng = { next: () => 0, int: (min) => min, getState: () => ({ seed: 0, s: 0 }) };
const MIN = content.bounty.placeMinDist;
const GATE = 0;
const noWanderers = roamersWith({ wanderers: { enabled: false } });

function withBounty(state: RunState, tile: number, stacks = 0): RunState {
  return { ...state, bounty: { tile, stacks, sinceTurn: state.turn } };
}

const lapRowDust = (lap: number): number => content.bounty.byLap.filter((row) => row.lap <= lap).pop()!.dust;

describe('Gadabout Purse: placement', () => {
  it('appears at run start placeMinDist..placeMaxDist tiles ahead of the pawn, and only when switched on', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { state, events } = createRun(content, seed, { startCharmOffer: false });
      const placed = eventsOf(events, 'BountyPlaced')[0];
      expect(placed?.reason).toBe('start');
      expect(state.bounty?.tile).toBe(placed?.tile);
      expect(state.bounty?.tile).toBeGreaterThanOrEqual(MIN);
      expect(state.bounty?.tile).toBeLessThanOrEqual(content.bounty.placeMaxDist);
      expect(placed?.turnsLeft).toBe(content.bounty.expireTurns);
    }
    const off = createRun(noRoamers(), 3, { startCharmOffer: false });
    expect(off.state.bounty).toBeNull();
    expect(eventsOf(off.events, 'BountyPlaced')).toEqual([]);
  });

  it('steps past the gate, the pawn, frozen tiles, flooded shoals and wanderers', () => {
    const state = start(1, noWanderers);
    // From the pawn on tile 12, placeMinDist ahead wraps onto the gate: the next tile is taken.
    const nearGate = { ...structuredClone(state), position: state.board.length - MIN };
    placeBounty(content, nearGate, lowest, 'claim', true, []);
    expect(nearGate.bounty?.tile).toBe(GATE + 1);
    const blocked = structuredClone(state);
    blocked.board[MIN] = { ...blocked.board[MIN]!, frost: 'frozen' };
    blocked.wanderers = [{ id: 'mossbell', tile: MIN + 1, age: 0, intent: { kind: 'wait', dir: 1, steps: 0, path: [] }, visits: 0, sack: 0, rest: 0, sprig: false }];
    placeBounty(content, blocked, lowest, 'expire', true, []);
    expect(blocked.bounty?.tile).toBe(MIN + 2);
  });

  it('never lands on a shoal under the flood (Ebbing Reach)', () => {
    const reach = createRun(content, 2, { mapId: 'ebbing_reach', startCharmOffer: false }).state;
    // Pawn on 2: placeMinDist (4) ahead is 6, a shoal; at flood it is skipped.
    const flood = { ...structuredClone(reach), position: 2, tide: { ...reach.tide!, step: 3 } };
    placeBounty(content, flood, lowest, 'claim', true, []);
    expect(flood.bounty?.tile).toBe(7);
  });
});

describe('Gadabout Purse: growth and expiry', () => {
  it('gains a stack each unclaimed turn (capped), pays dustPerStack more dust each, and moves on after expireTurns', () => {
    const { growth, expireTurns } = content.bounty;
    const state = withBounty(start(1, noWanderers), 9);
    const base = bountyReward(content, state, state.bounty!);
    const events: GameEvent[] = [];
    for (let turn = 1; turn < expireTurns; turn++) {
      growBounty(content, state, lowest, events);
      state.turn++;
    }
    const grew = eventsOf(events, 'BountyGrew');
    expect(grew.map((e) => e.stacks)).toEqual(Array.from({ length: expireTurns - 1 }, (_, i) => Math.min(growth.maxStacks, i + 1)));
    expect(grew.at(-1)?.reward.dust).toBe(base.dust + growth.maxStacks * growth.dustPerStack);
    expect(grew.at(-1)?.reward.gold).toBe(base.gold);
    expect(grew.at(-1)?.reward.rerolls).toBe(base.rerolls);
    expect(grew.map((e) => e.turnsLeft)).toEqual(Array.from({ length: expireTurns - 1 }, (_, i) => expireTurns - 1 - i));
    growBounty(content, state, lowest, events);
    const moved = eventsOf(events, 'BountyPlaced').at(-1);
    expect(moved).toMatchObject({ reason: 'expire', fromTile: 9, stacks: 0 });
    expect(state.bounty?.stacks).toBe(0);
    expect(state.bounty?.sinceTurn).toBe(state.turn + 1);
  });

  it('does not grow on the turn it was placed', () => {
    const state = start(1, noWanderers);
    state.bounty = { tile: 9, stacks: 0, sinceTurn: state.turn + 1 };
    const events: GameEvent[] = [];
    growBounty(content, state, lowest, events);
    expect(events).toEqual([]);
  });
});

describe('Gadabout Purse: claims', () => {
  it('pays in full for a move as rolled, then places a new purse with no stacks', () => {
    const rolled = applyAction(noWanderers, withBounty(start(4, noWanderers), 0, 2), { type: 'roll' }).state;
    const roll = rolled.turnState.roll!;
    const state = { ...rolled, bounty: { tile: roll, stacks: 2, sinceTurn: 1 } };
    const reward = bountyReward(content, state, state.bounty);
    const { events, state: after } = play(state, [{ type: 'move' }], noWanderers);
    const claim = eventsOf(events, 'BountyClaimed')[0];
    expect(claim).toMatchObject({ tile: roll, via: 'roll', tarnished: false, wind: false, reward });
    expect(reward).toMatchObject({ gold: 0, rerolls: 1 });
    expect(reward.dust).toBe(lapRowDust(state.lap) + 2 * content.bounty.growth.dustPerStack);
    expect(eventsOf(events, 'GoldChanged').some((e) => e.reason === 'bounty')).toBe(false);
    expect(eventsOf(events, 'RerollsChanged')).toEqual([{ type: 'RerollsChanged', delta: 1, total: rolled.rerollsLeft + 1 }]);
    expect(after.rerollsLeft).toBe(rolled.rerollsLeft + 1);
    expect(eventsOf(events, 'BountyPlaced').at(-1)?.reason).toBe('claim');
    expect(after.bounty?.tile).not.toBe(roll);
  });

  it('is tarnished by a force die: no reroll, dust at force.dustPct', () => {
    const state = { ...start(1, noWanderers), lap: 4, bounty: { tile: 5, stacks: 1, sinceTurn: 1 } };
    const full = bountyReward(content, state, state.bounty);
    const { events } = forceMove(state, 5, noWanderers);
    const claim = eventsOf(events, 'BountyClaimed')[0];
    expect(claim?.tarnished).toBe(true);
    expect(claim?.via).toBe('force');
    expect(claim?.reward.gold).toBe(Math.floor((full.gold * content.bounty.force.goldPct) / 100));
    expect(claim?.reward.dust).toBe(Math.floor((full.dust * content.bounty.force.dustPct) / 100));
    expect(full.rerolls).toBe(1);
    expect(claim?.reward.rerolls).toBe(0);
    expect(eventsOf(events, 'RerollsChanged')).toEqual([]);
    expect(eventsOf(events, 'DustGained').find((e) => e.source === 'bounty')?.amount).toBe(claim?.reward.dust);
  });

  it('keeps the reroll when the claiming move passes the gate (the new lap adds it to its allowance)', () => {
    const rolled = applyAction(noWanderers, start(3, noWanderers), { type: 'roll' }).state;
    const state: RunState = { ...rolled, position: rolled.board.length - 2, bounty: { tile: 1, stacks: 0, sinceTurn: 1 }, turnState: { ...rolled.turnState, roll: 3, crit: false, tileBoost: 1 } };
    const { events, state: after } = play(state, [{ type: 'move' }], noWanderers);
    expect(eventsOf(events, 'BountyClaimed')[0]).toMatchObject({ tile: 1, via: 'roll', reward: { rerolls: 1 } });
    expect(eventsOf(events, 'LapStarted')).toHaveLength(1);
    expect(after.lap).toBe(2);
    expect(after.rerollsLeft).toBe(content.rules.rerollsPerLap + 1);
  });

  it('is not doubled by a crit six', () => {
    const rolled = applyAction(noWanderers, start(2, noWanderers), { type: 'roll' }).state;
    const state: RunState = { ...rolled, bounty: { tile: 6, stacks: 0, sinceTurn: 1 }, turnState: { ...rolled.turnState, roll: 6, crit: true, tileBoost: 2 } };
    const { events } = play(state, [{ type: 'move' }], noWanderers);
    expect(eventsOf(events, 'BountyClaimed')[0]?.reward).toEqual(bountyReward(content, state, state.bounty!));
  });

  it('says which faces reach it after a roll', () => {
    const state = withBounty(start(1, noWanderers), 3);
    const { events } = play(state, [{ type: 'roll' }], noWanderers);
    expect(eventsOf(events, 'BountyReach')[0]).toMatchObject({ tile: 3, claimFaces: [3], forceable: true });
  });

  it('is not claimed by passing over it', () => {
    const { events, state } = forceMove(withBounty(start(1, noWanderers), 2), 4, noWanderers);
    expect(eventsOf(events, 'BountyClaimed')).toEqual([]);
    expect(state.bounty?.tile).toBe(2);
  });

  it('is claimed when the Gale wind carries the move onto it', () => {
    const gale = createRun(noWanderers, 5, { mapId: 'gale_road', startCharmOffer: false }).state;
    const state = { ...gale, wind: { current: 'tailwind' as const, forecast: 'tailwind' as const }, bounty: { tile: 4, stacks: 0, sinceTurn: 1 } };
    const { events } = forceMove(state, 3, noWanderers);
    expect(eventsOf(events, 'BountyClaimed')[0]).toMatchObject({ tile: 4, wind: true });
  });
});

describe('Gadabout Purse: frost and tide', () => {
  it('slides forward off a tile that froze, keeping its stacks', () => {
    const state = { ...start(1, noWanderers), bounty: { tile: 5, stacks: 3, sinceTurn: 1 } };
    state.board[5] = { ...state.board[5]!, frost: 'frozen' };
    state.board[6] = { ...state.board[6]!, frost: 'frozen' };
    const events: GameEvent[] = [];
    slideBounty(content, state, events);
    expect(eventsOf(events, 'BountyPlaced')[0]).toMatchObject({ reason: 'freeze', fromTile: 5, tile: 7, path: [6, 7], stacks: 3 });
  });

  it('drifts off a flooded shoal, and a tide sweep onto it does not claim it', () => {
    const reach = createRun(noWanderers, 3, { mapId: 'ebbing_reach', startCharmOffer: false }).state;
    // The flood comes after this turn: the pawn lands on shoal 3 and is swept on.
    const before = { ...reach, tide: { ...reach.tide!, step: 2 }, bounty: null };
    const swept = eventsOf(forceMove(before, 3, noWanderers).events, 'PawnSwept')[0];
    expect(swept?.from).toBe(3);
    const target = swept!.to;
    const { events, state } = forceMove({ ...before, bounty: { tile: target, stacks: 0, sinceTurn: 1 } }, 3, noWanderers);
    expect(eventsOf(events, 'PawnSwept')[0]?.to).toBe(target);
    expect(eventsOf(events, 'BountyClaimed')).toEqual([]);
    expect(state.bounty?.tile).toBe(target);
    const onShoal = { ...structuredClone(state), position: 0, bounty: { tile: 6, stacks: 1, sinceTurn: 1 } };
    const drift: GameEvent[] = [];
    slideBounty(content, onShoal, drift);
    expect(eventsOf(drift, 'BountyPlaced')[0]).toMatchObject({ reason: 'tide', fromTile: 6, tile: 7, stacks: 1 });
  });
});

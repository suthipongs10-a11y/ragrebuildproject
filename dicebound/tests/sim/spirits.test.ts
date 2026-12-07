import { describe, expect, it } from 'vitest';
import type { Content } from '../../src/data/content';
import { applyAction } from '../../src/sim/apply';
import { spiritChance, spiritsOf } from '../../src/sim/spirits';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, play, spiritsWith, start } from './helpers';

const ALWAYS = { basePct: 100, perLapPct: 0, pityPct: 15, capPct: 100 };
const NEVER = { basePct: 0, perLapPct: 0, pityPct: 15, capPct: 0 };
const always = spiritsWith({ triple: { chance: ALWAYS }, straight: { chance: ALWAYS } }, true);
const never = spiritsWith({ triple: { chance: NEVER }, straight: { chance: NEVER } }, true);
const quietOff = spiritsWith({ enabled: false }, true);
const S = content.spirits;

/** A run that has rolled `value` (searched over seeds), still deciding. */
function rolled(value: number, using: Content): RunState {
  for (let seed = 1; seed < 500; seed++) {
    const state = applyAction(using, start(seed, using), { type: 'roll' }).state;
    if (state.turnState.roll === value) return state;
  }
  throw new Error(`no seed rolls ${value}`);
}

/** Moves with the rolled `value` after a planted history. */
function moveAfter(history: number[], value: number, using: Content, patch: Partial<RunState> = {}): { state: RunState; events: GameEvent[] } {
  return play({ ...rolled(value, using), rollHistory: history, ...patch }, [{ type: 'move' }], using);
}

/** Moves with a force die showing `face` after a planted history. */
function forceAfter(history: number[], face: number, using: Content, patch: Partial<RunState> = {}): { state: RunState; events: GameEvent[] } {
  const state = { ...rolled(1, using), rollHistory: history, forceDice: 1, ...patch };
  return play(state, [{ type: 'forceDie', face }], using);
}

describe('spirit chance', () => {
  it('adds the lap and the pity to the base, caps it, then applies the chasing multiplier', () => {
    const t = S.triple.chance;
    expect(spiritChance(content, 'triple', 1, 0, 'roll').finalChance).toBe(t.basePct);
    expect(spiritChance(content, 'triple', 4, 0, 'roll').finalChance).toBe(t.basePct + 3 * t.perLapPct);
    expect(spiritChance(content, 'triple', 1, 30, 'reroll').finalChance).toBe(t.basePct + 30);
    expect(spiritChance(content, 'triple', 10, 90, 'roll').finalChance).toBe(t.capPct);
    expect(spiritChance(content, 'triple', 1, 0, 'nudge').finalChance).toBeCloseTo(t.basePct * S.chasing.nudge.chanceMult);
    expect(spiritChance(content, 'triple', 10, 90, 'force').finalChance).toBeCloseTo(t.capPct * S.chasing.force.chanceMult);
    expect(spiritChance(content, 'straight', 1, 0, 'roll').finalChance).toBe(S.straight.chance.basePct);
    expect(spiritChance(content, 'straight', 10, 90, 'roll').finalChance).toBe(S.straight.chance.capPct);
  });

  it('a miss banks pity (halved when nudged, none when forced); an appearance resets it', () => {
    const pityGain = S.triple.chance.pityPct;
    const roll = moveAfter([3, 3], 3, never);
    expect(spiritsOf(never, roll.state).pity.triple).toBe(pityGain);
    expect(eventsOf(roll.events, 'SpiritCheck')[0]).toMatchObject({ spiritId: 'spirit_triple', appeared: false, pityBefore: 0, pityAfter: pityGain, completedBy: 'roll' });
    const nudged = play({ ...rolled(3, never), rollHistory: [4, 4], nudges: 1 }, [{ type: 'nudge', dir: 1 }], never);
    expect(eventsOf(nudged.events, 'SpiritCheck')[0]).toMatchObject({ completedBy: 'nudge', mult: S.chasing.nudge.chanceMult, pityAfter: pityGain * S.chasing.nudge.pityMult });
    const forced = forceAfter([3, 3], 3, never, { spirits: { ...spiritsOf(never, rolled(1, never)), pity: { triple: 30, straight: 0 } } });
    expect(eventsOf(forced.events, 'SpiritCheck')[0]).toMatchObject({ completedBy: 'force', pityBefore: 30, pityAfter: 30, mult: S.chasing.force.chanceMult });
    const hit = moveAfter([3, 3], 3, always, { spirits: { ...spiritsOf(always, rolled(1, always)), pity: { triple: 30, straight: 12 } } });
    expect(hit.state.spirits?.pity).toEqual({ triple: 0, straight: 12 });
  });
});

describe('combo payouts with spirits', () => {
  it('triple with a spirit: +gold, Moggin, no random skill level, then his blessings', () => {
    const { state, events } = moveAfter([2, 2], 2, always);
    const types = events.map((e) => e.type);
    expect(types.slice(types.indexOf('RollCombo'), types.indexOf('RollCombo') + 2)).toEqual(['RollCombo', 'ComboFanfare']);
    expect(eventsOf(events, 'ComboFanfare')[0]).toMatchObject({ kind: 'triple', intensity: S.fanfare.triple, lap: 1 });
    expect(eventsOf(events, 'SkillLevelUp')).toEqual([]);
    expect(eventsOf(events, 'SpiritArrived')[0]).toMatchObject({ spiritId: 'spirit_triple', lineKey: S.triple.lineKey });
    expect(eventsOf(events, 'ComboResolved')[0]).toMatchObject({ kind: 'triple', dice: [2, 2, 2], gold: content.rules.rollCombos.tripleGold, skillClass: null, charmed: false, completedBy: 'roll' });
    expect(state.phase).toBe('gift');
    expect(state.giftSource).toBe('spirit_triple');
    expect(state.giftOffer).toHaveLength(S.triple.offer);
    expect(eventsOf(events, 'GiftOffered')[0]).toMatchObject({ source: 'spirit_triple', picks: 1 });
    // The offer opens after the landing.
    expect(types.indexOf('GiftOffered')).toBeGreaterThan(types.indexOf('TileLanded'));
    const picked = play(state, [{ type: 'chooseReward', index: 0 }], always);
    expect(eventsOf(picked.events, 'SpiritBlessingGranted')[0]).toMatchObject({ spiritId: 'spirit_triple' });
    expect(eventsOf(picked.events, 'SpiritDeparted')).toEqual([{ type: 'SpiritDeparted', spiritId: 'spirit_triple' }]);
    expect(picked.state.phase).not.toBe('gift');
    expect(picked.state.giftSource).toBeNull();
  });

  it('triple without a spirit keeps the random skill level', () => {
    const { events } = moveAfter([2, 2], 2, never);
    const level = eventsOf(events, 'SkillLevelUp')[0];
    expect(level).toMatchObject({ source: 'triple' });
    expect(eventsOf(events, 'ComboResolved')[0]?.skillClass).toBe(level?.unitId);
    expect(eventsOf(events, 'SpiritArrived')).toEqual([]);
  });

  it('straight keeps its shield and adds Laddermere on top; the direction is told', () => {
    const up = moveAfter([2, 3], 4, always, { gold: 1000 });
    expect(eventsOf(up.events, 'TeamShielded')).toHaveLength(1);
    expect(eventsOf(up.events, 'ComboResolved')[0]).toMatchObject({ kind: 'straight', direction: 'up', shieldPct: content.rules.rollCombos.straightShieldShare * 100 });
    expect(up.state.giftSource).toBe('spirit_straight');
    const down = moveAfter([4, 3], 2, never);
    expect(eventsOf(down.events, 'ComboResolved')[0]).toMatchObject({ direction: 'down' });
  });

  it('a natural 6-6-6 brings Auntie: triple gold, pot share, 4 blessings, no skill level', () => {
    const before = { ...rolled(6, never), jackpot: 200 };
    const { state, events } = play({ ...before, rollHistory: [6, 6] }, [{ type: 'move' }], never);
    const share = S.jackpot.potSharePct[0] ?? 0;
    expect(eventsOf(events, 'ComboFanfare')[0]).toMatchObject({ kind: 'jackpot', intensity: S.fanfare.jackpot });
    expect(eventsOf(events, 'JackpotPaid')).toEqual([{ type: 'JackpotPaid', amount: 100, share, potBefore: 200, potAfter: 100, forced: false }]);
    expect(eventsOf(events, 'GoldChanged').map((e) => e.reason)).toEqual(expect.arrayContaining(['tile', 'jackpot']));
    expect(eventsOf(events, 'SpiritCheck')[0]).toMatchObject({ spiritId: 'spirit_jackpot', appeared: true, roll: null });
    expect(eventsOf(events, 'SkillLevelUp')).toEqual([]);
    expect(state.jackpot).toBe(100);
    expect(state.giftSource).toBe('spirit_jackpot');
    expect(state.giftOffer).toHaveLength(S.jackpotSpirit.offer);
  });

  it('a forced 6-6-6 halves the pot share and only rolls for Moggin at the force multiplier', () => {
    const { events } = forceAfter([6, 6], 6, never, { jackpot: 200 });
    const share = (S.jackpot.potSharePct[0] ?? 0) * S.jackpot.forcedShareMult;
    expect(eventsOf(events, 'JackpotPaid')[0]).toMatchObject({ amount: 50, share, forced: true });
    expect(eventsOf(events, 'SpiritCheck')).toHaveLength(1);
    expect(eventsOf(events, 'SpiritCheck')[0]).toMatchObject({ spiritId: 'spirit_triple', mult: S.chasing.force.chanceMult });
    expect(eventsOf(events, 'SkillLevelUp')).toHaveLength(1);
  });

  it('a charmed pair rung as a triple pays in full but brings no spirit and leaves pity alone', () => {
    const { state, events } = moveAfter([3], 3, always, { charms: ['echo_bell'] });
    expect(eventsOf(events, 'RollCombo')[0]?.kind).toBe('triple');
    expect(eventsOf(events, 'ComboResolved')[0]).toMatchObject({ kind: 'triple', charmed: true, gold: content.rules.rollCombos.tripleGold });
    expect(eventsOf(events, 'SpiritCheck')).toEqual([]);
    expect(eventsOf(events, 'SkillLevelUp')).toHaveLength(1);
    expect(state.spirits?.pity).toEqual({ triple: 0, straight: 0 });
  });

  it('a pair only adds the fanfare and the summary', () => {
    const { events } = moveAfter([4], 4, always);
    expect(eventsOf(events, 'ComboFanfare')[0]).toMatchObject({ kind: 'pair', intensity: S.fanfare.pair });
    expect(eventsOf(events, 'SpiritCheck')).toEqual([]);
  });

  it('with spirits off, no spirit event is sent and a 6-6-6 is a plain triple', () => {
    const { events } = play({ ...rolled(6, quietOff), rollHistory: [6, 6], jackpot: 200 }, [{ type: 'move' }], quietOff);
    const spiritTypes = ['ComboFanfare', 'ComboResolved', 'SpiritCheck', 'SpiritArrived', 'JackpotPaid', 'GiftOffered'];
    expect(events.filter((e) => spiritTypes.includes(e.type))).toEqual([]);
    expect(eventsOf(events, 'SkillLevelUp')).toHaveLength(1);
  });
});

describe('spirit randomness', () => {
  it('never draws from the run rng: a missed spirit leaves the run rng where spirits off would', () => {
    const on = moveAfter([5, 5], 5, never);
    const off = moveAfter([5, 5], 5, quietOff);
    expect(on.state.rng).toEqual(off.state.rng);
    expect(on.state.spirits?.rng).not.toEqual(spiritsOf(never, rolled(5, never)).rng);
  });

  it('is deterministic: the same state and move give the same spirit, offer and events', () => {
    const a = moveAfter([2, 2], 2, always);
    const b = moveAfter([2, 2], 2, always);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('a spirit that arrives on the same move as a caught hare offers its blessings after the hare gift', () => {
    const state = { ...rolled(1, always), phase: 'gift' as const, giftOffer: [{ kind: 'force_die' as const, value: 1 }], giftPicks: 1, giftSource: 'hare' as const };
    state.spirits = { ...spiritsOf(always, state), pending: 'spirit_straight' };
    const { state: after, events } = play(state, [{ type: 'chooseReward', index: 0 }], always);
    expect(events.map((e) => e.type).filter((t) => t === 'GiftChosen' || t === 'GiftOffered')).toEqual(['GiftChosen', 'GiftOffered']);
    expect(after.giftSource).toBe('spirit_straight');
    expect(after.spirits?.pending).toBeNull();
  });
});

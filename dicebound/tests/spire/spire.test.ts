import { describe, expect, it } from 'vitest';
import { loadSpireContent } from '../../src/data/spireContent';
import { IllegalActionError } from '../../src/sim/apply';
import { applySpireAction, createSpireRun } from '../../src/sim/spire/apply';
import { playSpireRun, randomSpireBot, smartSpireBot } from '../../src/sim/spire/bot';
import { detectCombo } from '../../src/sim/spire/combo';
import { ruleAccepts } from '../../src/sim/spire/dice';
import type { SpireAction, SpireEvent, SpireState } from '../../src/sim/spire/types';

const content = loadSpireContent();
const { rules } = content;
const LONG = 120_000;

function start(seed = 1, heroes?: string[]): SpireState {
  return createSpireRun(content, seed, heroes ? { heroes } : {}).state;
}

function play(state: SpireState, actions: SpireAction[]): { state: SpireState; events: SpireEvent[] } {
  const events: SpireEvent[] = [];
  let current = state;
  for (const action of actions) {
    const step = applySpireAction(content, current, action);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

/** The same fight with the dice showing what the test needs. */
type Of<T extends SpireEvent['type']> = Extract<SpireEvent, { type: T }>;
const first = <T extends SpireEvent['type']>(events: SpireEvent[], type: T, side: 'enemy' | 'hero'): Of<T> | undefined =>
  events.find((event): event is Of<T> => event.type === type && 'side' in event && event.side === side);

function withDice(state: SpireState, values: number[]): SpireState {
  const next = structuredClone(state);
  if (!next.combat) throw new Error('not in a fight');
  next.combat.pool = values.map((value, i) => ({ uid: 100 + i, type: 'bone', value, locked: false, slot: null }));
  return next;
}

describe('combos', () => {
  const combo = (values: number[]): string | null => detectCombo(values, rules.combos)?.id ?? null;
  it('names the best hand the dice make', () => {
    expect(combo([3])).toBeNull();
    expect(combo([2, 5])).toBeNull();
    expect(combo([4, 4])).toBe('pair');
    expect(combo([1, 2, 3])).toBe('straight3');
    expect(combo([2, 2, 5, 5])).toBe('two_pair');
    expect(combo([6, 6, 6])).toBe('three_kind');
    expect(combo([2, 3, 4, 5])).toBe('straight4');
    expect(combo([3, 3, 3, 1, 1])).toBe('full_house');
    expect(combo([5, 5, 5, 5, 2])).toBe('four_kind');
    expect(combo([1, 2, 3, 4, 5])).toBe('straight5');
    expect(combo([6, 6, 6, 6, 6, 1])).toBe('five_kind');
  });
  it('lists better hands before weaker ones', () => {
    const mults = rules.combos.map((rule) => rule.mult);
    expect(mults).toEqual([...mults].sort((a, b) => b - a));
  });
});

describe('slot rules', () => {
  it('accept only the dice they describe', () => {
    expect(ruleAccepts({ kind: 'min', n: 4 }, 4)).toBe(true);
    expect(ruleAccepts({ kind: 'min', n: 4 }, 3)).toBe(false);
    expect(ruleAccepts({ kind: 'max', n: 2 }, 3)).toBe(false);
    expect(ruleAccepts({ kind: 'exact', n: 6 }, 6)).toBe(true);
    expect(ruleAccepts({ kind: 'even' }, 5)).toBe(false);
    expect(ruleAccepts({ kind: 'odd' }, 5)).toBe(true);
  });
});

describe('a run', () => {
  it('opens on a fight with the starting team and dice', () => {
    const state = start();
    expect(state.phase).toBe('combat');
    expect(state.team).toHaveLength(rules.teamStart);
    expect(state.combat?.pool).toHaveLength(rules.startDice);
    expect(state.hearts).toBe(rules.hearts);
  });
  it('rejects a bad starting team', () => {
    expect(() => createSpireRun(content, 1, { heroes: ['warrior', 'warrior', 'mage'] })).toThrow(IllegalActionError);
    expect(() => createSpireRun(content, 1, { heroes: ['warrior'] })).toThrow(IllegalActionError);
  });
  it('is the same every time for one seed and survives JSON', () => {
    const a = playSpireRun(content, 7, smartSpireBot).state;
    const b = playSpireRun(content, 7, smartSpireBot).state;
    expect(a).toEqual(b);
    expect(JSON.parse(JSON.stringify(a))).toEqual(a);
  }, LONG);
  it('never changes the state it is given', () => {
    const state = start(3);
    const frozen = JSON.stringify(state);
    applySpireAction(content, state, { type: 'endTurn' });
    expect(JSON.stringify(state)).toBe(frozen);
  });
});

describe('dice in a fight', () => {
  it('fills slots that fit and refuses the rest', () => {
    const state = withDice(start(1, ['warrior', 'archer', 'mage']), [5, 2, 6]);
    // Warrior's cleave wants 4 or more; the archer's volley wants a 6.
    expect(() => play(state, [{ type: 'assign', die: 101, hero: 0, slot: 1 }])).toThrow(IllegalActionError);
    expect(() => play(state, [{ type: 'assign', die: 100, hero: 1, slot: 1 }])).toThrow(IllegalActionError);
    const placed = play(state, [{ type: 'assign', die: 100, hero: 0, slot: 1 }, { type: 'assign', die: 102, hero: 1, slot: 1 }]).state;
    expect(placed.combat?.pool.filter((die) => die.slot)).toHaveLength(2);
    expect(() => play(placed, [{ type: 'assign', die: 101, hero: 0, slot: 1 }])).toThrow(IllegalActionError);
  });
  it('multiplies the turn by the combo of the placed dice', () => {
    const base = withDice(start(1, ['warrior', 'knight', 'cleric']), [4, 4, 1]);
    const hit = (actions: SpireAction[]): number => {
      const { events } = play(base, [...actions, { type: 'endTurn' }]);
      return first(events, 'damage', 'enemy')?.amount ?? 0;
    };
    const single = hit([{ type: 'assign', die: 100, hero: 0, slot: 0 }]);
    const paired = hit([{ type: 'assign', die: 100, hero: 0, slot: 0 }, { type: 'assign', die: 101, hero: 1, slot: 0 }]);
    const pair = rules.combos.find((rule) => rule.id === 'pair')?.mult ?? 0;
    expect(paired).toBe(Math.round(single * pair));
  });
  it('turns unused dice into shield', () => {
    const { events } = play(withDice(start(), [6, 6, 6]), [{ type: 'endTurn' }]);
    const guard = first(events, 'shield', 'hero');
    expect(guard?.amount).toBe(Math.round(18 * rules.unusedDieShieldShare));
  });
  it('gives free rerolls first and then charges blood', () => {
    let state = withDice(start(), [1, 1, 1]);
    const hp = (s: SpireState): number => s.team.reduce((sum, hero) => sum + hero.hp, 0);
    const before = hp(state);
    for (let i = 0; i < rules.freeRerolls; i += 1) state = play(state, [{ type: 'reroll', dice: [100] }]).state;
    expect(hp(state)).toBe(before);
    state = play(state, [{ type: 'reroll', dice: [100] }]).state;
    expect(hp(state)).toBeLessThan(before);
    expect(state.stats.bloodRerolls).toBe(1);
  });
  it('lets a charged overdrive turn every die to six', () => {
    const state = withDice(start(), [1, 2, 3]);
    expect(() => play(state, [{ type: 'overdrive' }])).toThrow(IllegalActionError);
    state.overdrive = rules.overdriveNeeded;
    const after = play(state, [{ type: 'overdrive' }]).state;
    expect(after.combat?.pool.map((die) => die.value)).toEqual([6, 6, 6]);
    expect(after.overdrive).toBe(0);
  });
  it('lets the alchemist flip one die a turn', () => {
    const state = withDice(start(1, ['warrior', 'knight', 'alchemist']), [2, 3, 4]);
    const flipped = play(state, [{ type: 'flip', die: 100 }]).state;
    expect(flipped.combat?.pool[0]?.value).toBe(5);
    expect(() => play(flipped, [{ type: 'flip', die: 101 }])).toThrow(IllegalActionError);
    expect(() => play(withDice(start(), [2, 3, 4]), [{ type: 'flip', die: 100 }])).toThrow(IllegalActionError);
  });
});

describe('bots', () => {
  it('finish every run without an illegal move', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const bot of [randomSpireBot, smartSpireBot]) {
        const { state } = playSpireRun(content, seed, bot);
        expect(state.phase).toBe('ended');
        expect(state.floor).toBeLessThanOrEqual(rules.floors);
      }
    }
  }, LONG);
  it('reach every kind of room and can win', () => {
    const doors = new Set<string>();
    let wins = 0;
    for (let seed = 1; seed <= 30; seed += 1) {
      const { state } = playSpireRun(content, seed, smartSpireBot);
      Object.keys(state.stats.doors).forEach((door) => doors.add(door));
      if (state.won) wins += 1;
    }
    expect(wins).toBeGreaterThan(0);
    expect([...doors].sort()).toEqual(['elite', 'fight', 'mystery', 'shop', 'shrine', 'treasure']);
  }, LONG);
});

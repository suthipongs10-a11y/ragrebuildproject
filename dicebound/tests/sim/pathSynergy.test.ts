import { describe, expect, it } from 'vitest';
import { pathsFightStart, primePathSynergies } from '../../src/sim/pathField';
import { maxHp } from '../../src/sim/team';
import type { Combo, GameEvent, RunState } from '../../src/sim/types';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';
import { heroOf, pathArena } from './pathArena';

/** Moves made with these die values (and combos) on the board, then the next fight opens. */
function primed(state: RunState, moves: Array<[number | null, Combo | null]>, gate = false): GameEvent[] {
  const events: GameEvent[] = [];
  for (const [value, combo] of moves) primePathSynergies(content, state, value, combo, events);
  delete state.pathField;
  pathsFightStart(content, state, gate, events);
  return events;
}

describe('path dice synergies', () => {
  it('Six Means Fire: after a 6 the first Kindled Comet of the next fight fires twice, the copy at half damage', () => {
    const { state } = pathArena(['mage'], ['stone_golem'], { mage: ['cinderseer', 2] });
    const mage = heroOf(state, 'mage');
    const events = primed(state, [[6, null]]);
    expect(eventsOf(events, 'PathSynergy')).toEqual([{ type: 'PathSynergy', pathId: 'cinderseer', synergyId: 'six_means_fire', stage: 'primed', value: 50, uids: [mage.uid] }]);
    mage.charge = 6;
    const fight = round(state);
    expect(eventsOf(fight, 'SkillCast').filter((e) => e.source === mage.uid)).toHaveLength(2);
    expect(eventsOf(fight, 'PathSynergy')).toEqual([{ type: 'PathSynergy', pathId: 'cinderseer', synergyId: 'six_means_fire', stage: 'fired', value: 50, uids: [mage.uid] }]);
    const hits = eventsOf(fight, 'UnitAttacked').filter((e) => e.source === mage.uid).map((e) => e.damage);
    expect(hits[1]).toBeLessThan(hits[0] ?? 0);
    expect(state.pathPrimed).toEqual({});
  });

  it('Still Water: a 1 or a 2 adds two pips as the next fight opens', () => {
    const { state } = pathArena(['mage'], ['stone_golem'], { mage: ['rimeweaver', 2] });
    const events = primed(state, [[2, null]]);
    expect(eventsOf(events, 'UltGaugeChanged')).toEqual([{ type: 'UltGaugeChanged', uid: heroOf(state, 'mage').uid, pathId: 'rimeweaver', gauge: 2, max: 3, delta: 2, reason: 'synergy' }]);
    expect(primed(state, [[3, null]]).some((e) => e.type === 'PathSynergy')).toBe(false);
  });

  it('Charged Sky: a pair adds crit chance to the next fight (capped)', () => {
    const { state } = pathArena(['mage'], ['stone_golem'], { mage: ['thunderwright', 2] });
    const mage = heroOf(state, 'mage');
    primed(state, [[4, 'pair']]);
    expect(state.pathField?.critBonus).toEqual({ [String(mage.uid)]: 20 });
  });

  it('Lucky Lantern: each 1 lights a lantern that shields the team; a pair charges the cleric', () => {
    const { state } = pathArena(['cleric', 'warrior'], ['stone_golem'], { cleric: ['lanternkeeper', 2] });
    const cleric = heroOf(state, 'cleric');
    const events = primed(state, [[1, null], [1, 'pair']]);
    const [shielded] = eventsOf(events, 'TeamShielded');
    const byUid = [...(shielded?.amounts ?? [])].sort((x, y) => x.uid - y.uid);
    expect(byUid).toEqual(state.team.map((u) => ({ uid: u.uid, amount: Math.round((maxHp(content, state, u) * 6 * 2) / 100) })));
    expect(cleric.charge).toBe(2);
  });

  it('Sun at Noon: after a 6 the first Brand of Dawn hits harder and brands longer; a triple brands the next gate', () => {
    const plain = pathArena(['cleric'], ['stone_golem'], { cleric: ['sunbrand', 2] }).state;
    const sunny = pathArena(['cleric'], ['stone_golem'], { cleric: ['sunbrand', 2] }).state;
    primed(sunny, [[6, null]]);
    for (const s of [plain, sunny]) heroOf(s, 'cleric').charge = 5;
    const [a, b] = [round(plain), round(sunny)];
    const hit = (events: GameEvent[]): number => eventsOf(events, 'UnitAttacked').find((e) => e.side === 'team')?.damage ?? 0;
    expect(hit(b)).toBeGreaterThan(hit(a));
    expect(eventsOf(b, 'PathStatusApplied').find((e) => e.status === 'brand')?.rounds).toBe(3);
    const gate = pathArena(['cleric'], ['stone_golem'], { cleric: ['sunbrand', 2] }).state;
    const events = primed(gate, [[3, 'triple']], true);
    expect(eventsOf(events, 'PathStatusApplied').map((e) => [e.uid, e.status, e.rounds])).toEqual([[enemyOf(gate).uid, 'brand', 2]]);
  });

  it('nothing primes without a path walked', () => {
    const state = arena('normal', ['mage'], ['stone_golem']);
    const events: GameEvent[] = [];
    primePathSynergies(content, state, 6, 'triple', events);
    pathsFightStart(content, state, true, events);
    expect(events).toEqual([]);
    expect(state.pathField).toBeUndefined();
  });
});

describe('path traits', () => {
  it('Hearthbrand burns a Scorched foe on plain hits; Wildfire passes the Scorch on when it dies', () => {
    const { state } = pathArena(['mage'], ['sand_wolf', 'cactus_brute'], { mage: ['cinderseer', 4] });
    const mage = heroOf(state, 'mage');
    const [wolf, brute] = [enemyOf(state, 0), enemyOf(state, 1)];
    wolf.scorch = { pct: 5, rounds: 3, source: mage.uid };
    wolf.hp = 1;
    const events = round(state);
    expect(eventsOf(events, 'PathStatusApplied')).toContainEqual({ type: 'PathStatusApplied', side: 'enemy', uid: brute.uid, status: 'scorch', pct: 5, rounds: 3, source: mage.uid, from: wolf.uid });
  });

  it('Static Pips: the first crit of an action charges the mage', () => {
    const { state } = pathArena(['mage'], ['cactus_brute', 'cactus_brute', 'cactus_brute'], { mage: ['thunderwright', 3] });
    const mage = heroOf(state, 'mage');
    state.pathField!.critBonus[String(mage.uid)] = 100;
    const events = round(state);
    expect(eventsOf(events, 'PathTraitTriggered').filter((e) => e.traitId === 'static_pips')).toHaveLength(1);
  });

  it('Tithe of Light: the Sunbrand plain action hits the front foe and heals the weakest ally, more against a brand', () => {
    const { state } = pathArena(['cleric', 'warrior'], ['stone_golem'], { cleric: ['sunbrand', 3] });
    const warrior = heroOf(state, 'warrior');
    warrior.hp = 1;
    enemyOf(state).brand = { rounds: 2, source: heroOf(state, 'cleric').uid };
    const events = round(state);
    const [tithe] = eventsOf(events, 'PathTraitTriggered').filter((e) => e.traitId === 'tithe_of_light');
    expect(tithe?.amount).toBe(Math.round((maxHp(content, state, warrior) * 8) / 100));
  });

  it('Watchful Wick: a Lanternkeeper plain action shields the weakest ally', () => {
    const { state } = pathArena(['cleric', 'warrior'], ['stone_golem'], { cleric: ['lanternkeeper', 3] });
    const events = round(state);
    const [wick] = eventsOf(events, 'PathTraitTriggered').filter((e) => e.traitId === 'watchful_wick');
    expect(wick?.amount).toBeGreaterThan(0);
  });
});

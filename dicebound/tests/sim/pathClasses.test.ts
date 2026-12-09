import { describe, expect, it } from 'vitest';
import type { SkillEffect } from '../../src/data/gameSchema';
import { enemyActs } from '../../src/sim/enemyTurn';
import { PLAIN_CAST } from '../../src/sim/pathEffects';
import { pathEnemyAction, pathPlainTarget, pathRoundStart } from '../../src/sim/pathClasses';
import { pathsFightStart, primePathSynergies } from '../../src/sim/pathField';
import { gaugeOf } from '../../src/sim/pathGauge';
import { createRng } from '../../src/sim/rng';
import { hitEnemy, hitUnit, teamAttack } from '../../src/sim/strike';
import { maxHp } from '../../src/sim/team';
import { applyTeamEffect } from '../../src/sim/teamEffects';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { enemyOf } from './arena';
import { content, eventsOf } from './helpers';
import { heroOf, pathArena } from './pathArena';

function land(state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, all: SkillEffect[] = [effect]): GameEvent[] {
  const events: GameEvent[] = [];
  applyTeamEffect(content, state, caster, effect, targets, all, 1, PLAIN_CAST, events, createRng(1));
  return events;
}

const kwa = (state: RunState) => {
  const field = state.pathField?.kwa;
  if (!field) throw new Error('no path field');
  return field;
};

function act(state: RunState, enemy: EnemyState): GameEvent[] {
  const events: GameEvent[] = [];
  pathEnemyAction(content, state, events, createRng(1), () => enemyActs(content, state, enemy, events, createRng(1)));
  return events;
}

describe('Gatewarden (knight)', () => {
  it('Intercept: a pip pulls a flyer off the archer onto the knight, then runs out', () => {
    const { state } = pathArena(['knight', 'archer'], ['vulture'], { knight: ['gatewarden', 2] });
    const [knight, archer, vulture] = [heroOf(state, 'knight'), heroOf(state, 'archer'), enemyOf(state)];
    land(state, knight, { kind: 'intercept', pips: 1 }, [knight]);
    const first = act(state, vulture);
    expect(eventsOf(first, 'Intercepted')).toEqual([{ type: 'Intercepted', uid: knight.uid, ally: archer.uid, source: vulture.uid, pips: 0 }]);
    expect(eventsOf(first, 'UnitAttacked').map((e) => e.target)).toEqual([knight.uid]);
    expect(kwa(state).redirected).toBeNull();
    const second = act(state, vulture);
    expect(eventsOf(second, 'UnitAttacked').map((e) => e.target)).toEqual([archer.uid]);
  });

  it('Watchlight keeps a pip up each round and aims plain attacks at flyers', () => {
    const { state } = pathArena(['knight', 'archer'], ['sand_wolf', 'vulture'], { knight: ['gatewarden', 3] });
    const knight = heroOf(state, 'knight');
    expect(kwa(state).guard).toEqual({});
    const opened: GameEvent[] = [];
    pathRoundStart(content, state, opened);
    expect(kwa(state).guard[String(knight.uid)]?.pips).toBe(1);
    expect(eventsOf(opened, 'PathCounter')).toEqual([{ type: 'PathCounter', uid: knight.uid, pathId: 'gatewarden', counter: 'pips', value: 1 }]);
    expect(pathPlainTarget(content, state, knight)?.uid).toBe(enemyOf(state, 1).uid);
    const knightHit: GameEvent[] = [];
    hitEnemy(content, state, knight, enemyOf(state, 1), 10, false, knightHit, createRng(1));
    const plain: GameEvent[] = [];
    hitEnemy(content, state, knight, enemyOf(state, 0), 10, false, plain, createRng(1));
    // +25% against the flyer (the wolf and the vulture both have no armor).
    expect(eventsOf(knightHit, 'UnitAttacked')[0]?.damage).toBe(Math.round(10 * 1.25));
    expect(eventsOf(plain, 'UnitAttacked')[0]?.damage).toBe(10);
  });

  it('The Last Gate: every single-target attack lands on the knight, at half', () => {
    const { state } = pathArena(['knight', 'archer'], ['vulture'], { knight: ['gatewarden', 3] });
    const [knight, vulture] = [heroOf(state, 'knight'), enemyOf(state)];
    const plain = act(structuredClone(state), structuredClone(vulture));
    const raw = eventsOf(plain, 'UnitAttacked')[0]?.damage ?? 0;
    land(state, knight, { kind: 'gate', rounds: 2, cutPct: 50 }, [knight]);
    const events = act(state, vulture);
    expect(eventsOf(events, 'Intercepted')[0]).toMatchObject({ uid: knight.uid, pips: null });
    const hit = eventsOf(events, 'UnitAttacked')[0];
    expect(hit?.target).toBe(knight.uid);
    expect(hit?.damage).toBeLessThan(raw);
  });
});

describe('Thornoath (knight)', () => {
  it('Thorns: a direct hit costs the attacker, at most three times a round', () => {
    const { state } = pathArena(['knight'], ['cactus_brute'], { knight: ['thornoath', 2] });
    const [knight, brute] = [heroOf(state, 'knight'), enemyOf(state)];
    land(state, knight, { kind: 'thorns', atkPct: 100, rounds: 2 }, [knight]);
    const events: GameEvent[] = [];
    for (let i = 0; i < 4; i++) hitUnit(content, state, brute, knight, 20, false, events);
    const thorns = eventsOf(events, 'ThornsDamage');
    expect(thorns).toHaveLength(3);
    expect(thorns[0]).toEqual({ type: 'ThornsDamage', source: knight.uid, target: brute.uid, damage: Math.max(1, Math.round(teamAttack(content, state, knight)) - brute.armor) });
  });

  it('Grudge Ledger: each direct hit taken adds attack, up to its cap', () => {
    const { state } = pathArena(['knight'], ['cactus_brute'], { knight: ['thornoath', 3] });
    const [knight, brute] = [heroOf(state, 'knight'), enemyOf(state)];
    const before = teamAttack(content, state, knight);
    for (let i = 0; i < 10; i++) hitUnit(content, state, brute, knight, 1, false, []);
    expect(kwa(state).rally[String(knight.uid)]).toBe(6);
    expect(teamAttack(content, state, knight)).toBeCloseTo(before * 1.36);
  });

  it('Debt: damage taken pays pips and feeds the ultimate', () => {
    const { state } = pathArena(['knight'], ['cactus_brute'], { knight: ['thornoath', 3] });
    const [knight, brute] = [heroOf(state, 'knight'), enemyOf(state)];
    const events: GameEvent[] = [];
    hitUnit(content, state, brute, knight, maxHp(content, state, knight) * 0.6, false, events);
    expect(gaugeOf(state, knight.uid)).toBe(1);
    expect(kwa(state).taken[String(knight.uid)]).toBeGreaterThan(0);
    const hit = land(state, knight, { kind: 'debt', target: 'foe_all', pct: 30, capAtkPct: 300 }, [brute]);
    expect(eventsOf(hit, 'UnitAttacked')).toHaveLength(1);
  });
});

describe('Bloodroar and Fateblade (warrior)', () => {
  it('Leech heals per foe reached; the first Bloodied moment pays a pip', () => {
    const { state } = pathArena(['warrior'], ['sand_wolf', 'sand_wolf', 'cactus_brute'], { warrior: ['bloodroar', 3] });
    const warrior = heroOf(state, 'warrior');
    warrior.hp = 10;
    const healed = land(state, warrior, { kind: 'leech', target: 'foe_all', maxHpPct: 4, maxHits: 2 }, state.enemies);
    expect(eventsOf(healed, 'UnitHealed')[0]?.amount).toBe(Math.round((maxHp(content, state, warrior) * 8) / 100));
    const events: GameEvent[] = [];
    hitUnit(content, state, enemyOf(state, 2), warrior, 5, false, events);
    expect(eventsOf(events, 'UltGaugeChanged').map((e) => e.reason)).toEqual(['trigger']);
    hitUnit(content, state, enemyOf(state, 2), warrior, 1, false, events);
    expect(gaugeOf(state, warrior.uid)).toBe(1);
  });

  it('The Sixth Pip: every fifth action lands a Fated Strike past armor, and pays a pip', () => {
    const { state } = pathArena(['warrior'], ['stone_golem'], { warrior: ['fateblade', 3] });
    const [warrior, golem] = [heroOf(state, 'warrior'), enemyOf(state)];
    const damages: number[] = [];
    for (let i = 0; i < 5; i++) {
      state.pathField!.action = { uid: warrior.uid, crit: false };
      const events: GameEvent[] = [];
      hitEnemy(content, state, warrior, golem, 20, false, events, createRng(1));
      damages.push(eventsOf(events, 'UnitAttacked')[0]?.damage ?? 0);
    }
    expect(damages.slice(0, 4)).toEqual([17, 17, 17, 17]);
    expect(damages[4]).toBe(35);
    expect(gaugeOf(state, warrior.uid)).toBe(1);
    expect(kwa(state).fate[String(warrior.uid)]).toBe(1);
  });
});

describe('Bramble and Gale (archer)', () => {
  it('Bloom cashes poison stacks in past armor and keeps half of them', () => {
    const { state } = pathArena(['archer'], ['scorpion'], { archer: ['bramble', 3] });
    const [archer, scorpion] = [heroOf(state, 'archer'), enemyOf(state)];
    scorpion.poison = 4;
    const events = land(state, archer, { kind: 'bloom', target: 'foe_all', atkPct: 30, maxStacks: 10, keepPct: 50 }, [scorpion]);
    expect(eventsOf(events, 'PoisonBloomed')[0]).toMatchObject({ uid: scorpion.uid, stacks: 4, damage: Math.round(teamAttack(content, state, archer) * 0.3 * 4) });
    expect(scorpion.poison).toBe(2);
  });

  it('Crosswind: a monster that hurts the backline is shot back after its action, once a round', () => {
    const { state } = pathArena(['knight', 'archer'], ['vulture'], { archer: ['gale', 3] });
    const [archer, vulture] = [heroOf(state, 'archer'), enemyOf(state)];
    const events = act(state, vulture);
    expect(eventsOf(events, 'PathTraitTriggered')).toEqual([{ type: 'PathTraitTriggered', uid: archer.uid, pathId: 'gale', traitId: 'crosswind', targets: [vulture.uid], amount: 40 }]);
    expect(eventsOf(events, 'UnitAttacked').filter((e) => e.source === archer.uid)).toHaveLength(1);
    expect(gaugeOf(state, archer.uid)).toBe(1);
    expect(eventsOf(act(state, vulture), 'PathTraitTriggered')).toEqual([]);
  });
});

describe('class dice synergies', () => {
  function primed(state: RunState, value: number, gate = false): GameEvent[] {
    const events: GameEvent[] = [];
    primePathSynergies(content, state, value, null, events);
    delete state.pathField;
    pathsFightStart(content, state, gate, events);
    return events;
  }

  it('Steady Footing: a 1 or 2 opens the next fight with Intercept and charge', () => {
    const { state } = pathArena(['knight'], ['sand_wolf'], { knight: ['gatewarden', 2] });
    primed(state, 2);
    const knight = heroOf(state, 'knight');
    expect(kwa(state).guard[String(knight.uid)]?.pips).toBe(2);
    expect(knight.charge).toBe(2);
  });

  it('The Snake Bites First: a 1 poisons the next fight\'s foes', () => {
    const { state } = pathArena(['archer'], ['sand_wolf', 'scorpion'], { archer: ['bramble', 2] });
    primed(state, 1);
    expect(state.enemies.map((e) => e.poison)).toEqual([2, 2]);
  });

  it('Rolled Six: the Fate Die opens on 5, so the first hit is Fated', () => {
    const { state } = pathArena(['warrior'], ['stone_golem'], { warrior: ['fateblade', 3] });
    primed(state, 6);
    expect(kwa(state).fate[String(heroOf(state, 'warrior').uid)]).toBe(5);
  });

  it('Blood Up at a gate: grudge stacks and an ultimate pip head start', () => {
    const { state } = pathArena(['knight'], ['stone_golem'], { knight: ['thornoath', 3] });
    primed(state, 6, true);
    const knight = heroOf(state, 'knight');
    expect(kwa(state).rally[String(knight.uid)]).toBe(3);
    // Gate pip + Blood Up pip.
    expect(gaugeOf(state, knight.uid)).toBe(2);
  });
});

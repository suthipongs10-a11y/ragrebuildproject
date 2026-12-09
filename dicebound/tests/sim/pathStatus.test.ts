import { describe, expect, it } from 'vitest';
import type { SkillEffect } from '../../src/data/gameSchema';
import { chargeEnemy } from '../../src/sim/charge';
import { enemyActs } from '../../src/sim/enemyTurn';
import { mendEnemy, PLAIN_CAST } from '../../src/sim/pathEffects';
import { pathRoundEnd } from '../../src/sim/pathField';
import { createRng } from '../../src/sim/rng';
import { hitEnemy, summon, teamAttack } from '../../src/sim/strike';
import { applyTeamEffect } from '../../src/sim/teamEffects';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';
import { heroOf, pathArena } from './pathArena';

/** Lands one hero block from `caster` on `targets` (a path skill's effect, outside a cast). */
function land(state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>): GameEvent[] {
  const events: GameEvent[] = [];
  applyTeamEffect(content, state, caster, effect, targets, [effect], 1, PLAIN_CAST, events, createRng(1));
  return events;
}

describe('path statuses', () => {
  it('Scorch: a path skill lays it, it burns a share of max HP each round end (bosses half), then expires', () => {
    const { state } = pathArena(['mage'], ['cactus_brute', 'stone_golem'], { mage: ['cinderseer', 2] });
    const [brute, golem] = [enemyOf(state, 0), enemyOf(state, 1)];
    const mage = heroOf(state, 'mage');
    const laid = land(state, mage, { kind: 'scorch', target: 'foe_all', pct: 4, rounds: 2 }, [brute, golem]);
    expect(eventsOf(laid, 'PathStatusApplied').map((e) => [e.uid, e.status, e.pct, e.rounds])).toEqual([[brute.uid, 'scorch', 4, 2], [golem.uid, 'scorch', 4, 2]]);
    const tick: GameEvent[] = [];
    pathRoundEnd(content, state, tick);
    expect(eventsOf(tick, 'PathStatusTicked')).toEqual([
      { type: 'PathStatusTicked', uid: brute.uid, status: 'scorch', damage: Math.round((brute.maxHp * 4) / 100) },
      { type: 'PathStatusTicked', uid: golem.uid, status: 'scorch', damage: Math.round((golem.maxHp * 4 * 0.5) / 100) },
    ]);
    const last: GameEvent[] = [];
    pathRoundEnd(content, state, last);
    expect(eventsOf(last, 'PathStatusExpired').map((e) => e.status)).toEqual(['scorch', 'scorch']);
    expect(brute.scorch).toBeUndefined();
  });

  it('Chill: a chilled monster gauge fills slower, until it runs out', () => {
    const { state } = pathArena(['mage'], ['cactus_brute'], { mage: ['rimeweaver', 2] });
    const brute = enemyOf(state);
    land(state, heroOf(state, 'mage'), { kind: 'chill', target: 'foe_all', pct: 50, rounds: 1 }, [brute]);
    chargeEnemy(content, brute, 2, []);
    expect(brute.charge).toBe(1);
    pathRoundEnd(content, state, []);
    const expired: GameEvent[] = [];
    pathRoundEnd(content, state, expired);
    expect(eventsOf(expired, 'PathStatusExpired')).toEqual([{ type: 'PathStatusExpired', side: 'enemy', uid: brute.uid, status: 'chill' }]);
  });

  it('Mark: every hero hit on the foe lands harder', () => {
    const { state } = pathArena(['warrior'], ['cactus_brute', 'cactus_brute'], {});
    const warrior = heroOf(state, 'warrior');
    const [plain, marked] = [enemyOf(state, 0), enemyOf(state, 1)];
    land(state, warrior, { kind: 'mark', target: 'foe_all', pct: 20, rounds: 2 }, [marked]);
    const raw = teamAttack(content, state, warrior) * 2;
    const a: GameEvent[] = [];
    const b: GameEvent[] = [];
    hitEnemy(content, state, warrior, plain, raw, false, a, createRng(1));
    hitEnemy(content, state, warrior, marked, raw, false, b, createRng(1));
    const base = eventsOf(a, 'UnitAttacked')[0]?.damage ?? 0;
    expect(eventsOf(b, 'UnitAttacked')[0]?.damage).toBe(Math.round(base * 1.2));
  });

  it('Brand: a heal on a branded monster hurts it (a boss: half), and a branded summoner brands its summons', () => {
    const { state } = pathArena(['cleric'], ['mushroom_shaman', 'stone_golem'], { cleric: ['sunbrand', 2] });
    const cleric = heroOf(state, 'cleric');
    const [shaman, golem] = [enemyOf(state, 0), enemyOf(state, 1)];
    land(state, cleric, { kind: 'brand', target: 'foe_all', rounds: 2 }, [shaman, golem]);
    shaman.hp = 30;
    golem.hp = 300;
    const events: GameEvent[] = [];
    mendEnemy(content, state, shaman, shaman, 10, events);
    mendEnemy(content, state, shaman, golem, 10, events);
    expect(eventsOf(events, 'BrandInverted')).toEqual([{ type: 'BrandInverted', uid: shaman.uid, heal: 10, damage: 10 }, { type: 'BrandInverted', uid: golem.uid, heal: 10, damage: 5 }]);
    expect([shaman.hp, golem.hp]).toEqual([20, 295]);
    expect(eventsOf(events, 'EnemyHealed')).toEqual([]);
    summon(content, state, shaman, 'sand_wolf', events);
    expect(state.enemies[state.enemies.length - 1]?.brand).toEqual({ rounds: content.paths.rules.brand.summonRounds + 1, source: cleric.uid });
  });

  it('Frozen: the monster loses its whole turn, its Rimeweaver gains a pip, and it cannot be Frozen again for a while', () => {
    const { state } = pathArena(['mage'], ['cactus_brute', 'stone_golem'], { mage: ['rimeweaver', 3] });
    const mage = heroOf(state, 'mage');
    const [brute, golem] = [enemyOf(state, 0), enemyOf(state, 1)];
    golem.charge = 3;
    land(state, mage, { kind: 'freeze', target: 'foe_all', bossDrain: 2 }, [brute, golem]);
    expect(brute.frozen).toEqual({ source: mage.uid });
    expect(golem.frozen).toBeUndefined();
    expect(golem.charge).toBe(1);
    const age = brute.age;
    const events: GameEvent[] = [];
    enemyActs(content, state, brute, events, createRng(1));
    expect(events.map((e) => e.type)).toEqual(['FrozenSkipped', 'PathStatusExpired', 'UltGaugeChanged']);
    expect(brute.age).toBe(age);
    expect(land(state, mage, { kind: 'freeze', target: 'foe_all' }, [brute])).toEqual([]);
    for (let i = 0; i <= content.paths.rules.frozen.immuneRounds; i++) pathRoundEnd(content, state, []);
    expect(eventsOf(land(state, mage, { kind: 'freeze', target: 'foe_all' }, [brute]), 'PathStatusApplied')).toHaveLength(1);
  });

  it('Surge: the hero hits harder for its rounds, and loses it when the fight ends', () => {
    const { state } = pathArena(['cleric', 'warrior'], ['stone_golem'], { cleric: ['lanternkeeper', 2] });
    const warrior = heroOf(state, 'warrior');
    const before = teamAttack(content, state, warrior);
    land(state, heroOf(state, 'cleric'), { kind: 'surge', target: 'ally_all', atkPct: 20, rounds: 1 }, [warrior]);
    expect(teamAttack(content, state, warrior)).toBeCloseTo(before * 1.2);
    pathRoundEnd(content, state, []);
    const events: GameEvent[] = [];
    pathRoundEnd(content, state, events);
    expect(eventsOf(events, 'PathStatusExpired')).toEqual([{ type: 'PathStatusExpired', side: 'team', uid: warrior.uid, status: 'surge' }]);
  });

  it('burn and drain: armor-free damage of max HP, and a drained gauge (bosses keep the stated part)', () => {
    const { state } = pathArena(['cleric'], ['cactus_brute', 'stone_golem'], { cleric: ['sunbrand', 2] });
    const cleric = heroOf(state, 'cleric');
    const [brute, golem] = [enemyOf(state, 0), enemyOf(state, 1)];
    const burnt = land(state, cleric, { kind: 'burn', target: 'foe_all', maxHpPct: 8, bossMaxHpPct: 3 }, [brute, golem]);
    expect(eventsOf(burnt, 'EnemyBurned').map((e) => e.damage)).toEqual([Math.round((brute.maxHp * 8) / 100), Math.round((golem.maxHp * 3) / 100)]);
    brute.charge = 2;
    golem.charge = 3;
    const drained = land(state, cleric, { kind: 'drain_charge', target: 'foe_all', bossCharge: 2 }, [brute, golem]);
    expect(eventsOf(drained, 'ChargeDrained')).toEqual([{ type: 'ChargeDrained', uid: brute.uid, before: 2, after: 0 }, { type: 'ChargeDrained', uid: golem.uid, before: 3, after: 1 }]);
  });

  it('Vigil: a Lanternkeeper casts at once against a wind-up, hurt or not, and the cast is worth two pips', () => {
    const { state } = pathArena(['cleric'], ['stone_golem'], { cleric: ['lanternkeeper', 3] });
    const cleric = heroOf(state, 'cleric');
    const golem = enemyOf(state);
    golem.windingUp = true;
    const events = round(state);
    expect(events.map((e) => e.type).slice(events.findIndex((e) => e.type === 'VigilCast'), events.findIndex((e) => e.type === 'VigilCast') + 2)).toEqual(['VigilCast', 'UnitCharge']);
    expect(eventsOf(events, 'VigilCast')).toEqual([{ type: 'VigilCast', uid: cleric.uid, telegraph: golem.uid }]);
    expect(eventsOf(events, 'SkillCast')[0]).toMatchObject({ source: cleric.uid, skillId: 'hearthglow' });
    expect(eventsOf(events, 'UltGaugeChanged').filter((e) => e.uid === cleric.uid).map((e) => e.reason)).toEqual(['cast', 'trigger']);
  });
});

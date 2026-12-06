import { describe, expect, it } from 'vitest';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { enemySkill } from '../../src/sim/charge';
import { makeElite } from '../../src/sim/elites';
import { hitEnemy, woundEnemy } from '../../src/sim/strike';
import { createRng } from '../../src/sim/rng';
import { spawnGate } from '../../src/sim/waves';
import type { GameEvent } from '../../src/sim/types';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';

const traits = content.difficulty.eliteTraits;

function elite(traitId: string, monsterId = 'skeleton_knight', units = ['warrior']): ReturnType<typeof arena> {
  const state = arena('hard', units, [monsterId]);
  makeElite(content, state, enemyOf(state), traitId, []);
  return state;
}

describe('elite traits', () => {
  it('raises an elite\'s HP by the level\'s elite share and tags it', () => {
    const plain = enemyOf(arena('hard', ['warrior'], ['skeleton_knight']));
    const events: GameEvent[] = [];
    const state = arena('hard', ['warrior'], ['skeleton_knight']);
    makeElite(content, state, enemyOf(state), 'venomous', events);
    const share = 1 + (content.difficulty.levels.hard.elite?.hpPct ?? 0) / 100;
    expect(enemyOf(state).maxHp).toBe(Math.round(plain.maxHp * share));
    expect(enemyOf(state).hp).toBe(enemyOf(state).maxHp);
    expect(enemyOf(state).elite).toBe('venomous');
    expect(events).toEqual([{ type: 'EliteAppeared', uid: enemyOf(state).uid, trait: 'venomous', hp: enemyOf(state).hp, shield: 0 }]);
  });

  it('shielded: starts behind a shield that soaks the team\'s hits first', () => {
    const state = elite('shielded');
    const target = enemyOf(state);
    expect(target.shield).toBe(Math.round((target.maxHp * (traits['shielded']?.shieldPct ?? 0)) / 100));
    const hp = target.hp;
    const events: GameEvent[] = [];
    const unit = state.team[0];
    if (!unit) throw new Error('no unit');
    hitEnemy(content, state, unit, target, 30, false, events, createRng(1));
    const hit = eventsOf(events, 'UnitAttacked')[0];
    expect(hit?.absorbed).toBeGreaterThan(0);
    expect(target.hp).toBe(hp - (hit?.damage ?? 0));
  });

  it('venomous: its plain attacks poison', () => {
    const state = elite('venomous', 'skeleton_knight', ['knight']);
    enemyOf(state).charge = 0;
    const events = round(state);
    expect(eventsOf(events, 'PoisonApplied').some((e) => e.uid === 1)).toBe(true);
  });

  it('berserk: enrages once it drops below half', () => {
    const state = elite('berserk');
    const target = enemyOf(state);
    const atk = target.atk;
    const events: GameEvent[] = [];
    woundEnemy(content, state, target, Math.ceil(target.maxHp * 0.6), events);
    expect(target.enraged).toBe(true);
    expect(target.atk).toBe(Math.round(atk * (1 + (traits['berserk']?.enrage?.atkPct ?? 0) / 100)));
    expect(eventsOf(events, 'EnemyEnraged')).toHaveLength(1);
  });

  it('splitting: dies into weaker copies without the trait', () => {
    const state = elite('splitting');
    const target = enemyOf(state);
    const events: GameEvent[] = [];
    woundEnemy(content, state, target, target.hp, events);
    const split = traits['splitting']?.split;
    const summoned = eventsOf(events, 'MonsterSummoned');
    expect(summoned).toHaveLength(split?.count ?? 0);
    for (const s of summoned) {
      const copy = state.enemies.find((e) => e.uid === s.enemy.uid);
      expect(copy?.monsterId).toBe('skeleton_knight');
      expect(copy?.elite).toBeUndefined();
      expect(copy?.hp).toBe(Math.max(1, Math.round(((copy?.maxHp ?? 0) * (split?.hpPct ?? 0)) / 100)));
    }
  });

  it('thorned: sends a share of each hit back at the unit', () => {
    const state = elite('thorned');
    const unit = state.team[0];
    if (!unit) throw new Error('no unit');
    const hp = unit.hp;
    const events: GameEvent[] = [];
    hitEnemy(content, state, unit, enemyOf(state), 50, false, events, createRng(1));
    const dealt = eventsOf(events, 'UnitAttacked')[0]?.damage ?? 0;
    const thorns = eventsOf(events, 'ThornsDamage')[0];
    expect(thorns).toEqual({ type: 'ThornsDamage', source: enemyOf(state).uid, target: unit.uid, damage: Math.max(1, Math.round((dealt * (traits['thorned']?.reflectPct ?? 0)) / 100)) });
    expect(unit.hp).toBe(hp - (thorns?.damage ?? 0));
  });

  it('gives an elite gate\'s lead a trait on Hard (gateEliteChancePct), never on Normal', () => {
    const gate = (difficulty: 'normal' | 'hard'): GameEvent[] => {
      const state = arena(difficulty, ['warrior'], []);
      const events: GameEvent[] = [];
      spawnGate(content, state, createRng(5), events);
      return events;
    };
    expect(eventsOf(gate('normal'), 'EliteAppeared')).toEqual([]);
    const shown = eventsOf(gate('hard'), 'EliteAppeared');
    expect(shown).toHaveLength(1);
    expect(shown[0]?.uid).toBe(eventsOf(gate('hard'), 'GateFightStarted')[0]?.enemies[0]?.uid);
  });

  it('shows up in Hard waves and never on Normal', () => {
    const seen = (difficulty: 'normal' | 'hard'): number => {
      let count = 0;
      for (let seed = 1; seed <= 4; seed++) playRun(content, seed, smartBot, 8000, (events) => (count += eventsOf(events, 'EliteAppeared').length), { difficulty });
      return count;
    };
    expect(seen('normal')).toBe(0);
    expect(seen('hard')).toBeGreaterThan(0);
  }, 60_000);
});

describe('harder monster skills', () => {
  it('gives skill-less monsters a skill on Hard and Hell, not on Normal', () => {
    expect(enemyOf(arena('normal', ['warrior'], ['sand_wolf'])).skillRef).toBeUndefined();
    expect(enemySkill(content, enemyOf(arena('normal', ['warrior'], ['sand_wolf'])))).toBeUndefined();
    const wolf = enemyOf(arena('hard', ['warrior'], ['sand_wolf']));
    expect(wolf.skillRef).toBe(content.difficulty.grantedSkills['sand_wolf']);
    expect(enemySkill(content, wolf)?.id).toBe('heavy_strike');
  });

  it('fills gauges faster on Hell (smaller gauge, never below the floor)', () => {
    const own = content.monsters['imp']?.skill?.charge ?? 0;
    expect(enemySkill(content, enemyOf(arena('hard', ['warrior'], ['imp'])))?.charge).toBe(own);
    expect(enemySkill(content, enemyOf(arena('hell', ['warrior'], ['imp'])))?.charge).toBe(Math.max(content.difficulty.minSkillCharge, own - 1));
  });

  it('boss second phase: below half HP the boss swaps skill and its gauge shrinks', () => {
    const state = arena('hard', ['warrior'], ['stone_golem']);
    const boss = enemyOf(state);
    const phase = content.difficulty.bossPhases['stone_golem'];
    const skill = phase ? content.difficulty.skills[phase.skill] : undefined;
    if (!phase || !skill) throw new Error('no golem phase');
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, Math.ceil(boss.maxHp * 0.3), events);
    expect(boss.phase2).toBeUndefined();
    woundEnemy(content, state, boss, Math.ceil(boss.maxHp * 0.25), events);
    expect(boss.phase2).toBe(true);
    expect(boss.skillRef).toBe(phase.skill);
    const charge = Math.max(content.difficulty.minSkillCharge, skill.charge - phase.chargeCut);
    expect(enemySkill(content, boss)?.charge).toBe(charge);
    expect(eventsOf(events, 'BossPhaseShift')).toEqual([{ type: 'BossPhaseShift', uid: boss.uid, skillId: skill.id, charge }]);
    // Only once.
    woundEnemy(content, state, boss, 1, events);
    expect(eventsOf(events, 'BossPhaseShift')).toHaveLength(1);
  });

  it('has no second phase on Normal', () => {
    const state = arena('normal', ['warrior'], ['stone_golem']);
    const boss = enemyOf(state);
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, Math.ceil(boss.maxHp * 0.7), events);
    expect(eventsOf(events, 'BossPhaseShift')).toEqual([]);
    expect(boss.skillRef).toBeUndefined();
  });
});

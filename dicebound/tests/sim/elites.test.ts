import { describe, expect, it } from 'vitest';
import { enemySkill } from '../../src/sim/charge';
import { woundEnemy } from '../../src/sim/strike';
import type { GameEvent } from '../../src/sim/types';
import { arena, enemyOf } from './arena';
import { content, eventsOf } from './helpers';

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

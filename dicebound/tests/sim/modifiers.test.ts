import { describe, expect, it } from 'vitest';
import { enemySkill } from '../../src/sim/charge';
import { runRule } from '../../src/sim/difficulty';
import { openShop } from '../../src/sim/extras';
import { mod, rerollsPerLap } from '../../src/sim/mods';
import { dropChanceFactor, omenLevel } from '../../src/sim/rarity';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import { spawnNextWave } from '../../src/sim/waves';
import type { GameEvent, RunState } from '../../src/sim/types';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';

const hell = (modifiers: string[]): RunState => createRun(content, 4, { difficulty: 'hell', modifiers, startCharmOffer: false }).state;

describe('Hell run modifiers', () => {
  it('has about ten, each with a real effect', () => {
    const ids = Object.keys(content.difficulty.modifiers);
    expect(ids.length).toBeGreaterThanOrEqual(10);
    for (const modifier of Object.values(content.difficulty.modifiers)) expect(Object.keys(modifier.mods).length + Object.keys(modifier.rules).length).toBeGreaterThan(0);
  });

  it('venom_tide: every plain monster attack poisons', () => {
    const plain = arena('hell', ['knight'], ['skeleton_minion']);
    const tide = arena('hell', ['knight'], ['skeleton_minion'], ['venom_tide']);
    for (const state of [plain, tide]) enemyOf(state).charge = 0;
    expect(eventsOf(round(plain), 'PoisonApplied').filter((e) => e.uid === 1)).toEqual([]);
    expect(eventsOf(round(tide), 'PoisonApplied').some((e) => e.uid === 1)).toBe(true);
  });

  it('undying_bosses: bosses heal at the start of their turn', () => {
    const state = arena('hell', ['knight'], ['stone_golem'], ['undying_bosses']);
    const boss = enemyOf(state);
    boss.hp = Math.round(boss.maxHp * 0.8);
    const events = round(state);
    const heal = eventsOf(events, 'EnemyHealed').find((e) => e.source === boss.uid && e.target === boss.uid);
    // Hell's own boss regen and the modifier's add up.
    expect(runRule(content, state, 'bossHealPct')).toBe(runRule(content, hell([]), 'bossHealPct') + 4);
    expect(heal?.amount).toBe(Math.round((boss.maxHp * runRule(content, state, 'bossHealPct')) / 100));
  });

  it('greedy_merchants: the bazaar charges 30% more', () => {
    const price = (state: RunState): number[] => {
      openShop(content, state, createRng(9), 1, []);
      return state.shop.map((offer) => offer.cost);
    };
    const base = price(hell([]));
    const greedy = price(hell(['greedy_merchants']));
    expect(greedy.length).toBe(base.length);
    greedy.forEach((cost, i) => expect(cost).toBe(Math.round((base[i] ?? 0) * 1.3)));
  });

  it('stingy_dice: one reroll fewer each lap', () => {
    expect(rerollsPerLap(content, hell(['stingy_dice']))).toBe(rerollsPerLap(content, hell([])) - 1);
    expect(hell(['stingy_dice']).rerollsLeft).toBe(hell([]).rerollsLeft - 1);
  });

  it('scarce_loot: fewer drops, one rarity higher', () => {
    expect(dropChanceFactor(content, hell(['scarce_loot']))).toBeCloseTo(0.6);
    const state = hell(['scarce_loot']);
    state.omen = 0;
    expect(omenLevel(content, state, 1)).toBe('advanced');
    expect(omenLevel(content, hell([]), 1)).toBe('common');
  });

  it('cursed_ground: one more hazard every lap that has hazards', () => {
    expect(mod(content, hell(['cursed_ground']), 'hazardCount')).toBe(mod(content, hell([]), 'hazardCount') + 1);
  });

  it('frenzied_foes: monster gauges shrink by one more', () => {
    const own = content.monsters['imp']?.skill?.charge ?? 0;
    const cut = (modifiers: string[]): number | undefined => enemySkill(content, enemyOf(arena('hell', ['warrior'], ['imp'], modifiers)))?.charge;
    expect(cut(['frenzied_foes'])).toBe(Math.max(content.difficulty.minSkillCharge, own - 2));
    expect(cut([])).toBe(Math.max(content.difficulty.minSkillCharge, own - 1));
  });

  it('elite_swarm: elites come more often', () => {
    expect(runRule(content, hell(['elite_swarm']), 'eliteChancePct')).toBe(runRule(content, hell([]), 'eliteChancePct') + 25);
  });

  it('iron_shells: monsters enter behind a shield, announced', () => {
    const state = hell(['iron_shells']);
    const events: GameEvent[] = [];
    spawnNextWave(content, state, createRng(3), events);
    const shields = eventsOf(events, 'EnemyShielded')[0];
    expect(shields?.amounts.length).toBe(state.enemies.length);
    // An elite drawn for the wave grows (its shield stays what it entered with); the rest keep the entry shield.
    const plain = state.enemies.filter((enemy) => enemy.affixes === undefined);
    expect(plain.length).toBeGreaterThan(0);
    expect(runRule(content, state, 'enemyShieldPct')).toBe(runRule(content, hell([]), 'enemyShieldPct') + 12);
    for (const enemy of plain) expect(enemy.shield).toBe(Math.round((enemy.maxHp * runRule(content, state, 'enemyShieldPct')) / 100));
  });

  it('withered_healing: heals are a quarter weaker', () => {
    expect(mod(content, hell(['withered_healing']), 'healPct')).toBe(mod(content, hell([]), 'healPct') - 25);
  });
});

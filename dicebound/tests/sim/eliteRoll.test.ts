import { describe, expect, it } from 'vitest';
import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { affixCount, canBeElite, eliteChance, minionFor, monsterClashes, rollElites } from '../../src/sim/eliteRoll';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import type { GameEvent, RunState } from '../../src/sim/types';
import { spawnGate, spawnNextWave } from '../../src/sim/waves';
import { content, elitesWith, eventsOf } from './helpers';

const LONG_TEST_MS = 60_000;
/** Every regular wave carries elites, from lap 1. */
const always = elitesWith({ fromLap: 1, chancePct: 100, perLapPct: 0, maxChancePct: 100 });

function runAt(difficulty: DifficultyId, lap: number, using = content, modifiers: string[] = []): RunState {
  const state = createRun(using, 1, { difficulty, modifiers, startCharmOffer: false }).state;
  state.lap = lap;
  return state;
}

describe('when elites appear', () => {
  it('Normal: none on laps 1-2, 10% from lap 3, rising to its cap of 25% by act 3', () => {
    const level = content.elites.levels.normal;
    expect(eliteChance(content, runAt('normal', 1))).toBe(0);
    expect(eliteChance(content, runAt('normal', 2))).toBe(0);
    expect(eliteChance(content, runAt('normal', 3))).toBe(level.chancePct);
    expect(eliteChance(content, runAt('normal', 4))).toBeGreaterThan(level.chancePct);
    expect(eliteChance(content, runAt('normal', 7))).toBe(level.maxChancePct);
    expect(eliteChance(content, runAt('normal', 10))).toBe(level.maxChancePct);
  });

  it('Hard and Hell start earlier and climb higher; Hell carries 2 affixes late; elite_swarm adds its share', () => {
    expect(content.elites.levels.hard.fromLap).toBeLessThan(content.elites.levels.normal.fromLap);
    expect(content.elites.levels.hell.maxChancePct).toBeGreaterThan(content.elites.levels.hard.maxChancePct);
    expect(content.elites.levels.hard.maxChancePct).toBeGreaterThan(content.elites.levels.normal.maxChancePct);
    expect(content.elites.levels.normal.maxPerWave).toBe(1);
    expect(affixCount(content.elites.levels.normal, 10)).toBe(1);
    expect(affixCount(content.elites.levels.hell, 1)).toBe(1);
    expect(affixCount(content.elites.levels.hell, 20)).toBe(2);
    expect(eliteChance(content, runAt('hell', 5, content, ['elite_swarm']))).toBe(eliteChance(content, runAt('hell', 5)) + 25);
  });

  it('never makes a boss, gate leader, pillar or fleeing thief an elite, and draws nothing for such a wave', () => {
    for (const id of ['stone_golem', 'alpha_wolf', 'rime_pillar', 'dice_demon']) expect(canBeElite(content, content.monsters[id])).toBe(false);
    expect(canBeElite(content, content.monsters['sand_wolf'])).toBe(true);
    const state = runAt('hell', 15, always);
    const rng = createRng(9);
    const before = rng.getState();
    expect(rollElites(always, state, ['stone_golem', 'alpha_wolf', 'rime_pillar'], rng)).toEqual([]);
    expect(rng.getState()).toBe(before);
  });

  it('draws no rng at all while the chance is zero', () => {
    const rng = createRng(4);
    const before = rng.getState();
    expect(rollElites(content, runAt('normal', 1), ['sand_wolf', 'sand_wolf'], rng)).toEqual([]);
    expect(rng.getState()).toBe(before);
  });

  it('is seeded: the same rng gives the same elites; the cap per wave holds; two affixes never share a tag', () => {
    const wave = ['skeleton_knight', 'imp', 'imp', 'gargoyle'];
    for (let seed = 1; seed <= 30; seed++) {
      const roll = (difficulty: DifficultyId, lap: number): ReturnType<typeof rollElites> => rollElites(always, runAt(difficulty, lap, always), wave, createRng(seed));
      expect(roll('hell', 15)).toEqual(roll('hell', 15));
      expect(roll('normal', 9).length).toBeLessThanOrEqual(1);
      const hell = roll('hell', 15);
      expect(hell.length).toBeLessThanOrEqual(always.elites.levels.hell.maxPerWave);
      for (const plan of hell) {
        expect(plan.affixes).toHaveLength(2);
        const tags = plan.affixes.map((id) => always.elites.affixes[id]?.tag);
        expect(new Set(tags).size).toBe(tags.length);
      }
    }
  });

  it('keeps affixes off monsters they clash with, and a summoner calls the weakest monster of the lap pool', () => {
    const cloudKnight = content.monsters['cloud_knight'];
    const shaman = content.monsters['mushroom_shaman'];
    if (!cloudKnight || !shaman) throw new Error('missing monsters');
    expect(monsterClashes(cloudKnight).has('enrage')).toBe(true);
    expect(monsterClashes(shaman).has('healer')).toBe(true);
    for (let seed = 1; seed <= 40; seed++) {
      const own = (id: string): string[] => rollElites(always, runAt('hard', 8, always), [id], createRng(seed)).flatMap((p) => p.affixes);
      expect(own('cloud_knight')).not.toContain('berserk');
      for (const affix of ['vampiric', 'warding', 'summoner']) expect(own('mushroom_shaman')).not.toContain(affix);
    }
    const state = runAt('normal', 3);
    const brute = content.monsters['cactus_brute'];
    if (!brute) throw new Error('no brute');
    const minion = minionFor(content, state, brute);
    const pool = new Set((content.wavePools['act1']?.waves ?? []).flat());
    expect(minion && pool.has(minion)).toBe(true);
    const weakest = Math.min(...[...pool].map((id) => content.monsters[id]).filter((m) => canBeElite(content, m)).map((m) => m?.hp ?? Infinity));
    expect(content.monsters[minion ?? '']?.hp).toBe(weakest);
    // The weakest monster of the pool has nobody weaker to call: it never rolls summoner.
    const weakestId = [...pool].find((id) => content.monsters[id]?.hp === weakest) ?? '';
    for (let seed = 1; seed <= 40; seed++) {
      for (const plan of rollElites(always, runAt('normal', 3, always), [weakestId], createRng(seed))) expect(plan.affixes).not.toContain('summoner');
    }
  });
});

describe('elites on the field', () => {
  it('the NEXT WAVE preview names the elites, and exactly those monsters spawn as elites', () => {
    const state = runAt('hard', 6, always);
    const first: GameEvent[] = [];
    const rng = createRng(21);
    spawnNextWave(always, state, rng, first);
    const shown = eventsOf(first, 'WaveSpawned')[0];
    const plans = state.nextElites ?? [];
    expect(plans.length).toBeGreaterThan(0);
    expect(shown?.nextElites).toEqual(plans);
    const second: GameEvent[] = [];
    spawnNextWave(always, state, rng, second);
    const appeared = eventsOf(second, 'EliteAppeared');
    expect(appeared.map((e) => e.uid)).toEqual(plans.map((p) => state.enemies[p.index]?.uid));
    expect(appeared.map((e) => e.affixes)).toEqual(plans.map((p) => p.affixes));
    for (const plan of plans) expect(state.enemies[plan.index]?.affixes).toEqual(plan.affixes);
  });

  it('leaves the field of a wave without elites untouched (no preview field, no tag)', () => {
    const state = runAt('normal', 1);
    const events: GameEvent[] = [];
    spawnNextWave(content, state, createRng(2), events);
    expect(state.nextElites).toBeUndefined();
    expect('nextElites' in (eventsOf(events, 'WaveSpawned')[0] ?? {})).toBe(false);
    expect(state.enemies.every((e) => e.affixes === undefined)).toBe(true);
  });

  it('never puts an affix on a gate fight, even on Hell with elites everywhere', () => {
    for (let lap = 1; lap <= 20; lap++) {
      const state = runAt('hell', lap, always);
      const events: GameEvent[] = [];
      spawnGate(always, state, events);
      expect(eventsOf(events, 'EliteAppeared')).toEqual([]);
      expect(state.enemies.every((e) => e.affixes === undefined)).toBe(true);
    }
  });

  it('runs stay deterministic with elites, and elites show up from Normal lap 3 on', () => {
    const record = (seed: number): string => {
      const log: GameEvent[] = [];
      const summary = playRun(content, seed, smartBot, 12000, (events) => log.push(...events), { difficulty: 'hard' });
      return JSON.stringify({ log, state: summary.state });
    };
    expect(record(5)).toBe(record(5));
    let lap = 1;
    const laps: number[] = [];
    for (let seed = 1; seed <= 6; seed++) {
      playRun(content, seed, smartBot, 12000, (events) => {
        for (const event of events) {
          if (event.type === 'LapStarted') lap = event.lap;
          if (event.type === 'EliteAppeared') laps.push(lap);
        }
      });
      lap = 1;
    }
    expect(laps.length).toBeGreaterThan(0);
    expect(Math.min(...laps)).toBeGreaterThanOrEqual(content.elites.levels.normal.fromLap);
  }, LONG_TEST_MS);
});

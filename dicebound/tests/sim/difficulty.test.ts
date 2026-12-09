import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { applyAction, legalActions } from '../../src/sim/apply';
import { playRun, randomBot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { difficultyUnlocked, lapsFor, runLaps, runReward, runShards } from '../../src/sim/difficulty';
import { createRun } from '../../src/sim/run';
import type { Content } from '../../src/data/content';
import type { GameEvent } from '../../src/sim/types';
import { content, eventsOf, noElites, noRoamers } from './helpers';

const MAX_ACTIONS = 8000;
const LONG_TEST_MS = 120_000;

/**
 * Event streams recorded before difficulties existed (RunReward is new and left out of the hash).
 * They are played with elites switched off (elites.json chance 0): such a run must not change at all.
 */
// Re-pinned when the charm pool grew to 55 (charm offers changed the runs; rules did not),
// and again when every tile got an item slot, more drop chances and plain finds (drops now roll differently),
// and again when the final gate began to allow retries (random 7 here, smart 42 with elites: a lost final gate used to end the run).
// Re-pinned with Bone Chip tree v2: a run with no tree now draws from smaller charm, relic and fate pools (20 charms, 7 relics and 2 fates are gated), so offers and drops differ. With every unlock node owned the old pins still hold (chipTreeRuns.test.ts).
// Re-pinned with the boss signature moves (docs/BOSS_SKILLS.md): only the 8 bosses' big moves changed; with their old `special` blocks restored the previous pins still hold.
const GOLDEN: Array<[string, number, number, string]> = [
  ['random', 7, 2480, 'f7e0ac52820fc7c7'],
  ['random', 42, 2562, 'b66510c8d1fb3246'],
  ['random', 20261206, 1095, 'b26b9d31b78aedab'],
  ['smart', 7, 3426, '7884b7521bbf6463'],
  ['smart', 42, 4006, 'c90ea0f49ae06676'],
  ['smart', 20261206, 4364, 'b56aba48b1509bc1'],
];
/** The same runs with elites as shipped (from lap 3 on Normal): pinned when elites came in (played without the purse and wanderers). */
// Re-pinned with the boss signature moves (docs/BOSS_SKILLS.md): only the 8 bosses' big moves changed; with their old `special` blocks restored the previous pins still hold.
const ELITE_GOLDEN: Array<[string, number, number, string]> = [
  ['random', 7, 2930, 'be1463e1fe42778b'],
  ['random', 42, 938, '88c2736b836fa47f'],
  ['random', 20261206, 975, 'f7a1ccda83bdf07e'],
  ['smart', 7, 5084, '59fb42523f7eb315'],
  ['smart', 42, 2912, 'a3eef514358856e1'],
  ['smart', 20261206, 4478, '8068409772315a56'],
];

function record(seed: number, bot: typeof randomBot, options?: Parameters<typeof playRun>[5], using: Content = content): { log: GameEvent[]; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(using, seed, bot, MAX_ACTIONS, (events) => log.push(...events), options);
  return { log, json: JSON.stringify({ log, state: summary.state }) };
}

describe('difficulty levels', () => {
  it('stores the level on the state, defaulting to normal, and survives a JSON round trip', () => {
    expect(createRun(content, 1).state.difficulty).toBe('normal');
    for (const difficulty of ['normal', 'hard', 'hell'] as const) {
      const { state } = createRun(content, 5, { difficulty, startCharmOffer: false });
      expect(state.difficulty).toBe(difficulty);
      expect(JSON.parse(JSON.stringify(state))).toEqual(state);
    }
  });

  it('plays the same Normal run, event for event, as before difficulties existed (and before elites, with their chance at 0)', () => {
    const off = noElites();
    for (const [name, seed, count, hash] of GOLDEN) {
      const { log } = record(seed, name === 'smart' ? smartBot : randomBot, undefined, off);
      const old = log.filter((event) => event.type !== 'RunReward');
      expect([name, seed, old.length, createHash('sha256').update(JSON.stringify(old)).digest('hex').slice(0, 16)]).toEqual([name, seed, count, hash]);
    }
  }, LONG_TEST_MS);

  it('plays the pinned Normal runs with elites', () => {
    const using = noRoamers();
    for (const [name, seed, count, hash] of ELITE_GOLDEN) {
      const { log } = record(seed, name === 'smart' ? smartBot : randomBot, undefined, using);
      const old = log.filter((event) => event.type !== 'RunReward');
      expect([name, seed, old.length, createHash('sha256').update(JSON.stringify(old)).digest('hex').slice(0, 16)]).toEqual([name, seed, count, hash]);
    }
  }, LONG_TEST_MS);

  it('gives the same run with difficulty "normal" as with no option at all', () => {
    expect(record(31, smartBot, { difficulty: 'normal' }).json).toBe(record(31, smartBot).json);
  });

  it('plays 10 laps on Normal, 15 on Hard, 20 on Hell, all within the acts and backdrops of laps.json', () => {
    expect(lapsFor(content, 'normal')).toBe(content.laps);
    expect(lapsFor(content, 'hard')).toHaveLength(15);
    expect(lapsFor(content, 'hell')).toHaveLength(20);
    const pairs = new Set(content.laps.map((lap) => `${lap.act}:${lap.theme}`));
    for (const id of ['hard', 'hell'] as const) {
      const laps = lapsFor(content, id);
      expect(laps.every((lap) => pairs.has(`${lap.act}:${lap.theme}`))).toBe(true);
      // More boss gates than Normal's four, and the last gate is still the dice demon.
      expect(laps.filter((lap) => lap.gate.kind === 'boss').length).toBeGreaterThan(4);
      expect(laps[laps.length - 1]?.gate.monsters).toEqual(['dice_demon']);
    }
    expect(runLaps(content, createRun(content, 1, { difficulty: 'hell' }).state)).toHaveLength(20);
  });

  it('opens Hard after a Normal win and Hell after a Hard win', () => {
    expect(difficultyUnlocked(content, { difficultyWins: {} }, 'normal')).toBe(true);
    expect(difficultyUnlocked(content, { difficultyWins: {} }, 'hard')).toBe(false);
    expect(difficultyUnlocked(content, { difficultyWins: { normal: 1 } }, 'hard')).toBe(true);
    expect(difficultyUnlocked(content, { difficultyWins: { normal: 3 } }, 'hell')).toBe(false);
    expect(difficultyUnlocked(content, { difficultyWins: { normal: 1, hard: 1 } }, 'hell')).toBe(true);
  });

  it('pays laps cleared x per-lap, plus a win bonus, times the level multiplier', () => {
    const { perLap, winBonus } = content.difficulty.shards;
    const normalWin = runShards(content, 'normal', true, 10);
    expect(normalWin.shards).toBe(Math.round((10 * perLap + winBonus) * content.difficulty.levels.normal.shardMultiplier));
    expect(normalWin.breakdown).toEqual({ laps: 10, perLap, winBonus, multiplier: content.difficulty.levels.normal.shardMultiplier });
    // A loss on lap 7 cleared six laps and earns no bonus.
    const hardLoss = runShards(content, 'hard', false, 7);
    expect(hardLoss.shards).toBe(Math.round(6 * perLap * content.difficulty.levels.hard.shardMultiplier));
    expect(hardLoss.breakdown.winBonus).toBe(0);
    expect(runShards(content, 'hell', true, 20).shards).toBeGreaterThan(runShards(content, 'hard', true, 15).shards);
  });

  it('announces the reward right after the run ends, matching runReward', () => {
    const log: GameEvent[] = [];
    const summary = playRun(content, 3, smartBot, MAX_ACTIONS, (events) => log.push(...events), { difficulty: 'hard' });
    const reward = eventsOf(log, 'RunReward');
    expect(reward).toHaveLength(1);
    expect(log[log.length - 1]?.type).toBe('RunReward');
    expect(log[log.length - 2]?.type).toBe('RunEnded');
    expect(reward[0]).toEqual({ type: 'RunReward', ...runReward(content, summary.state) });
  });

  it('rolls 2-3 distinct run modifiers on Hell only, announced at the start', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const { state, events } = createRun(content, seed, { difficulty: 'hell' });
      expect(state.modifiers.length).toBeGreaterThanOrEqual(2);
      expect(state.modifiers.length).toBeLessThanOrEqual(3);
      expect(new Set(state.modifiers).size).toBe(state.modifiers.length);
      expect(state.modifiers.every((id) => id in content.difficulty.modifiers)).toBe(true);
      expect(events[1]).toEqual({ type: 'RunModifiers', ids: state.modifiers });
    }
    for (const difficulty of ['normal', 'hard'] as const) {
      const { state, events } = createRun(content, 9, { difficulty });
      expect(state.modifiers).toEqual([]);
      expect(eventsOf(events, 'RunModifiers')).toEqual([]);
    }
  });

  it('lets a run be created with chosen modifiers', () => {
    const { state } = createRun(content, 1, { difficulty: 'hell', modifiers: ['venom_tide'] });
    expect(state.modifiers).toEqual(['venom_tide']);
  });

  it('bots finish runs on every difficulty, deterministically', () => {
    for (const difficulty of ['hard', 'hell'] as const) {
      for (let seed = 1; seed <= 6; seed++) {
        for (const bot of [randomBot, smartBot]) {
          const summary = playRun(content, seed, bot, MAX_ACTIONS, undefined, { difficulty });
          expect(summary.state.phase).toBe('ended');
          expect(legalActions(content, summary.state)).toEqual([]);
          if (summary.result === 'won') expect(summary.lap).toBe(lapsFor(content, difficulty).length);
        }
      }
      expect(record(11, smartBot, { difficulty }).json).toBe(record(11, smartBot, { difficulty }).json);
    }
  }, LONG_TEST_MS);

  it('continues a Hell run identically after a save/load', () => {
    let live = createRun(content, 77, { difficulty: 'hell' }).state;
    for (let i = 0; i < 40 && live.phase !== 'ended'; i++) live = applyAction(content, live, legalActions(content, live)[0] ?? { type: 'roll' }).state;
    let loaded = JSON.parse(JSON.stringify(live)) as typeof live;
    for (let i = 0; i < 60 && live.phase !== 'ended'; i++) {
      const action = legalActions(content, live)[0] ?? { type: 'roll' };
      live = applyAction(content, live, action).state;
      loaded = applyAction(content, loaded, action).state;
    }
    expect(loaded).toEqual(live);
  });
});

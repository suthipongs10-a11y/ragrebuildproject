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
const GOLDEN: Array<[string, number, number, string]> = [
  ['random', 7, 2116, 'e0da3ff8cfaec161'],
  ['random', 42, 1295, '496426754ee69c9b'],
  ['random', 20261206, 1160, '0ce623799ac63a02'],
  ['smart', 7, 3634, 'b144001d92572970'],
  ['smart', 42, 3373, '944e5576c09ec77d'],
  ['smart', 20261206, 3865, '9fcef895428eb32a'],
];
/** The same runs with elites as shipped (from lap 3 on Normal): pinned when elites came in (played without the purse and wanderers). */
const ELITE_GOLDEN: Array<[string, number, number, string]> = [
  ['random', 7, 2949, 'f8ad40eff3bbf08d'],
  ['random', 42, 1101, 'd1e1b8448f87a481'],
  ['random', 20261206, 1478, '8818be8955ee43e7'],
  ['smart', 7, 4638, '7cdc55f72b321508'],
  ['smart', 42, 3283, '569ae581c328656e'],
  ['smart', 20261206, 2917, 'b995876be46acc1a'],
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

  it('rolls 1-2 distinct run modifiers on Hell only, announced at the start', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const { state, events } = createRun(content, seed, { difficulty: 'hell' });
      expect(state.modifiers.length).toBeGreaterThanOrEqual(1);
      expect(state.modifiers.length).toBeLessThanOrEqual(2);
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

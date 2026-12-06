import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { playRun, randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { runLaps } from '../../src/sim/difficulty';
import { createRun } from '../../src/sim/run';
import type { GameEvent } from '../../src/sim/types';
import { content } from './helpers';

const MAX_ACTIONS = 12000;
const LONG_TEST_MS = 120_000;
const MAP = 'ebbing_reach';

function record(seed: number, bot: Bot): { count: number; hash: string; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(content, seed, bot, MAX_ACTIONS, (events) => log.push(...events), { mapId: MAP });
  const json = JSON.stringify({ log, state: summary.state });
  return { count: log.length, hash: createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16), json };
}

const REACH_GOLDEN: [string, number, number, string] = ['smart', 7, 4667, '8895e7040174b0bb'];

describe('Ebbing Reach runs', () => {
  it('plays 10 Normal laps, with Brinegrave at lap 5 and the Hollow Bell at lap 10', () => {
    const laps = runLaps(content, createRun(content, 1, { mapId: MAP }).state);
    expect(laps).toHaveLength(10);
    expect(laps[4]?.gate.kind).toBe('boss');
    expect(laps[4]?.gate.monsters[0]).toBe('brinegrave');
    expect(laps[9]?.gate).toEqual({ kind: 'boss', monsters: ['hollow_bell'] });
    expect(() => createRun(content, 1, { mapId: MAP, difficulty: 'hard' })).toThrow();
  });

  it('is deterministic: the same seed gives the same run', () => {
    expect(record(11, smartBot).json).toBe(record(11, smartBot).json);
  }, LONG_TEST_MS);

  it('matches its pinned golden run', () => {
    const [name, seed] = REACH_GOLDEN;
    const run = record(seed, name === 'smart' ? smartBot : randomBot);
    expect([name, seed, run.count, run.hash]).toEqual(REACH_GOLDEN);
  }, LONG_TEST_MS);

  it('bots finish runs and meet the tide, its tiles and the bosses’ mechanics', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      for (const bot of [smartBot, randomBot]) {
        const summary = playRun(content, seed, bot, MAX_ACTIONS, (events) => {
          for (const event of events) seen.add(event.type);
        }, { mapId: MAP });
        expect(summary.result).not.toBeNull();
      }
    }
    for (const type of ['TideTurned', 'TideFrozen', 'PawnSwept', 'PearlBedResolved', 'ShoalPity', 'UnitMarked', 'EnemySurged', 'LineReordered', 'TollChanged', 'GreatToll', 'BossPhaseChanged']) expect([type, seen.has(type)]).toEqual([type, true]);
  }, LONG_TEST_MS);
});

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

function record(mapId: string, seed: number, bot: Bot): { count: number; hash: string; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(content, seed, bot, MAX_ACTIONS, (events) => log.push(...events), { mapId });
  const json = JSON.stringify({ log, state: summary.state });
  return { count: log.length, hash: createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16), json };
}

// Gale Road event streams recorded before Cinderfrost Deeps existed: the new map must not change them.
const GALE_GOLDEN: Array<[string, number, number, string]> = [
  ['smart', 7, 4209, 'cc5af8d3830122dc'],
  ['random', 42, 3188, '0d037b40d04a6b6a'],
];
const CINDER_GOLDEN: [string, number, number, string] = ['smart', 7, 4597, '1710830943a86f59'];

describe('Cinderfrost Deeps runs', () => {
  it('plays 10 Normal laps in three zones, with Brannoch at lap 5 and Kaldrith (and three pillars) at lap 10', () => {
    const laps = runLaps(content, createRun(content, 1, { mapId: 'cinderfrost' }).state);
    expect(laps).toHaveLength(10);
    expect(laps[4]?.gate).toEqual({ kind: 'boss', monsters: ['brannoch'] });
    expect(laps[9]?.gate).toEqual({ kind: 'boss', monsters: ['kaldrith', 'rime_pillar', 'rime_pillar', 'rime_pillar'] });
    expect(() => createRun(content, 1, { mapId: 'cinderfrost', difficulty: 'hard' })).toThrow();
  });

  it('is deterministic: the same seed gives the same run', () => {
    expect(record('cinderfrost', 11, smartBot).json).toBe(record('cinderfrost', 11, smartBot).json);
  }, LONG_TEST_MS);

  it('matches its pinned golden run', () => {
    const [name, seed] = CINDER_GOLDEN;
    const run = record('cinderfrost', seed, name === 'smart' ? smartBot : randomBot);
    expect([name, seed, run.count, run.hash]).toEqual(CINDER_GOLDEN);
  }, LONG_TEST_MS);

  it('leaves Gale Road event for event as it was', () => {
    for (const [name, seed, count, hash] of GALE_GOLDEN) {
      const run = record('gale_road', seed, name === 'smart' ? smartBot : randomBot);
      expect([name, seed, run.count, run.hash]).toEqual([name, seed, count, hash]);
    }
  }, LONG_TEST_MS);

  it('bots finish runs; the gate fight sees the molten count and the bosses use their mechanics', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      for (const bot of [smartBot, randomBot]) {
        const summary = playRun(content, seed, bot, MAX_ACTIONS, (events, state) => {
          for (const event of events) {
            seen.add(event.type);
            if (event.type === 'GateFightStarted' && state.frostcrust) seen.add(`moltenAtGate:${state.frostcrust.moltenAtGate >= 0}`);
          }
        }, { mapId: 'cinderfrost' });
        expect(summary.result).not.toBeNull();
      }
    }
    for (const type of ['TilesFrozen', 'TileShattered', 'TileMoltenUsed', 'BoardBurn', 'PlatesChanged', 'BossPhaseChanged', 'UnitChilled', 'EnemyRallied', 'PoolLaid', 'moltenAtGate:true']) expect([type, seen.has(type)]).toEqual([type, true]);
  }, LONG_TEST_MS);
});

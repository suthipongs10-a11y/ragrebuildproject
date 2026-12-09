import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { playRun, randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { runLaps } from '../../src/sim/difficulty';
import { createRun } from '../../src/sim/run';
import type { Content } from '../../src/data/content';
import type { GameEvent } from '../../src/sim/types';
import { content, noElites, noRoamers } from './helpers';

const MAX_ACTIONS = 12000;
const LONG_TEST_MS = 120_000;

function record(mapId: string, seed: number, bot: Bot, using: Content = content): { count: number; hash: string; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(using, seed, bot, MAX_ACTIONS, (events) => log.push(...events), { mapId });
  const json = JSON.stringify({ log, state: summary.state });
  return { count: log.length, hash: createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16), json };
}

// Gale Road event streams recorded before Cinderfrost Deeps existed: the new map must not change them.
// Pin moved when the final gate began to allow retries (a lost final gate used to end the run).
// Re-pinned with Bone Chip tree v2: a run with no tree now draws from smaller charm, relic and fate pools (20 charms, 7 relics and 2 fates are gated), so offers and drops differ. With every unlock node owned the old pins still hold (chipTreeRuns.test.ts).
// Re-pinned with the boss signature moves (docs/BOSS_SKILLS.md): only the 8 bosses' big moves changed; with their old `special` blocks restored the previous pins still hold.
const GALE_GOLDEN: Array<[string, number, number, string]> = [
  ['smart', 7, 4130, '060099bed39ea882'],
  ['random', 42, 3097, '6a3e9bfd8b264035'],
];
const CINDER_GOLDEN: [string, number, number, string] = ['smart', 7, 4277, '2472905525cea54e'];
// The goldens above were recorded before elites and are played with their chance at 0; these are the same runs with elites
// (played without the purse and the wanderers, which came later: see roamerRuns.test.ts).
// Re-pinned with the boss signature moves (docs/BOSS_SKILLS.md): only the 8 bosses' big moves changed; with their old `special` blocks restored the previous pins still hold.
const GALE_ELITE_GOLDEN: Array<[string, number, number, string]> = [
  ['smart', 7, 5036, 'a0838f192ea68cb1'],
  ['random', 42, 1469, 'b09377734d89f75b'],
];
const CINDER_ELITE_GOLDEN: [string, number, number, string] = ['smart', 7, 4550, '418ac507a0939116'];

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

  it('matches its pinned golden run (elites off, and as shipped)', () => {
    for (const [golden, using] of [[CINDER_GOLDEN, noElites()], [CINDER_ELITE_GOLDEN, noRoamers()]] as const) {
      const [name, seed] = golden;
      const run = record('cinderfrost', seed, name === 'smart' ? smartBot : randomBot, using);
      expect([name, seed, run.count, run.hash]).toEqual(golden);
    }
  }, LONG_TEST_MS);

  it('leaves Gale Road event for event as it was (elites off), and pins it with elites', () => {
    for (const [goldens, using] of [[GALE_GOLDEN, noElites()], [GALE_ELITE_GOLDEN, noRoamers()]] as const) {
      for (const [name, seed, count, hash] of goldens) {
        const run = record('gale_road', seed, name === 'smart' ? smartBot : randomBot, using);
        expect([name, seed, run.count, run.hash]).toEqual([name, seed, count, hash]);
      }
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

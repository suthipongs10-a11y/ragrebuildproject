import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { Content } from '../../src/data/content';
import { playRun, randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import type { DifficultyId } from '../../src/data/difficultySchema';
import type { GameEvent } from '../../src/sim/types';
import { content, noPaths } from './helpers';

const MAX_ACTIONS = 12000;
const LONG_TEST_MS = 120_000;
const MAPS = ['classic', 'gale_road', 'cinderfrost', 'ebbing_reach'] as const;
type MapId = (typeof MAPS)[number];

function record(map: MapId, seed: number, bot: Bot, difficulty: DifficultyId = 'normal', using: Content = content): { count: number; hash: string; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(using, seed, bot, MAX_ACTIONS, (events) => log.push(...events), { mapId: map, difficulty });
  const json = JSON.stringify({ log, state: summary.state });
  return { count: log.length, hash: createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16), json };
}

// The cinderfrost pin moved when the final gate began to allow retries (a lost final gate used to end the run).
/** Pinned runs with everything as shipped before the skill paths, fortune spirits on: map, difficulty, seed, event count, log hash. */
// Re-pinned with Bone Chip tree v2: a run with no tree now draws from smaller charm, relic and fate pools (20 charms, 7 relics and 2 fates are gated), so offers and drops differ. With every unlock node owned the old pins still hold (chipTreeRuns.test.ts).
// Re-pinned with the boss signature moves (docs/BOSS_SKILLS.md): only the 8 bosses' big moves changed; with their old `special` blocks restored the previous pins still hold.
const SPIRIT_GOLDENS: Array<[MapId, DifficultyId, number, number, string]> = [
  ['classic', 'normal', 7, 4376, '290cee2e2f68f850'],
  ['gale_road', 'normal', 7, 4032, '499846ba86ffaf20'],
  ['cinderfrost', 'normal', 7, 3968, 'b38d48fc9df6caa8'],
  ['ebbing_reach', 'normal', 7, 3325, '66f9a4e57debe630'],
  ['classic', 'hard', 7, 3689, '1e0a2d6e3cccde3e'],
];

const SPIRIT_EVENTS = ['ComboFanfare', 'ComboResolved', 'SpiritCheck', 'SpiritArrived', 'GiftOffered', 'SpiritBlessingGranted', 'SpiritDeparted', 'JackpotPaid'];

describe('runs with fortune spirits', () => {
  it('are deterministic on every map', () => {
    for (const map of MAPS) expect(record(map, 13, smartBot).json).toBe(record(map, 13, smartBot).json);
  }, LONG_TEST_MS);

  it('match their pinned golden runs', () => {
    const off = noPaths();
    for (const golden of SPIRIT_GOLDENS) {
      const [map, difficulty, seed] = golden;
      const run = record(map, seed, smartBot, difficulty, off);
      expect([map, difficulty, seed, run.count, run.hash]).toEqual(golden);
    }
  }, LONG_TEST_MS);

  it('bots finish runs and meet every spirit event', () => {
    const seen = new Set<string>();
    for (const map of MAPS) {
      for (let seed = 1; seed <= 6; seed++) {
        for (const bot of [smartBot, randomBot]) {
          const summary = playRun(content, seed, bot, MAX_ACTIONS, (events) => {
            for (const event of events) seen.add(event.type);
          }, { mapId: map });
          expect(summary.result).not.toBeNull();
        }
      }
    }
    for (const type of SPIRIT_EVENTS) expect([type, seen.has(type)]).toEqual([type, true]);
  }, LONG_TEST_MS);
});

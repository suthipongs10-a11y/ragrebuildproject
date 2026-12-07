import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import type { GameEvent } from '../../src/sim/types';
import { content } from './helpers';

const MAX_ACTIONS = 12000;
const LONG_TEST_MS = 120_000;
const MAPS = ['classic', 'gale_road', 'cinderfrost', 'ebbing_reach'] as const;
type MapId = (typeof MAPS)[number];

function record(map: MapId, seed: number, difficulty: DifficultyId = 'normal'): { count: number; hash: string; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(content, seed, smartBot, MAX_ACTIONS, (events) => log.push(...events), { mapId: map, difficulty });
  const json = JSON.stringify({ log, state: summary.state });
  return { count: log.length, hash: createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16), json };
}

/** Pinned runs with everything as shipped, skill paths on: map, difficulty, seed, event count, log hash. */
// Pin moved when the final gate began to allow retries (a lost final gate used to end the run), and again with second
// paths: PathOffered / PathChosen carry `second` (classic hashes), and on gale_road a class learns a second path (+6 events).
const PATH_GOLDENS: Array<[MapId, DifficultyId, number, number, string]> = [
  ['classic', 'normal', 7, 3810, 'bfd079ecfe147a47'],
  ['gale_road', 'normal', 7, 4789, '39fd99c431af82e3'],
  ['cinderfrost', 'normal', 7, 4723, '913a9918426cbaf6'],
  ['ebbing_reach', 'normal', 7, 3952, 'db38f208b3dc3ae6'],
  ['classic', 'hard', 7, 6757, '49704bcf4f466db1'],
];

describe('runs with skill paths', () => {
  it('are deterministic on every map', () => {
    for (const map of MAPS) expect(record(map, 21).json).toBe(record(map, 21).json);
  }, LONG_TEST_MS);

  it('match their pinned golden runs', () => {
    for (const golden of PATH_GOLDENS) {
      const [map, difficulty, seed] = golden;
      const run = record(map, seed, difficulty);
      expect([map, difficulty, seed, run.count, run.hash]).toEqual(golden);
    }
  }, LONG_TEST_MS);

  it('the smart bot picks a path in most runs', () => {
    let chosen = 0;
    for (const map of MAPS) {
      playRun(content, 3, smartBot, MAX_ACTIONS, (events) => {
        chosen += events.filter((event) => event.type === 'PathChosen').length;
      }, { mapId: map });
    }
    expect(chosen).toBeGreaterThan(0);
  }, LONG_TEST_MS);
});

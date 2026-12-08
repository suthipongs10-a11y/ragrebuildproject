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
// Pin moved again when the mage paths were toned down (steeper power curve, lower chill/crit/ultimate numbers): a path cast now
// hits softer, so classic and gale_road fights (and the hard classic run) play out differently; cinderfrost and ebbing_reach did not move.
// Re-pinned with Bone Chip tree v2: a run with no tree now draws from smaller charm, relic and fate pools (20 charms, 7 relics and 2 fates are gated), so offers and drops differ. With every unlock node owned the old pins still hold (chipTreeRuns.test.ts).
// Re-pinned with the knight, warrior and archer paths (D14): those classes now take a path at Lv2 too. With those six paths
// removed from paths.json the previous pins (classic normal 4604 d2336751943bc3bd, ...) still hold; gale_road did not move.
// Moved again with their balance pass (charge 6, softer power curves, smaller Gatewarden shields); the six removed, still the old pins.
const PATH_GOLDENS: Array<[MapId, DifficultyId, number, number, string]> = [
  ['classic', 'normal', 7, 4287, '66578ee9e0f7ea6c'],
  ['gale_road', 'normal', 7, 4141, 'cf27aa4a7c3d6958'],
  ['cinderfrost', 'normal', 7, 3624, '8ac23417ec608484'],
  ['ebbing_reach', 'normal', 7, 3308, '14af06b3aaef91a8'],
  ['classic', 'hard', 7, 6293, '4587f3b808387f16'],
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

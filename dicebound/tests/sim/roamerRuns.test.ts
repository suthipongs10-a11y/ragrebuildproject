import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { playRun, randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import type { GameEvent } from '../../src/sim/types';
import type { Content } from '../../src/data/content';
import { content, noSpirits } from './helpers';

const MAX_ACTIONS = 12000;
const LONG_TEST_MS = 120_000;
const MAPS = ['classic', 'gale_road', 'cinderfrost', 'ebbing_reach'] as const;
type MapId = (typeof MAPS)[number];

function record(map: MapId, seed: number, bot: Bot, using: Content = content): { count: number; hash: string; json: string } {
  const log: GameEvent[] = [];
  const summary = playRun(using, seed, bot, MAX_ACTIONS, (events) => log.push(...events), { mapId: map });
  const json = JSON.stringify({ log, state: summary.state });
  return { count: log.length, hash: createHash('sha256').update(JSON.stringify(log)).digest('hex').slice(0, 16), json };
}

// The cinderfrost pin moved when the final gate began to allow retries (a lost final gate used to end the run).
/** Pinned runs with the Gadabout Purse and the wanderers on (as shipped) and the fortune spirits off: map, seed, event count, log hash. */
const ROAMER_GOLDENS: Array<[MapId, number, number, string]> = [
  ['classic', 7, 3481, '285c445109935ad9'],
  ['gale_road', 7, 4314, 'df1b629913837240'],
  ['cinderfrost', 7, 4684, '4d576f1482b4a0f6'],
  ['ebbing_reach', 7, 4016, 'ff8a28f82201e09c'],
];

const ROAMER_EVENTS = [
  'BountyPlaced', 'BountyGrew', 'BountyReach', 'BountyClaimed', 'WandererSpawned', 'WandererIntent', 'WandererMoved', 'WandererBlocked',
  'WandererIdled', 'WandererLeft', 'MossbellTipped', 'MossbellStallOpened', 'TollgnawTolled', 'TollgnawStole', 'TollgnawBeaten',
  'GlimmerhareStartled', 'GlimmerhareCaught', 'GiftChosen',
];

describe('runs with the purse and the wanderers', () => {
  it('are deterministic on every map: the same seed gives the same run', () => {
    for (const map of MAPS) expect(record(map, 11, smartBot).json).toBe(record(map, 11, smartBot).json);
  }, LONG_TEST_MS);

  it('match their pinned golden runs', () => {
    const off = noSpirits();
    for (const golden of ROAMER_GOLDENS) {
      const [map, seed] = golden;
      const run = record(map, seed, smartBot, off);
      expect([map, seed, run.count, run.hash]).toEqual(golden);
    }
  }, LONG_TEST_MS);

  it('bots finish runs and meet every purse and wanderer event', () => {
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
    for (const type of ROAMER_EVENTS) expect([type, seen.has(type)]).toEqual([type, true]);
  }, LONG_TEST_MS);
});

import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { playRun, randomBot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import type { GameEvent } from '../../src/sim/types';
import { content, noElites } from './helpers';

const LONG_TEST_MS = 120_000;
const UNLOCK_NODES = content.chipTree.order.filter((id) => content.chipTree.byId[id]?.kind === 'unlock');

/**
 * Pins from difficulty.test.ts as they stood before the Bone Chip tree v2 (elites off). Owning every unlock node and no
 * fork or loadout opens every pool and adds no number, so these runs must still play event for event as before: the
 * only thing v2 changed for a run without forks or loadout is which ids its pools may draw.
 */
// Re-pinned with the boss signature moves (docs/BOSS_SKILLS.md): only the 8 bosses' big moves changed; with their old `special` blocks restored the previous pins still hold.
const PRE_V2: Array<[string, number, number, string]> = [
  ['random', 7, 4198, '93b1bfe801aed57b'],
  ['smart', 7, 3723, 'c5b84b7030704628'],
  ['smart', 42, 3154, '750f33ff5f10ccd4'],
];

describe('Bone Chip tree v2 runs', () => {
  it('with every pool unlocked and no forks, plays exactly as before v2', () => {
    const off = noElites();
    for (const [name, seed, count, hash] of PRE_V2) {
      const log: GameEvent[] = [];
      playRun(off, seed, name === 'smart' ? smartBot : randomBot, 8000, (events) => log.push(...events), { perks: UNLOCK_NODES });
      const old = log.filter((event) => event.type !== 'RunReward');
      expect([name, seed, old.length, createHash('sha256').update(JSON.stringify(old)).digest('hex').slice(0, 16)]).toEqual([name, seed, count, hash]);
    }
  }, LONG_TEST_MS);

  it('bots finish runs with the full tree on either side of every fork, and with each loadout', () => {
    const all = content.chipTree.order;
    const forks = Object.fromEntries(all.filter((id) => content.chipTree.byId[id]?.kind === 'fork').map((id) => [id, 'b' as const]));
    const loadouts = Object.keys(content.chipTree.loadouts);
    loadouts.forEach((loadout, i) => {
      for (const sides of [{}, forks]) {
        const summary = playRun(content, 100 + i, i % 2 === 0 ? smartBot : randomBot, 12000, () => undefined, { perks: all, forks: sides, loadout });
        expect(summary.result).not.toBeNull();
      }
    });
  }, LONG_TEST_MS);
});

// `npx tsx tools/balance/chipTree.ts [runs]`: how much the Bone Chip tree is worth to a bot. Compares no tree against the
// full tree with the best side of every fork and the best loadout, both picked by greedy search (one fork at a time,
// the others on side a), on Normal and Hell. Prints a markdown table; nothing is written.
import { loadContent } from '../../src/data/content';
import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRun, randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import type { ForkChoices } from '../../src/sim/chipTree';
import type { RunOptions } from '../../src/sim/run';

const content = loadContent();
const RUNS = Number(process.argv[2] ?? 300);
const SEARCH_RUNS = Math.max(50, Math.floor(RUNS / 3));
const MAX_ACTIONS = 12000;
const FIRST_SEED = 1;

const tree = content.chipTree;
const all = tree.order.slice();
const forkIds = all.filter((id) => tree.byId[id]?.kind === 'fork');
const loadouts = Object.keys(tree.loadouts);

function winRate(bot: Bot, options: RunOptions, runs: number): number {
  let won = 0;
  for (let i = 0; i < runs; i++) if (playRun(content, FIRST_SEED + i, bot, MAX_ACTIONS, undefined, options).result === 'won') won++;
  return won / runs;
}

function bestSetup(difficulty: DifficultyId): { forks: ForkChoices; loadout: string | undefined } {
  const forks: ForkChoices = {};
  for (const id of forkIds) {
    const a = winRate(smartBot, { difficulty, perks: all, forks: { ...forks, [id]: 'a' } }, SEARCH_RUNS);
    const b = winRate(smartBot, { difficulty, perks: all, forks: { ...forks, [id]: 'b' } }, SEARCH_RUNS);
    forks[id] = b > a ? 'b' : 'a';
  }
  let loadout: string | undefined;
  let best = winRate(smartBot, { difficulty, perks: all, forks }, SEARCH_RUNS);
  for (const id of loadouts) {
    const rate = winRate(smartBot, { difficulty, perks: all, forks, loadout: id }, SEARCH_RUNS);
    if (rate > best) [best, loadout] = [rate, id];
  }
  return { forks, loadout };
}

const pct = (n: number): string => `${(n * 100).toFixed(1)}%`;
console.log(`| difficulty | bot | no tree | full tree, best forks | best forks / loadout |`);
console.log(`|---|---|---|---|---|`);
for (const difficulty of ['normal', 'hell'] as DifficultyId[]) {
  const best = bestSetup(difficulty);
  const sides = forkIds.map((id) => `${id}:${best.forks[id]}`).join(' ');
  for (const [name, bot] of [['random', randomBot], ['smart', smartBot]] as const) {
    const none = winRate(bot, { difficulty }, RUNS);
    const full = winRate(bot, { difficulty, perks: all, forks: best.forks, ...(best.loadout ? { loadout: best.loadout } : {}) }, RUNS);
    console.log(`| ${difficulty} | ${name} | ${pct(none)} | ${pct(full)} | ${sides} / ${best.loadout ?? 'none'} |`);
  }
}

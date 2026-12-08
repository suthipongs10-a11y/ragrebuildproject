// `npx tsx tools/balance/chipNodes.ts [runs] [difficulty]`: what each fork side is worth on its own to the smart bot.
// Base = every unlock node owned (the full pools) and no forks; each row adds one fork side. Prints a markdown table.
import { loadContent } from '../../src/data/content';
import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import type { RunOptions } from '../../src/sim/run';

const content = loadContent();
const RUNS = Number(process.argv[2] ?? 200);
const difficulty = (process.argv[3] ?? 'normal') as DifficultyId;
const tree = content.chipTree;
const unlocks = tree.order.filter((id) => tree.byId[id]?.kind === 'unlock');
const rate = (options: RunOptions): number => {
  let won = 0;
  for (let i = 0; i < RUNS; i++) if (playRun(content, 1 + i, smartBot, 12000, undefined, { difficulty, ...options }).result === 'won') won++;
  return Math.round((won / RUNS) * 1000) / 10;
};
const base = rate({ perks: unlocks });
console.log(`| node | side | win % | vs base ${base}% |\n|---|---|---|---|`);
for (const id of tree.order) {
  const kind = tree.byId[id]?.kind;
  if (kind === 'fork') {
    for (const side of ['a', 'b'] as const) {
      const r = rate({ perks: [...unlocks, id], forks: { [id]: side } });
      console.log(`| ${id} | ${side} | ${r} | ${(r - base).toFixed(1)} |`);
    }
  } else if (kind === 'loadout') {
    for (const opt of Object.keys(tree.loadouts).filter((l) => tree.loadouts[l]?.node === id)) {
      const r = rate({ perks: [...unlocks, id], loadout: opt });
      console.log(`| ${id} | ${opt} | ${r} | ${(r - base).toFixed(1)} |`);
    }
  }
}

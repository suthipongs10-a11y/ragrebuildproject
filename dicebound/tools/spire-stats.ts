/** Quick balance read for the Spire mode: `npm run spire:stats [runs]`. */
import { loadSpireContent } from '../src/data/spireContent';
import { playSpireRun, randomSpireBot, smartSpireBot } from '../src/sim/spire/bot';

const DEFAULT_RUNS = 200;
const content = loadSpireContent();
const runs = Number(process.argv[2] ?? DEFAULT_RUNS);

for (const [name, bot] of [['random', randomSpireBot], ['smart', smartSpireBot]] as const) {
  let wins = 0; let floors = 0; let turns = 0; let fights = 0;
  const diedAt: Record<number, number> = {};
  const combos: Record<string, number> = {};
  for (let seed = 1; seed <= runs; seed += 1) {
    const { state } = playSpireRun(content, seed, bot);
    if (state.won) wins += 1; else diedAt[state.floor] = (diedAt[state.floor] ?? 0) + 1;
    floors += state.floor; turns += state.stats.turns; fights += state.stats.fights;
    for (const [id, count] of Object.entries(state.stats.combos)) combos[id] = (combos[id] ?? 0) + count;
  }
  const pct = ((wins / runs) * 100).toFixed(1);
  console.log(`${name}: win ${pct}%  avg floor ${(floors / runs).toFixed(1)}  turns/fight ${(turns / fights).toFixed(1)}  turns/run ${(turns / runs).toFixed(0)}`);
  console.log(`  died at ${JSON.stringify(diedAt)}`);
  console.log(`  combos ${JSON.stringify(combos)}`);
}

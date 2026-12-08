// `npx tsx tools/balance/paths.ts`: the skill paths measured with the smart bot on the original map.
// Rows: paths off, paths on (the bot picks, tools pathSense.ts), and each path forced on its class (the other class
// still picks). Per row: win rate, average depth (laps reached), gates won per run; for "on", the win rate of runs by
// the path each class took. PATHS_RUNS (default 1000) runs per row; PATHS_DIFFS=normal,hard; PATHS_ROWS=off,on,<pathId>,...
// A row `only:<id>+<id>` keeps just those paths in paths.json (every other class has none, as before it had paths) and
// lets the smart bot pick: `only:<id>` is one path measured alone against `off`.
// RETRY_ATK / RETRY_HP override rules.finalGateRetry (percent per retry) for tuning. PATHS_FILE: a paths.json to measure
// in place of the shipped one (several variants can then run side by side).
import { readFileSync } from 'node:fs';
import { parseContent, RAW_CONTENT, type Content } from '../../src/data/content';
import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRun, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { lapsFor } from '../../src/sim/difficulty';

const RUNS = Number(process.env['PATHS_RUNS'] ?? 1000);
const MAX_ACTIONS = 12000;
const rules = RAW_CONTENT.rules as { finalGateRetry: { atkPctPerRetry: number; hpPctPerRetry: number } };
const retry = { atkPctPerRetry: Number(process.env['RETRY_ATK'] ?? rules.finalGateRetry.atkPctPerRetry), hpPctPerRetry: Number(process.env['RETRY_HP'] ?? rules.finalGateRetry.hpPctPerRetry) };
const pathsFile = process.env['PATHS_FILE'];
const rawPathsData: unknown = pathsFile ? JSON.parse(readFileSync(pathsFile, 'utf8')) : RAW_CONTENT.paths;
const raw = { ...RAW_CONTENT, rules: { ...rules, finalGateRetry: retry }, paths: rawPathsData as typeof RAW_CONTENT.paths };
const content = parseContent(raw);
const off: Content = parseContent({ ...raw, paths: { ...(raw.paths as Record<string, unknown>), enabled: false } });
const leaders = Object.keys(content.leaders);
const DIFFS = (process.env['PATHS_DIFFS'] ?? 'normal,hard').split(',') as DifficultyId[];
const ROWS = (process.env['PATHS_ROWS'] ?? ['off', 'on', ...Object.keys(content.paths.byId)].join(',')).split(',');

/** The smart bot, except that it takes `pathId` whenever it is on offer, and never switches its class off it. */
const forcing = (pathId: string): Bot => (c, state, actions, pick) => {
  const forced = state.phase === 'path' ? actions.find((a) => a.type === 'choosePath' && a.pathId === pathId) : undefined;
  const kept = actions.filter((a) => !(a.type === 'setActivePath' && a.classId === c.paths.byId[pathId]?.class));
  return forced ?? smartBot(c, state, kept, pick);
};

interface Row { wins: number; depth: number; gates: number; byPath: Map<string, { runs: number; wins: number }> }

function measureRow(using: Content, bot: Bot, difficulty: DifficultyId): Row {
  const row: Row = { wins: 0, depth: 0, gates: 0, byPath: new Map() };
  const laps = lapsFor(using, difficulty).length;
  for (let seed = 1; seed <= RUNS; seed++) {
    let gates = 0;
    const run = playRun(using, seed, bot, MAX_ACTIONS, (events) => {
      for (const event of events) if (event.type === 'GateFightEnded' && event.won) gates++;
    }, { leaderId: leaders[seed % leaders.length] ?? content.rules.startingLeader, difficulty });
    const won = run.result === 'won';
    if (won) row.wins++;
    row.depth += won ? laps : run.lap;
    row.gates += gates;
    for (const pathId of Object.values(run.state.pathByClass ?? {})) {
      const tally = row.byPath.get(pathId) ?? { runs: 0, wins: 0 };
      tally.runs++;
      if (won) tally.wins++;
      row.byPath.set(pathId, tally);
    }
  }
  return row;
}

const pct = (part: number, whole: number): string => (whole === 0 ? '-' : `${((100 * part) / whole).toFixed(1)}%`);
type RawPaths = { paths: Array<{ id: string }> } & Record<string, unknown>;
const only = (ids: string[]): Content => {
  const rawPaths = raw.paths as RawPaths;
  return parseContent({ ...raw, paths: { ...rawPaths, paths: rawPaths.paths.filter((p) => ids.includes(p.id)) } });
};
const contentFor = (id: string): Content => (id === 'off' ? off : id.startsWith('only:') ? only(id.slice('only:'.length).split('+')) : content);
const botFor = (id: string): Bot => (id === 'off' || id === 'on' || id.startsWith('only:') ? smartBot : forcing(id));

for (const difficulty of DIFFS) {
  console.log(`\n### ${difficulty} — ${RUNS} runs per row\n\n| row | win | avg depth | gates won/run | picked (on) |\n|---|---|---|---|---|`);
  for (const id of ROWS) {
    const row = measureRow(contentFor(id), botFor(id), difficulty);
    const picks = id === 'on' || id.startsWith('only:') ? [...row.byPath].map(([pathId, t]) => `${pathId} ${t.runs}× ${pct(t.wins, t.runs)}`).join(', ') : '';
    console.log(`| ${id} | ${pct(row.wins, RUNS)} | ${(row.depth / RUNS).toFixed(2)} | ${(row.gates / RUNS).toFixed(2)} | ${picks} |`);
  }
}

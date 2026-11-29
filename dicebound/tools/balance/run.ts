// `npm run balance`: three bots, 1,000 runs each, measured against the targets in CLAUDE.md §5.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../../src/data/content';
import { playRun, randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot, synergyBot } from '../../src/sim/bots/smartBot';
import { maxHp } from '../../src/sim/team';

const RUNS = 1000;
const MAX_ACTIONS = 6000;
const TARGET = { randomMax: 5, smartMin: 50, smartMax: 70, bossRounds: [8, 14], bossHp: [30, 60], upgradeMin: 10, upgradeMax: 60 };

const content = loadContent();
const leaders = Object.keys(content.leaders);
const pct = (part: number, whole: number): string => (whole === 0 ? '-' : `${((part / whole) * 100).toFixed(1)}%`);
const avg = (values: number[]): string => (values.length === 0 ? '-' : (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1));

interface GateStat { fights: number; wins: number; rounds: number[]; hpLeft: number[] }

interface Economy { earned: number; spent: Record<string, number>; left: number; stars: number; runs: number }

function measure(bot: Bot): { wins: number; turns: number; lostOnLap: number[]; gates: GateStat[]; upgraded: Map<string, number>; economy: Economy } {
  // Money is tallied over winning runs only: they are the ones that played the whole game.
  const economy: Economy = { earned: 0, spent: {}, left: 0, stars: 0, runs: 0 };
  const gates: GateStat[] = content.laps.map(() => ({ fights: 0, wins: 0, rounds: [], hpLeft: [] }));
  const lostOnLap = content.laps.map(() => 0);
  const upgraded = new Map<string, number>();
  let wins = 0;
  let turns = 0;
  for (let seed = 1; seed <= RUNS; seed++) {
    const upgradedThisRun = new Set<string>();
    let earned = 0;
    const spent: Record<string, number> = {};
    let gateLap = 0;
    let rounds = 0;
    const run = playRun(content, seed, bot, MAX_ACTIONS, (events, state) => {
      for (const event of events) {
        if (event.type === 'LapStarted') gateLap = event.lap;
        if (event.type === 'GoldChanged') {
          if (event.delta > 0) earned += event.delta;
          else spent[event.reason] = (spent[event.reason] ?? 0) - event.delta;
        }
        if (event.type === 'GateFightStarted') rounds = 0;
        if (event.type === 'RoundStarted') rounds = event.round;
        if (event.type === 'TileUpgraded') upgradedThisRun.add(state.board[event.index]?.tileId ?? '');
        if (event.type === 'GateFightEnded') {
          // LapStarted for the next lap comes after this event, so gateLap is still the lap just fought.
          const stat = gates[gateLap - 1];
          if (!stat) continue;
          stat.fights++;
          if (!event.won) continue;
          stat.wins++;
          stat.rounds.push(rounds);
          const alive = state.team.filter((u) => u.hp > 0);
          stat.hpLeft.push((100 * alive.reduce((sum, u) => sum + u.hp / maxHp(content, state, u), 0)) / Math.max(1, state.team.length));
        }
      }
    }, leaders[seed % leaders.length]);
    turns += run.turns;
    if (run.result === 'won') {
      wins++;
      for (const tileId of upgradedThisRun) upgraded.set(tileId, (upgraded.get(tileId) ?? 0) + 1);
      economy.runs++;
      economy.earned += earned;
      economy.left += run.state.gold;
      economy.stars += run.state.board.reduce((sum, tile) => sum + tile.stars, 0) / run.state.board.length;
      for (const [reason, amount] of Object.entries(spent)) economy.spent[reason] = (economy.spent[reason] ?? 0) + amount;
    } else lostOnLap[run.lap - 1] = (lostOnLap[run.lap - 1] ?? 0) + 1;
  }
  return { wins, turns, lostOnLap, gates, upgraded, economy };
}

const bots: Array<[string, string, Bot]> = [
  ['random', 'สุ่ม', randomBot],
  ['greedy', 'โลภ อัปทุกช่อง', smartBot],
  ['synergy', 'เน้นซินเนอร์จี', synergyBot],
];
const results = bots.map(([id, label, bot]) => ({ id, label, ...measure(bot) }));
const mark = (ok: boolean): string => (ok ? 'ผ่าน' : '**ไม่ผ่าน**');
const out: string[] = ['# BALANCE REPORT — DICEBOUND', '', `> สร้างโดย \`npm run balance\` · บอทละ ${RUNS} รัน หมุนผู้นำทีม 3 คน · ห้ามแก้มือ`, ''];

const randomRate = (100 * (results[0]?.wins ?? 0)) / RUNS;
const smartRates = results.slice(1).map((r) => (100 * r.wins) / RUNS);
const bestSmart = Math.max(...smartRates);
out.push('## เทียบกับเป้า (CLAUDE.md §5)', '', '| เป้า | วัดได้ | ผล |', '|---|---|---|');
out.push(`| บอทสุ่มชนะ < ${TARGET.randomMax}% | ${randomRate.toFixed(1)}% | ${mark(randomRate < TARGET.randomMax)} |`);
out.push(`| บอทฉลาดชนะ ${TARGET.smartMin}–${TARGET.smartMax}% | ${smartRates.map((r) => `${r.toFixed(1)}%`).join(' / ')} | ${mark(bestSmart >= TARGET.smartMin && bestSmart <= TARGET.smartMax)} |`);

out.push('', '## ผลรวมต่อบอท', '', '| บอท | ชนะ | ตาเฉลี่ยต่อรัน | แพ้ที่รอบ (1→' + content.laps.length + ') |', '|---|---|---|---|');
for (const r of results) out.push(`| ${r.label} | ${pct(r.wins, RUNS)} | ${(r.turns / RUNS).toFixed(1)} | ${r.lostOnLap.join(' · ')} |`);

for (const r of results.slice(1)) {
  out.push('', `## ด่านประตู — บอท ${r.label}`, '', `เป้าของบอส: ชนะใน ${TARGET.bossRounds.join('–')} ยก เหลือเลือด ${TARGET.bossHp.join('–')}%`, '', '| รอบ | ด่าน | สู้ | ชนะ | ยกเฉลี่ยเมื่อชนะ | เลือดเหลือเฉลี่ยเมื่อชนะ |', '|---|---|---|---|---|---|');
  r.gates.forEach((gate, i) => {
    const lap = content.laps[i];
    if (!lap) return;
    out.push(`| ${lap.lap} | ${lap.gate.kind} ${lap.gate.monsters[0]} | ${gate.fights} | ${pct(gate.wins, gate.fights)} | ${avg(gate.rounds)} | ${avg(gate.hpLeft)}% |`);
  });
}

out.push('', '## เศรษฐกิจในรันที่ชนะ (ค่าเฉลี่ยต่อรัน)', '', '| บอท | ทองที่ได้ | อัปช่อง | ร้านค้า | ซื้อทอยใหม่ | แคมป์ | เสียพนัน/โดนขโมย | เหลือตอนจบ | ดาวเฉลี่ยต่อช่อง |', '|---|---|---|---|---|---|---|---|---|');
for (const r of results) {
  const e = r.economy;
  const per = (value: number): string => (e.runs === 0 ? '-' : (value / e.runs).toFixed(0));
  out.push(`| ${r.label} | ${per(e.earned)} | ${per(e.spent['upgrade'] ?? 0)} | ${per(e.spent['shop'] ?? 0)} | ${per(e.spent['reroll'] ?? 0)} | ${per(e.spent['camp'] ?? 0)} | ${per((e.spent['gamble'] ?? 0) + (e.spent['stolen'] ?? 0))} | ${per(e.left)} | ${e.runs === 0 ? '-' : (e.stars / e.runs).toFixed(2)} |`);
}

const greedy = results[1];
if (greedy) {
  out.push('', '## ช่องที่ถูกอัปในรันที่ชนะ — บอทโลภ', '', `เป้า: ${TARGET.upgradeMin}–${TARGET.upgradeMax}% (สูงกว่า = แรงเกิน, ต่ำกว่า = ไม่มีใครอยากอัป)`, '', '| ช่อง | อัปใน % ของรันที่ชนะ | |', '|---|---|---|');
  for (const tile of Object.values(content.tiles).filter((t) => t.upgradable)) {
    const share = (100 * (greedy.upgraded.get(tile.id) ?? 0)) / Math.max(1, greedy.wins);
    out.push(`| ${tile.id} | ${share.toFixed(0)}% | ${share > TARGET.upgradeMax ? 'สูง' : share < TARGET.upgradeMin ? 'ต่ำ' : ''} |`);
  }
}
writeFileSync(fileURLToPath(new URL('../../docs/BALANCE_REPORT.md', import.meta.url)), `${out.join('\n')}\n`);
console.log(out.slice(4, 16).join('\n'));
console.log(out.slice(out.indexOf('## เศรษฐกิจในรันที่ชนะ (ค่าเฉลี่ยต่อรัน)'), out.indexOf('## เศรษฐกิจในรันที่ชนะ (ค่าเฉลี่ยต่อรัน)') + 7).join('\n'));
for (const r of results.slice(1, 2)) r.gates.forEach((g, i) => console.log(`lap ${i + 1} ${content.laps[i]?.gate.monsters[0]}: win ${pct(g.wins, g.fights)} rounds ${avg(g.rounds)} hp ${avg(g.hpLeft)}%`));

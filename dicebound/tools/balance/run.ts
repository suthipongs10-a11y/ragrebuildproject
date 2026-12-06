// `npm run balance`: three bots per difficulty, measured against the targets in CLAUDE.md §5 and difficulties.json.
// Every difficulty on the original map, plus each other map on Normal (reported separately).
// BALANCE_RUNS (default 1000) sets the runs per bot and scenario; BALANCE_ONLY=hard,gale_road limits the scenarios played.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../../src/data/content';
import { DIFFICULTY_IDS, type DifficultyId } from '../../src/data/difficultySchema';
import { randomBot, type Bot } from '../../src/sim/bots/randomBot';
import { smartBot, synergyBot } from '../../src/sim/bots/smartBot';
import { lossThirds, measure, scenarioLaps, type Measured, type Scenario } from './measure';

const RUNS = Number(process.env['BALANCE_RUNS'] ?? 1000);
const TARGET = { bossRounds: [8, 14], bossHp: [30, 60], upgradeMin: 10, upgradeMax: 60 };
/** Win-rate targets (percent) per level: random bot below `randomMax`, best smart bot within [smartMin, smartMax]. */
const WIN_TARGETS: Record<DifficultyId, { randomMax: number; smartMin: number; smartMax: number }> = {
  normal: { randomMax: 5, smartMin: 50, smartMax: 70 },
  hard: { randomMax: 1.5, smartMin: 30, smartMax: 45 },
  hell: { randomMax: 0.5, smartMin: 8, smartMax: 20 },
};
/** Maps other than the original are harder on purpose: their own targets (owner's brief for Gale Road). */
const MAP_TARGETS: Record<string, { randomMax: number; smartMin: number; smartMax: number }> = {
  gale_road: { randomMax: 5, smartMin: 35, smartMax: 50 },
};

const content = loadContent();
const pct = (part: number, whole: number): string => (whole === 0 ? '-' : `${((part / whole) * 100).toFixed(1)}%`);
const avg = (values: number[]): string => (values.length === 0 ? '-' : (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1));
const mark = (ok: boolean): string => (ok ? 'ผ่าน' : '**ไม่ผ่าน**');

const bots: Array<[string, string, Bot]> = [
  ['random', 'สุ่ม', randomBot],
  ['greedy', 'โลภ อัปทุกช่อง', smartBot],
  ['synergy', 'เน้นซินเนอร์จี', synergyBot],
];
type Result = Measured & { id: string; label: string };
const allScenarios: Scenario[] = [
  ...DIFFICULTY_IDS.map((difficulty): Scenario => ({ id: difficulty, difficulty })),
  ...content.maps.order.slice(1).map((mapId): Scenario => ({ id: mapId, difficulty: 'normal', mapId })),
];
const ONLY = (process.env['BALANCE_ONLY'] ?? allScenarios.map((s) => s.id).join(',')).split(',');
const scenarios = allScenarios.filter((s) => ONLY.includes(s.id));
const byId = new Map(scenarios.map((s) => [s.id, s]));
const results = new Map<string, Result[]>(scenarios.map((s) => [s.id, bots.map(([id, label, bot]) => ({ id, label, ...measure(content, bot, s, RUNS) }))]));
const lapsOf = (id: string): ReturnType<typeof scenarioLaps> => scenarioLaps(content, byId.get(id) ?? { id, difficulty: 'normal' });

const out: string[] = ['# BALANCE REPORT — DICEBOUND', '', `> สร้างโดย \`npm run balance\` · บอทละ ${RUNS} รันต่อระดับความยาก หมุนผู้นำทีม 3 คน · ห้ามแก้มือ`, ''];
out.push('## เทียบกับเป้า', '', 'แถว normal/hard/hell = แมพเดิม · แถวชื่อแมพ (เช่น gale_road) = แมพนั้นระดับ normal', '', '| ระดับ | เป้าบอทสุ่ม | วัดได้ | เป้าบอทฉลาด | วัดได้ (โลภ / ซินเนอร์จี) | ผล |', '|---|---|---|---|---|---|');
for (const [id, rs] of results) {
  const goal = MAP_TARGETS[id] ?? WIN_TARGETS[byId.get(id)?.difficulty ?? 'normal'];
  const random = (100 * (rs[0]?.wins ?? 0)) / RUNS;
  const smart = rs.slice(1).map((r) => (100 * r.wins) / RUNS);
  const best = Math.max(...smart);
  const ok = random < goal.randomMax && best >= goal.smartMin && best <= goal.smartMax;
  out.push(`| ${id} | < ${goal.randomMax}% | ${random.toFixed(1)}% | ${goal.smartMin}–${goal.smartMax}% | ${smart.map((r) => `${r.toFixed(1)}%`).join(' / ')} | ${mark(ok)} |`);
}

for (const [difficulty, rs] of results) {
  const laps = lapsOf(difficulty);
  out.push('', `## ${difficulty} — ผลรวมต่อบอท (${laps.length} รอบ)`, '', '| บอท | ชนะ | ตาเฉลี่ย | แพ้ช่วงต้น / กลาง / ท้าย | ยกประตูนานสุด | อีลิทต่อรัน | shards เฉลี่ย |', '|---|---|---|---|---|---|---|');
  for (const r of rs) {
    const thirds = lossThirds(r.lostOnLap).map((v) => `${v.toFixed(0)}%`).join(' / ');
    out.push(`| ${r.label} | ${pct(r.wins, RUNS)} | ${(r.turns / RUNS).toFixed(1)} | ${thirds} | ${r.longestGate} | ${(r.elites / RUNS).toFixed(1)} | ${(r.shards / RUNS).toFixed(1)} |`);
  }
  out.push('', `แพ้ที่รอบ (1→${laps.length}):`, '');
  for (const r of rs) out.push(`- ${r.label}: ${r.lostOnLap.join(' · ')}`);
  for (const r of rs.slice(1)) {
    out.push('', `### ด่านประตู ${difficulty} — บอท ${r.label}`, '', `เป้าของบอส: ชนะใน ${TARGET.bossRounds.join('–')} ยก เหลือเลือด ${TARGET.bossHp.join('–')}%`, '', '| รอบ | ด่าน | สู้ | ชนะ | ยกเฉลี่ยเมื่อชนะ | เลือดเหลือเฉลี่ยเมื่อชนะ |', '|---|---|---|---|---|---|');
    r.gates.forEach((gate, i) => {
      const lap = laps[i];
      if (lap) out.push(`| ${lap.lap} | ${lap.gate.kind} ${lap.gate.monsters.join('+')} | ${gate.fights} | ${pct(gate.wins, gate.fights)} | ${avg(gate.rounds)} | ${avg(gate.hpLeft)}% |`);
    });
  }
}

const normal = results.get('normal');
if (normal) {
  out.push('', '## เศรษฐกิจในรันที่ชนะ — normal (ค่าเฉลี่ยต่อรัน)', '', '| บอท | ทองที่ได้ | อัปช่อง | ร้านค้า | ซื้อทอยใหม่ | แคมป์ | เสียพนัน/โดนขโมย | เหลือตอนจบ | ดาวเฉลี่ยต่อช่อง |', '|---|---|---|---|---|---|---|---|---|');
  for (const r of normal) {
    const e = r.economy;
    const per = (value: number): string => (e.runs === 0 ? '-' : (value / e.runs).toFixed(0));
    out.push(`| ${r.label} | ${per(e.earned)} | ${per(e.spent['upgrade'] ?? 0)} | ${per(e.spent['shop'] ?? 0)} | ${per(e.spent['reroll'] ?? 0)} | ${per(e.spent['camp'] ?? 0)} | ${per((e.spent['gamble'] ?? 0) + (e.spent['stolen'] ?? 0))} | ${per(e.left)} | ${e.runs === 0 ? '-' : (e.stars / e.runs).toFixed(2)} |`);
  }
  const greedy = normal[1];
  if (greedy) {
    out.push('', '## ช่องที่ถูกอัปในรันที่ชนะ — normal บอทโลภ', '', `เป้า: ${TARGET.upgradeMin}–${TARGET.upgradeMax}% (สูงกว่า = แรงเกิน, ต่ำกว่า = ไม่มีใครอยากอัป)`, '', '| ช่อง | อัปใน % ของรันที่ชนะ | |', '|---|---|---|');
    for (const tile of Object.values(content.tiles).filter((t) => t.upgradable)) {
      const share = (100 * (greedy.upgraded.get(tile.id) ?? 0)) / Math.max(1, greedy.wins);
      out.push(`| ${tile.id} | ${share.toFixed(0)}% | ${share > TARGET.upgradeMax ? 'สูง' : share < TARGET.upgradeMin ? 'ต่ำ' : ''} |`);
    }
  }
}
// A partial run (BALANCE_ONLY / fewer runs) is for tuning: it prints but leaves the report alone.
if (scenarios.length === allScenarios.length && RUNS >= 1000) writeFileSync(fileURLToPath(new URL('../../docs/BALANCE_REPORT.md', import.meta.url)), `${out.join('\n')}\n`);
console.log(out.slice(4, 4 + 6 + scenarios.length).join('\n'));
for (const [difficulty, rs] of results) {
  console.log(`\n${difficulty}:`);
  for (const r of rs) console.log(`  ${r.id}: win ${pct(r.wins, RUNS)} losses early/mid/late ${lossThirds(r.lostOnLap).map((v) => v.toFixed(0)).join('/')}% lostOnLap ${r.lostOnLap.join(',')} longestGate ${r.longestGate}`);
  const greedy = rs[1];
  if (greedy) greedy.gates.forEach((g, i) => console.log(`    lap ${i + 1} ${lapsOf(difficulty)[i]?.gate.monsters[0]}: win ${pct(g.wins, g.fights)} (${g.fights}) rounds ${avg(g.rounds)} hp ${avg(g.hpLeft)}%`));
}

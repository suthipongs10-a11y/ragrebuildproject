// Game layer: profile, training, outfits, matchmaking, corner plans, rewards and ranking.
// It never touches fight rules: it builds two fighter specs and plans, hands them to the simulation through the viewer,
// and turns the result into progress. Save lives in the browser and, when the page has it, in the artifact database.
import { STYLES, STAT_TH, FIRST, CAMP, PLAN, PLAN_DEFAULT, MOVES, STYLE_PLAN, VENUE_RULES, RULES, LIVE, SPECIALS, SP_MAX, REST_AUTO, CUP_PRIZE, SKIP, SHOP, TITLES, FANS, ONBOARD } from './data.js';
import { buildCup, cupPlace, cupTimes, cupMatch, CUP_MIN } from './cup.js';
import { cleanPlan, cleanSpec, cleanStats, own, matchCfg as matchInput } from './match.js';
import { PLAN_TIPS } from './plantips.js';
import { simulate, SIM_VERSION } from './sim.js';
import { hasBad, NAME_STANDIN } from './badwords.js';
import { getLang, chooseLang, LANGS, T as inLang } from './i18n.js'; // inLang(): Thai put in the page's language, for text that never reaches the page (a share sheet)
import { siteRuntime } from './netdb.js';
import * as MON from './mon.js';
import { sceneArt, playScene, SCENE_KEYS } from './scenes.js';

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const KEYS = ['pow', 'kick', 'spd', 'def', 'end', 'chin'];
const baht = n => Math.round(n).toLocaleString('en-US');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- design data ----------
const START = { // starting stats per style; weaker styles at equal stats start with more
  puncher: {pow: 54, kick: 38, spd: 44, def: 42, end: 46, chin: 50}, kicker: {pow: 38, kick: 54, spd: 46, def: 42, end: 42, chin: 40},
  clinch: {pow: 46, kick: 48, spd: 40, def: 44, end: 52, chin: 54}, tech: {pow: 38, kick: 42, spd: 52, def: 54, end: 42, chin: 40}
};
const STYLE_NOTE = {
  puncher: 'หมัดหนัก ชุดหมัดต่อเนื่อง น็อกได้ด้วยหมัดเดียว แต่การ์ดหลวม', kicker: 'เตะแม่น คุมระยะวงนอก ก้านคออันตราย แต่คางไม่แข็ง',
  clinch: 'เดินบุกเข้ากอด ตีเข่า ตีศอก อึดและทน แต่ช้า', tech: 'เร็ว ป้องกันดี จับขา สวนกลับ แต่หมัดไม่หนัก'
};
const OPP_PLAN = STYLE_PLAN;
// Corner advice before a fight: the plan options that measurably help this style against that style (table from mass simulation).
function matchupTip(opp) {
  const row = (PLAN_TIPS[S.style] || {})['vs ' + STYLES.find(x => x.id === opp).th]; if (!row) return 'ดูเชิงยกแรกก่อน แล้วค่อยแก้แผนตอนพักยก';
  const pick = (pre, map, label) => { let best = null, bv = 4, worst = null, wv = -8; for (const k in map) { const v = row[pre + ':' + k]; if (v > bv) { bv = v; best = k; } if (v < wv) { wv = v; worst = k; } } return [best && label(map[best]), worst && label(map[worst])]; };
  const a = pick('ag', PLAN.ag, x => x), r = pick('rg', PLAN.range, x => x), t = pick('tg', PLAN.target, x => 'เน้น' + x);
  const good = [a[0], r[0], t[0]].filter(Boolean), bad = [a[1], r[1], t[1]].filter(Boolean);
  return 'เขาเป็นสาย' + STYLES.find(x => x.id === opp).th + ' ' + (good.length ? 'แผนที่ได้ผลกับสายนี้: ' + good.join(' · ') : 'ไม่มีแผนไหนได้เปรียบชัด ใช้แผนสมดุลแล้วดูเชิงก่อน') + (bad.length ? ' หลีกเลี่ยง: ' + bad.join(' · ') : '');
}
const ACTS = [
  {id: 'bag', th: 'กระสอบทราย', drill: 'bag', focus: 'punch', stat: ['pow'], fat: 12, note: 'เน้นต่อย เพิ่มหมัดศอก มีเตะและถีบสลับ'},
  {id: 'banana', th: 'เตะต้นกล้วย', drill: 'banana', focus: 'kick', stat: ['kick'], fat: 12, note: 'เน้นเตะ เพิ่มเตะเข่า แข้งแกร่ง'},
  {id: 'dummy', th: 'ถีบหุ่น', drill: 'dummy', focus: 'teep', stat: ['spd', 'def'], fat: 10, note: 'เน้นถีบ คุมระยะ เพิ่มความเร็วและป้องกัน'},
  {id: 'rope', th: 'กระโดดเชือก ชกลม', drill: 'skip', focus: 'jump', stat: ['spd'], fat: 8, note: 'กดกระโดดตอนเชือกมาถึงเท้า เร็วขึ้นเรื่อย ๆ ปิดท้ายด้วยชกลม เพิ่มความเร็วและความอึด'},
  {id: 'spar', th: 'ลงนวมซ้อมคู่', drill: 'spar', focus: 'guard', stat: ['def', 'chin'], fat: 16, note: 'ซ้อมกับเพื่อนร่วมค่าย ออกอาวุธและกดบังตอนเขาออกอาวุธ เพิ่มป้องกันและคาง เสี่ยงเจ็บ'},
  {id: 'run', th: 'วิ่ง', stat: ['end'], fat: 10, note: 'เพิ่มความอึด'},
  {id: 'fun', th: 'พักผ่อนหย่อนใจ', stat: [], fat: -14, note: 'ดูหนัง ตกปลา กินข้าวกับที่บ้าน อารมณ์ดีขึ้น'},
  {id: 'rest', th: 'พัก นวด', stat: [], fat: -32, note: 'ลดความล้า'}
];
// Mood: how the fighter feels. It lifts or drags training and, a little, the fight itself. Wins and time off raise it, losses and overwork lower it.
const MOODS = ['แย่มาก', 'แย่', 'ปกติ', 'ดี', 'ดีเยี่ยม'], MOOD_TRAIN = [.8, .9, 1, 1.1, 1.2], MOOD_FIGHT = [.96, .98, 1, 1.02, 1.04];
// Training while worn out can go wrong: no gain, more fatigue, a worse mood, sometimes a small injury.
const FAIL = {from: 50, perPoint: .9, lowMood: 1.2, fatigue: 8, hurt: .35};
// Staff: hired once, paid every morning. A coach lifts one kind of training; the masseur helps recovery.
const STAFF = [
  {id: 'punch', th: 'ครูหมัด', hire: 900, wage: 30, note: 'ซ้อมกระสอบทรายได้ผล +25% และคุมซ้อมกระสอบแทนให้ฟรีวันละครั้ง'},
  {id: 'kick', th: 'ครูเตะ', hire: 900, wage: 30, note: 'ซ้อมเตะต้นกล้วยได้ผล +25% และคุมซ้อมเตะแทนให้ฟรีวันละครั้ง'},
  {id: 'tech', th: 'ครูเชิง', hire: 900, wage: 30, note: 'ซ้อมถีบหุ่นและลงนวมได้ผล +25% และคุมซ้อมแทนให้ฟรีวันละครั้ง (หุ่นหรือลงนวม)'},
  {id: 'massage', th: 'หมอนวด', hire: 600, wage: 25, note: 'นอนพักลดล้าเพิ่มอีก 12 พักนวดลดเพิ่มอีก 10'}
];
const STAFF_ACT = {bag: 'punch', banana: 'kick', dummy: 'tech', spar: 'tech'};
// Training without pressing: a hired coach runs his own training once a day for free; otherwise a session can be
// paid for. The result is a solid "good" session (what a fair player gets by hand), never better than playing it well.
const AUTO = {q: .7, base: 80, perGym: 30};
const autoCost = () => AUTO.base + AUTO.perGym * S.gym;
const coachFree = a => { const c = STAFF_ACT[a.drill]; return !!c && S.staff.includes(c) && !(S.coachUsed && S.coachUsed.day === S.day && S.coachUsed.ids.includes(c)); };
function autoTrain(a, how) {
  if (S.slots < 1) return '';
  const cost = how === 'paid' ? autoCost() : 0;
  if (S.money < cost) return 'เงินไม่พอจ้างครูคุมซ้อม ต้องมี ฿ ' + baht(cost);
  S.money -= cost;
  if (how === 'coach') { const c = STAFF_ACT[a.drill], used = S.coachUsed && S.coachUsed.day === S.day ? S.coachUsed.ids : []; S.coachUsed = {day: S.day, ids: used.concat(c)}; }
  if (Math.random() * 100 < failPct(a)) { S.slots--; S.fatigue = clamp(S.fatigue + FAIL.fatigue, 0, 100); return a.th + ': ซ้อมพลาด ร่างกายล้าเกินไป' + moodUp(-1); }
  const w = {}, c = cap();
  if (a.drill) { const mix = a.drill === 'spar' ? {punch: .28, kick: .17, teep: .1, guard: .45} : DRILL_MIX[a.drill]; for (const k in mix) for (const s in KINDS[k].stat) w[s] = (w[s] || 0) + mix[k] * KINDS[k].stat[s]; }
  else a.stat.forEach(k => { w[k] = 1; });
  let sum = 0; for (const k in w) sum += w[k];
  const parts = sum ? Object.keys(w).map(k => { const room = Math.max(.12, 1 - Math.pow(S.stats[k] / c, 2)), g = 2.4 * 1.15 * (w[k] / sum) * room * (1 - S.fatigue / 160) * (1 + .1 * (S.gym - 1)) * boost(a), before = S.stats[k]; S.stats[k] = Math.min(c, S.stats[k] + Math.max(.02, g)); return [k, S.stats[k] - before]; })
    .filter(p => p[1] >= .05).sort((x, y) => y[1] - x[1]).map(p => STAT_TH[p[0]] + ' +' + p[1].toFixed(1)) : [];
  S.fatigue = clamp(S.fatigue + a.fat - (a.id === 'rest' && S.staff.includes('massage') ? 10 : 0), 0, 100); S.slots--;
  mission('train');
  return a.th + (how === 'coach' ? ' (' + STAFF.find(x => x.id === STAFF_ACT[a.drill]).th + 'คุมให้)' : ' (จ้างครูคุม ฿ ' + baht(cost) + ')') + ': ดี · ' + (parts.join(' · ') || 'ค่าพลังเต็มเพดานค่าย');
}
// every session left today, each on the weakest of the trainable stats, coaches first
function autoDay() {
  const out = []; let guard = 0;
  while (S.slots > 0 && guard++ < 6) {
    const score = a => Math.min(...a.stat.map(k => S.stats[k])) - (coachFree(a) ? 6 : 0); // a free coach session wins a near tie
    const a = ACTS.filter(x => x.stat.length).sort((x, y) => score(x) - score(y))[0];
    const how = coachFree(a) ? 'coach' : 'paid';
    if (how === 'paid' && S.money < autoCost()) { out.push('เงินไม่พอจ้างครูคุมซ้อมครั้งต่อไป (฿ ' + baht(autoCost()) + ')'); break; }
    out.push(autoTrain(a, how));
  }
  return out.join(' • ');
}
// One belt per league, fought for against its champion once the fighter is near the top of that league.
const BELTS = ['เข็มขัดงานวัด', 'เข็มขัดอำเภอ', 'เข็มขัดจังหวัด', 'เข็มขัดเวทีมาตรฐาน', 'เข็มขัดแชมป์ประเทศไทย', 'เข็มขัดแชมป์โลก'];
// Drill: the trainer calls strikes, the player presses them in time. What each strike trains, and how often each target calls for it.
const KINDS = {punch: {th: 'ต่อย', stat: {pow: 1}, key: ['a', 'j', 'arrowleft']}, elbow: {th: 'ศอก', stat: {pow: 1}, key: ['q', 'u']}, kick: {th: 'เตะ', stat: {kick: 1}, key: ['s', 'k', 'arrowdown']}, knee: {th: 'เข่า', stat: {kick: 1}, key: ['e', 'i']}, teep: {th: 'ถีบ', stat: {spd: .5, def: .5}, key: ['d', 'l', 'arrowright']}, guard: {th: 'บัง', stat: {def: 1, chin: .5}, key: ['f', ';', 'arrowup']}, jump: {th: 'กระโดด', stat: {spd: 1, end: .35}, key: [' ', 'w', 'g']}};
const DRILL_MIX = {skip: {jump: .7, punch: .2, kick: .1}, spar: {punch: .5, kick: .32, teep: .18}, bag: {punch: .45, elbow: .2, knee: .15, kick: .2}, banana: {punch: .15, kick: .6, knee: .25}, dummy: {punch: .25, kick: .2, teep: .55}};
const DRILL = {lead: 2.4, beat: .5, gap: .95, notes: 24, perfect: .085, good: .17, late: .25, focusBonus: 1.3, ahead: 1.7};
// where a fight is held: local challenges at the temple fair, ranked fights by league, the rope-fist bout at the old ground
const LEAGUE_VENUE = ['temple', 'temple', 'province', 'stadium', 'champ'];
const LEAGUES = [[0, 'เวทีงานวัด'], [1100, 'เวทีอำเภอ'], [1250, 'เวทีจังหวัด'], [1400, 'เวทีมาตรฐาน'], [1600, 'ศึกชิงแชมป์']];
const GYM_COST = [0, 1200, 2800, 5500, 9000];
const PRICE = {colors: {gold: 250, green: 250, purple: 250, pink: 250, orange: 250}, patterns: {stripe: 300, hem: 300, split: 400, zigzag: 500, check: 3000, tiger: 8000, flame: 15000, spark: 30000}, head: {mongkol: 600}, hair: {brown: 200, blond: 300, red: 300, silver: 300, blue: 350, green: 350, pink: 350, purple: 350}};
const LOOK_KIND = {shorts: 'colors', trim: 'colors', gloves: 'colors', pattern: 'patterns', head: 'head', hair: 'hair', band: 'colors'}; // what each part of the look is bought as (the skin tone is free; no arm band is free)
const LOOK0 = {shorts: 'red', trim: 'white', pattern: 'plain', gloves: 'red', head: 'none', hair: 'natural', skin: 'natural', band: 'none', beard: 'none'};
const noBeard = body => !!(API.ROSTER[body] && API.ROSTER[body][2] && API.ROSTER[body][2].beard); // a body that comes with a beard of its own
const SP_FAME = [30, 80, 160];      // fame needed for each extra signature move beyond the style's two
// Or learn one sooner from a visiting master, for money. Each move then trains up to level 3: a day's training slot,
// money and fatigue per level; the fight engine makes a higher level harder to stop and heavier (RULES.spLvAcc / spLvDmg).
const SP_LEARN = [1500, 2500, 4000], SP_UP = [0, 800, 1800], SP_UP_FAT = 12;
const MISSIONS = [{id: 'train', th: 'ซ้อมครบ 3 ครั้ง', need: 3, money: 100, fame: 0}, {id: 'win', th: 'ชนะ 1 ไฟต์', need: 1, money: 150, fame: 1}, {id: 'ranked', th: 'ขึ้นชกจัดอันดับ 1 ไฟต์', need: 1, money: 120, fame: 2}];
const SAVE_KEY = 'muayManagerSave1';
// The version shown on the page, and the same as a number: two players in a live match must run the same build (they each
// work the fight out themselves), so the older one reloads when it sees a newer one. Raise both with every release.
const VER = '2.86', BUILD = 286;

let API = null, S = null, tab = 'home', view = null, CLOUD = null, board = [], cloudNote = 'กำลังเชื่อมต่อ…', pending = null, mini = null, F = null, DR = null;

// ---------- save ----------
function newSave(name, body, style, look0) {
  const look = Object.assign({}, LOOK0, look0 ? cleanLook(look0) : null, {head: 'none'}), uniq = a => Array.from(new Set(a));
  return {v: 1, name, body, style, stats: Object.assign({}, START[style]), look,
    own: {colors: uniq(['red', 'blue', 'black', 'white', look.shorts, look.trim, look.gloves].concat(look.band === 'none' ? [] : [look.band])), patterns: uniq(['plain', look.pattern]), head: ['none'], hair: uniq(['natural', look.hair])}, mood: 2, staff: [], belts: [], title: 1, day: 1, slots: 3, ranked: 2, fatigue: 0, money: 500, fame: 0, rp: 1000, best: 1000,
    rec: {w: 0, l: 0, ko: 0}, gym: 1, chuek: 1, seed: Math.floor(Math.random() * 1e9), plan: Object.assign({}, PLAN_DEFAULT), log: [],
    sp: STYLES.find(x => x.id === style).sp.slice(), spOwn: STYLES.find(x => x.id === style).sp.slice(), mis: {day: 1, n: {}}, spLv: {}, rivals: [], rematch: 1, defendDue: 0, defends: 0, chDone: [], tour: null, tours: {}, updatedAt: Date.now()};
}
function loadLocal() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return valid(s) ? fix(s) : null; } catch (e) { return null; } }
function fix(s) { // fields added after a save was made
  const u = s.use && typeof s.use === 'object' ? s.use : (s.use = {}); // what the player uses (useCount below)
  if (!Array.isArray(u.days)) u.days = []; for (const k of ['a', 'f', 'end', 'rest']) if (!u[k] || typeof u[k] !== 'object') u[k] = {};
  if (typeof u.sess !== 'number') u.sess = 0; if (typeof u.secs !== 'number') u.secs = 0;
  if (!s.daily || typeof s.daily !== 'object') s.daily = {last: '', streak: 0}; // the daily reward (dailyDue below)
  if (!s.ad || typeof s.ad !== 'object' || !s.ad.n) s.ad = {d: '', n: {}}; if (typeof s.vip !== 'boolean') s.vip = false; if (PAID && !s.vip) { s.vip = true; s.own = s.own || {}; s.own.colors = Object.keys(API.COLORS); } // the bought app: everything the pack gives, from the start if (typeof s.adFights !== 'number') s.adFights = 0;
  if (s.look && !s.look.skin) s.look.skin = 'natural'; if (s.look && !s.look.band) s.look.band = 'none'; if (s.look && !s.look.beard) s.look.beard = 'none';
  const sp = STYLES.find(x => x.id === s.style).sp;
  if (!Array.isArray(s.spOwn)) s.spOwn = sp.slice();
  if (!Array.isArray(s.sp) || !s.sp.length) s.sp = sp.slice();
  if (!s.spLv || typeof s.spLv !== 'object') s.spLv = {};
  if (!Array.isArray(s.rivals)) s.rivals = [];
  if (!Array.isArray(s.chDone)) s.chDone = [];
  if (typeof s.rematch !== 'number') s.rematch = 1;
  if (typeof s.defendDue !== 'number') s.defendDue = 0;
  if (typeof s.defends !== 'number') s.defends = 0;
  if (!s.tours || typeof s.tours !== 'object') s.tours = {};
  if (s.tour === undefined) s.tour = null;
  if (!s.mis || typeof s.mis !== 'object' || !s.mis.n) s.mis = {day: s.day, n: {}};
  if (typeof s.chuek !== 'number') s.chuek = 1;
  if (!s.look.hair) s.look.hair = 'natural';
  if (!Array.isArray(s.own.hair)) s.own.hair = ['natural'];
  if (s.own.head.includes('band')) { s.own.head = s.own.head.filter(k => k !== 'band'); s.money += 350; } // the cloth band left the game: money back
  if (!API.HEADGEAR[s.look.head]) s.look.head = 'none';
  if (typeof s.mood !== 'number') s.mood = 2;
  if (!Array.isArray(s.staff)) s.staff = [];
  if (!Array.isArray(s.belts)) s.belts = [];
  if (!Array.isArray(s.honors)) { // the roll of honour (the trophy room): an older save has only what it holds now, without dates
    s.honors = s.belts.map(i => ({k: 'belt', i}));
    for (const t of Object.keys(s.tours || {})) for (let n = 1; n <= ((s.tours[t] || {}).wins || 0); n++) s.honors.push({k: 'cup', i: +t, n});
  }
  if (typeof s.title !== 'number') s.title = 1;
  if (hasBad(s.name)) s.name = NAME_STANDIN; // badwords.js: the name everyone sees
  if (!Array.isArray(s.build)) s.build = []; if (typeof s.merit !== 'number') s.merit = 0; // the shop (SHOP)
  if (typeof s.fans !== 'string' || (s.fans && !FANS.some(f => f.id === s.fans))) s.fans = ''; // the cheering section he takes to his fights (FANS)
  if (!Array.isArray(s.titles)) s.titles = []; if (typeof s.tag !== 'string' || !s.titles.includes(s.tag)) s.tag = ''; // titles (TITLES): owned, and the one worn
  return s;
}
// daily missions: progress counts up, the reward pays out the moment the target is reached
function mission(id, by) {
  if (S.mis.day !== S.day) S.mis = {day: S.day, n: {}};
  const m = MISSIONS.find(x => x.id === id), before = S.mis.n[id] || 0; S.mis.n[id] = before + (by || 1);
  if (before < m.need && S.mis.n[id] >= m.need) { S.money += m.money; S.fame += m.fame; return 'ภารกิจสำเร็จ: ' + m.th + ' ได้ ฿ ' + m.money + (m.fame ? ' ★ ' + m.fame : ''); }
  return '';
}
function unlockSpecials() { // more fame opens more signature moves to choose from
  const locked = SPECIALS.filter(k => !S.spOwn.includes(k)), have = S.spOwn.length - 2;
  if (locked.length && have < SP_FAME.length && S.fame >= SP_FAME[have]) { S.spOwn.push(locked[0]); return 'ปลดท่าไม้ตายใหม่: ' + MOVES[locked[0]].th; }
  return '';
}
function valid(s) { return s && s.v === 1 && typeof s.name === 'string' && START[s.style] && API.ROSTER[s.body] && s.stats && KEYS.every(k => typeof s.stats[k] === 'number'); }
// What the player uses, counted in his save: which buttons, which kinds of training and fight, whether fights are watched
// to the end, how round breaks end, how long the game is open and on which days. Read by tools/tester-report.mjs.
// No names, nothing typed, nothing about the device: counts only.
let useSecs = 0;
const realDay = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function useCount(group, key) { if (!S || !S.use) return; const g = S.use[group]; if (!g || (!own(g, key) && Object.keys(g).length >= 160)) return; g[key] = (g[key] || 0) + 1; }
// Where this device first came from (kept from its first visit): ?from= (the itch.io page adds from=itch), utm_source or
// ref, else the site it was linked from, else the shell it runs in, else direct. With the device's language and time
// zone, in the player's private save (never on the ranking), for the owner's counts (tools/rank-admin.mjs sources).
function srcNow() {
  if (window.MUAY_PORTAL) return String(window.MUAY_PORTAL).slice(0, 24); // (its referrer is the portal's own frame)
  try {
    const q = new URLSearchParams(location.search), p = q.get('from') || q.get('utm_source') || q.get('ref');
    if (p) return p.toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 24);
    const r = document.referrer ? new URL(document.referrer).hostname : '';
    if (r && r !== location.hostname) return /itch\.(io|zone)$/.test(r) ? 'itch' : /tiktok\./.test(r) ? 'tiktok' : /(^|\.)(facebook|fb)\./.test(r) ? 'facebook' : /google\./.test(r) ? 'google' : r.replace(/^www\./, '').slice(0, 40);
  } catch (e) { /* no URL */ }
  return window.MuayDesktop ? 'desktop' : window.MuayNative ? 'app' : 'direct';
}
const FIRST_SRC = (() => { let f = null; try { f = JSON.parse(localStorage.getItem('muaySrc')); } catch (e) { /* none */ } if (!f || !f.s) { f = {s: srcNow(), t: Date.now()}; try { localStorage.setItem('muaySrc', JSON.stringify(f)); } catch (e) { /* this visit */ } } return f; })();
function useOpen() { if (!S || !S.use) return; const u = S.use, d = realDay(); u.sess++;
  if (!u.src) u.src = FIRST_SRC.s; try { u.lang = String(navigator.language || '').slice(0, 16); u.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; u.ui = getLang(); } catch (e) { /* no Intl */ } if (!u.first) u.first = d; if (u.days[u.days.length - 1] !== d) u.days = u.days.concat(d).slice(-60); }
setInterval(() => { if (S && !document.hidden) { useSecs += 5; if (useSecs >= USE_SAVE && view !== 'create') save(); } }, 5000); // counted into the save every USE_SAVE s
const USE_SAVE = 30;
let cloudTimer = 0, cloudBusy = false, cloudDirty = false;
// how fast this device draws his fights (pictures a second, over the fight on now): kept in the save for the owner's numbers
function useFps() { if (!F || F.live || !F.began || !S || !S.use) return; const sec = (performance.now() - F.at0) / 1000; if (sec >= 8) S.use.fps = Math.round((API.frames() - F.fr0) / sec); }
function save() {
  useFps();
  if (S.use) { S.use.secs += useSecs; useSecs = 0; const d = realDay(); if (S.use.days[S.use.days.length - 1] !== d) S.use.days = S.use.days.concat(d).slice(-60); }
  S.updatedAt = Date.now();
  if (CLOUD && CLOUD.key && !CLOUD.dead && (!S._k || S._k.id !== CLOUD.key.id)) S._k = CLOUD.key; // a spare of the player's key, on this device only (never sent: pushCloud)
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: progress lasts for this visit only */ }
  if (CLOUD && !CLOUD.dead) { cloudDirty = true; clearTimeout(cloudTimer); cloudTimer = setTimeout(pushCloud, 2500); }
}
// This device's key no longer opens the player: he was moved to another device with a code. Nothing more is written
// from here, and the screen says so (the fight on screen, if any, is left to finish first).
function keyDead(e) {
  if (!CLOUD || !CLOUD.acct) return false; if (CLOUD.dead) return true;
  if (!e || e.code !== 'permission_denied') return false;
  if (!S) { CLOUD.acct.forget(); location.reload(); return true; } // no fighter here either: this device simply starts as a new player
  CLOUD.dead = true; clearTimeout(cloudTimer); cloudNote = 'ย้ายไปเครื่องอื่นแล้ว'; if (!F) render(); return true;
}
async function pushCloud() {
  if (!CLOUD || CLOUD.dead || cloudBusy || !cloudDirty || !S) return;
  cloudBusy = true; cloudDirty = false;
  try {
    const copy = JSON.parse(JSON.stringify(S)); delete copy._k; // the key stays on the device
    await CLOUD.db.collection('data/users/' + CLOUD.uid).doc('save').set(copy);
    await CLOUD.db.doc('board/' + CLOUD.uid).set(boardDoc());
    cloudNote = 'ออนไลน์ บันทึกแล้ว';
  } catch (e) { if (keyDead(e)) { cloudBusy = false; return; } cloudNote = 'บันทึกออนไลน์ไม่ได้ ใช้การบันทึกในเครื่อง'; }
  cloudBusy = false; if (cloudDirty) cloudTimer = setTimeout(pushCloud, 2500);
}
// This player's line in the leaderboard. seen: when he was last here on the server's clock (others show him as online
// while it is fresh; 0 once he has closed or hidden the game); in: the live match he is in or watching.
const boardDoc = off => ({name: S.name, rp: S.rp, w: S.rec.w, l: S.rec.l, d: S.rec.d || 0, ko: S.rec.ko, body: S.body, style: S.style, look: S.look, stats: roundStats(S.stats), t: Date.now(), seen: off || document.hidden ? 0 : now(), in: F && F.live && F.clock ? F.live.key : '', vip: !!S.vip, tag: S.tag || ''});
async function cloudInit() {
  try {
    // inside claude.ai the artifact runtime holds the store; on the game's own website, the site's /api does
    const rt = window.claude && window.claude.use ? window.claude : await siteRuntime(undefined, S && S._k);
    if (!rt) { cloudNote = 'ออฟไลน์ บันทึกในเครื่องนี้'; return; }
    const [db, user] = await Promise.all([rt.use('db'), rt.use('user')]);
    const uid = db && user ? await user.id() : null;
    if (!uid) { cloudNote = 'ออฟไลน์ บันทึกในเครื่องนี้'; if (tab === 'rank' || tab === 'home') render(); return; }
    CLOUD = {db, uid, key: rt.key || null, site: !!rt.site, acct: rt.account || null, call: rt.call || null, ride: rt.ride || null}; CH.skew = rt.skew || 0; if (rt.setPace) rt.setPace(pollPace); cloudNote = 'ออนไลน์'; if (CLOUD.ride) CLOUD.ride('challenges', () => ({chat: CT.polled}), chatGot); if (window.MUAY_GL_TRY) siteLog('gl: the 3D context opened on try ' + window.MUAY_GL_TRY); // acct: moving to another device and being forgotten (the game's own website only)
    if (rt.site) { setInterval(checkBuild, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) checkBuild(); }); checkBuild(); }
    document.addEventListener('visibilitychange', () => presence(document.hidden)); window.addEventListener('pagehide', () => presence(true));
    let snap; try { snap = await db.collection('data/users/' + uid).doc('save').get(); } catch (e) { if (keyDead(e)) return; throw e; }
    const c = snap.exists ? snap.data() : null, had = !!S;
    if (valid(c) && (!S || (c.updatedAt || 0) > (S.updatedAt || 0))) { S = fix(JSON.parse(JSON.stringify(c))); /* a copy: stored data can come back locked, and the save grows new fields */ try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* fine */ } if (!had) useOpen(); if (!F) go('home'); }
    else if (S) save();
    await loadBoard(); chSubscribe();
    try { const w = new URLSearchParams(location.search).get('watch'); if (w) { CH.follow = w.slice(0, 200); history.replaceState(null, '', location.pathname); } } catch (e) { /* no link */ }
  } catch (e) { cloudNote = 'ออฟไลน์ บันทึกในเครื่องนี้'; }
  if (view === 'create') { const box = $('gClaimBox'); if (box && !box.innerHTML) box.innerHTML = claimBoxHtml(); }
  else if (!F) render();
}
async function loadBoard() {
  if (!CLOUD) return;
  try {
    const q = await CLOUD.db.collection('board').orderBy('rp', 'desc').limit(60).get();
    board = q.docs.map(d => ({id: d.id, d: d.data() || {}})).filter(x => x.id !== CLOUD.uid && typeof x.d.rp === 'number' && typeof x.d.name === 'string')
      .map(x => ({id: x.id, real: true, name: API.cleanName(x.d.name) || 'นักมวย', rp: clamp(Math.round(x.d.rp), 0, 4000), w: x.d.w | 0, l: x.d.l | 0, d: x.d.d | 0, ko: x.d.ko | 0,
        body: own(API.ROSTER, x.d.body) ? x.d.body : 'c', style: own(START, x.d.style) ? x.d.style : 'tech', look: cleanLook(x.d.look), stats: cleanStats(x.d.stats), seen: +x.d.seen || 0, in: typeof x.d.in === 'string' ? x.d.in.slice(0, 120) : '', vip: x.d.vip === true, tag: titleOf(x.d.tag) ? x.d.tag : ''}));
    CH.boardAt = Date.now();
  } catch (e) { /* the built-in rivals still fill the table */ }
}
const roundStats = st => { const o = {}; KEYS.forEach(k => { o[k] = Math.round(st[k]); }); return o; };
function cleanLook(l) { l = l || {}; const pick = (map, v, d) => (own(map, v) ? v : d); return {shorts: pick(API.COLORS, l.shorts, 'blue'), trim: pick(API.COLORS, l.trim, 'white'), gloves: pick(API.COLORS, l.gloves, 'blue'), pattern: pick(API.PATTERNS, l.pattern, 'plain'), head: pick(API.HEADGEAR, l.head, 'none'), hair: pick(API.HAIR, l.hair, 'natural'), skin: pick(API.SKINS, l.skin, 'natural'), band: pick(API.BANDS, l.band, 'none'), beard: pick(API.BEARDS, l.beard, 'none')}; }

// ---------- derived values ----------
const total = st => KEYS.reduce((a, k) => a + st[k], 0);
const overall = st => Math.round(total(st) / 6);
const league = rp => { let i = 0; LEAGUES.forEach((l, k) => { if (rp >= l[0]) i = k; }); return i; };
const cap = () => 62 + S.gym * 7;
const fatigueMul = () => 1 - Math.max(0, S.fatigue - 40) / 200;
const NIGHT = 45; // fatigue a night's sleep takes away
const coachOf = a => S.staff.includes(STAFF_ACT[a.id]);
// the shop (SHOP in data.js): what is built, and what that gives
const built = id => (S.build || []).includes(id), shopOf = id => SHOP.build.find(x => x.id === id);
const slotsMax = () => 3 + (built('ring') ? shopOf('ring').slots : 0);
const dailyPrice = d => d.base + d.perLeague * league(S.rp), meritPrice = () => Math.round(SHOP.merit.base * Math.pow(SHOP.merit.grow, S.merit || 0) / 50) * 50;
// a title as a small label before a name; '' for none or one the game does not know
const titleOf = id => TITLES.find(t => t.id === id), tagHtml = id => { const t = id && titleOf(id); return t ? '<i class="ttl">' + t.th + '</i> ' : ''; };
// the patterns a new fighter may pick: not the dear ones (PRICE.patterns 2,000 and up)
const FREE_PATTERNS = () => { const o = {}; for (const k in API.PATTERNS) if (!(PRICE.patterns[k] >= 2000)) o[k] = API.PATTERNS[k]; return o; };
// more ranked fights today (SHOP.extra)
const extraToday = () => (S.rkBuy && S.rkBuy.day === S.day ? S.rkBuy.n : 0), extraPrice = () => (SHOP.extra.base + SHOP.extra.perLeague * league(S.rp)) * (extraToday() + 1);
const extraBtn = () => extraToday() >= SHOP.extra.max ? '<span class="hint">วันนี้ซื้อไฟต์เพิ่มครบ ' + SHOP.extra.max + ' ไฟต์แล้ว</span>' : '<button class="btn" data-act="shop" data-v="extra"' + (S.money < extraPrice() ? ' disabled' : '') + '>ซื้อเพิ่ม 1 ไฟต์ ฿ ' + baht(extraPrice()) + '</button>';
// the cheering section: its price for a fight, and the choice on the screen before the bell
const fansOf = id => FANS.find(f => f.id === id), fansPrice = f => f.base + f.perLeague * league(S.rp);
function fansHtml() {
  const b = (id, label) => '<button class="btn seg" data-act="fans" data-v="' + id + '" aria-pressed="' + (S.fans === id) + '">' + label + '</button>';
  const f = fansOf(S.fans), short = f && S.money < fansPrice(f);
  return art('fans-crowd', 'fansimg opt') + '<div class="fld">กองเชียร์ <small>จ่ายตอนขึ้นเวทีทุกไฟต์ที่พาไป</small></div><div class="seg3">' + b('', 'ไม่พา') + FANS.map(x => b(x.id, x.th.replace('กองเชียร์', '') + ' ฿ ' + baht(fansPrice(x)))).join('') + '</div>' +
    '<p class="hint">' + (f ? f.note + ' · ชนะได้ชื่อเสียงเพิ่ม ' + f.fame + (short ? ' · <b>เงินไม่พอ ไฟต์นี้จะไม่ได้พาไป</b>' : '') : 'พากองเชียร์ไปด้วย: ป้ายชื่อนักมวยของคุณในอัฒจันทร์ คนดูเชียร์ดังขึ้น') + '</p>';
}
const boughtToday = id => !!(S.shopDay && S.shopDay.day === S.day && S.shopDay.ids.includes(id));
const boost = a => MOOD_TRAIN[S.mood] * (coachOf(a) ? 1.25 : 1) * (built('weights') ? 1 + shopOf('weights').train : 1);
const failPct = a => a.stat.length ? Math.round(Math.max(0, S.fatigue - FAIL.from) * FAIL.perPoint * (S.mood <= 1 ? FAIL.lowMood : 1)) : 0;
function moodUp(n) { const b = S.mood; S.mood = clamp(S.mood + n, 0, 4); return S.mood === b ? '' : ' อารมณ์' + (n > 0 ? 'ดีขึ้น' : 'แย่ลง') + 'เป็น "' + MOODS[S.mood] + '"'; }
function playerSpec() { const st = {}, m = fatigueMul() * MOOD_FIGHT[S.mood]; KEYS.forEach(k => { st[k] = clamp(Math.round(S.stats[k] * m), 20, 100); }); return {name: S.name, first: S.name, style: S.style, stats: st, skin: 0, sp: S.sp.slice(), spLv: Object.assign({}, S.spLv || {})}; }
const spLv = k => (S.spLv && S.spLv[k]) || 1;
// opponents train their signature moves too: one level per two leagues, champions one more
function oppSpLv(style, lg, champ) { const lv = Math.min(SP_MAX, 1 + Math.floor(lg / 2) + (champ ? 1 : 0)), o = {}; STYLES.find(x => x.id === style).sp.forEach(k => { o[k] = lv; }); return o; }
function makeStats(style, T, R) { const b = START[style], sum = total(b), st = {}; KEYS.forEach(k => { st[k] = clamp(Math.round(b[k] * T / sum + (R() - .5) * 8), 22, 99); }); return st; }
function randomLook(R) { const cs = Object.keys(API.COLORS), ps = Object.keys(API.PATTERNS), hs = Object.keys(API.HEADGEAR); const L = {shorts: cs[Math.floor(R() * cs.length)], trim: cs[Math.floor(R() * cs.length)], gloves: cs[Math.floor(R() * cs.length)], pattern: ps[Math.floor(R() * ps.length)], head: hs[Math.floor(R() * hs.length)], hair: R() < .7 ? 'natural' : Object.keys(API.HAIR)[1 + Math.floor(R() * (Object.keys(API.HAIR).length - 1))]}; L.skin = 'natural'; L.band = (cs.indexOf(L.shorts) + ps.indexOf(L.pattern)) % 3 === 0 ? L.trim : 'none';
  // about one opponent in three wears facial hair; worked out from the look already drawn, so nobody else's draw moves
  const bi = (cs.indexOf(L.gloves) * 5 + cs.indexOf(L.trim) * 3 + ps.indexOf(L.pattern)) % 14; L.beard = ['stubble', 'mustache', 'goatee', 'full', 'chin'][bi] || 'none'; return L; }
function makeOpp(seed, T, fixedName) {
  const R = rng(seed), style = STYLES[Math.floor(R() * STYLES.length)].id, bodies = Object.keys(API.ROSTER).filter(b => b !== S.body);
  const name = fixedName || FIRST[Math.floor(R() * FIRST.length)] + ' ' + CAMP[Math.floor(R() * CAMP.length)];
  return {name, style, body: bodies[Math.floor(R() * bodies.length)], look: randomLook(R), stats: makeStats(style, T, R)};
}
// built-in rivals so the ranking is never empty; other players' fighters join them when the page is online
const GHOSTS = (() => { const out = [], R = rng(20261110); for (let i = 0; i < 48; i++) { const rp = Math.round(1960 - i * 24 + (R() - .5) * 14); out.push({rp, seed: 7000 + i, name: FIRST[(i * 5 + 3) % FIRST.length] + ' ' + CAMP[(i * 3 + 1) % CAMP.length], w: Math.round((rp - 700) / 22 + R() * 6), l: Math.round(8 + R() * 14)}); } return out; })();
const ghostTotal = rp => clamp(262 + (rp - 1000) * .24, 215, 560);
function rankRows() {
  const rows = GHOSTS.map(g => ({name: g.name, rp: g.rp, w: g.w, l: g.l, ghost: g})).concat(board.map(b => ({name: b.name, rp: b.rp, w: b.w, l: b.l, d: b.d, real: b, vip: b.vip, tag: b.tag})));
  if (S) rows.push({name: S.name, rp: S.rp, w: S.rec.w, l: S.rec.l, d: S.rec.d || 0, me: true, vip: S.vip, tag: S.tag});
  return rows.sort((a, b) => b.rp - a.rp);
}
function localOpps() {
  const T = total(S.stats), lg = league(S.rp);
  return [[.86, 'ง่าย', 120, 2], [.97, 'สูสี', 220, 4], [1.08, 'ยาก', 380, 7]].map((d, i) => {
    const o = makeOpp(S.seed + S.day * 31 + i, T * d[0]); o.kind = 'local'; o.venue = 'temple'; o.diff = d[1]; o.money = d[2] + lg * 60; o.fame = d[3] + lg; o.id = 'l' + i; return o;
  });
}
// one rope-fist bout a day at the old ground: no gloves, harder blows, good for fame
function chuekOpp() { const lg = league(S.rp), o = makeOpp(S.seed + S.day * 53 + 9, total(S.stats) * 1.02); o.kind = 'chuek'; o.venue = 'chuek'; o.diff = 'คาดเชือก'; o.money = 260 + lg * 80; o.fame = 9 + lg * 2; o.id = 'c'; return o; }
// the belt of the fighter's league: on offer once he is near the top of it, against a champion stronger than the usual opposition
function titleNeed() { const next = LEAGUES[league(S.rp) + 1]; return next ? next[0] - 60 : 1750; }
function titleOpp() {
  const lg = league(S.rp), next = LEAGUES[lg + 1];
  if (S.belts.includes(lg) || S.rp < titleNeed()) return null;
  const o = makeOpp(9100 + lg, ghostTotal((next ? next[0] : 1900) + 70));
  o.kind = 'title'; o.belt = lg; o.venue = lg >= 3 ? 'champ' : LEAGUE_VENUE[lg]; o.diff = 'แชมป์' + LEAGUES[lg][1].replace('เวที', '').replace('ศึกชิงแชมป์', 'ประเทศ'); o.money = 800 + lg * 600; o.fame = 20 + lg * 12; o.id = 't'; return o;
}
// Rivals: the last few who beat us. One rematch a day, for a bigger purse; they have trained since.
const RIVAL = {keep: 3, grow: 1.03, money: 1.6, fame: 1.5};
function rivalOpp() {
  const r = S.rivals[0]; if (!r || S.rematch < 1) return null;
  const lg = league(S.rp), st = {}; KEYS.forEach(k => { st[k] = clamp(Math.round(r.stats[k] * RIVAL.grow), 20, 100); });
  return {name: r.name, style: r.style, body: r.body, look: r.look, stats: st, kind: 'rival', venue: LEAGUE_VENUE[lg], diff: 'คู่ปรับ ' + (r.losses ? 'แพ้เขา ' + r.losses + ' ครั้ง' : '') + (r.draws ? (r.losses ? ' ' : '') + 'เสมอกัน ' + r.draws + ' ครั้ง' : ''), money: Math.round((300 + lg * 150) * RIVAL.money), fame: Math.round((8 + lg * 4) * RIVAL.fame), id: 'v'};
}
// Holding a belt: a challenger for the highest one comes every few days; ignore him too long and the belt is taken away.
const DEFEND = {every: 3, grace: 2};
function defenseOpp() {
  if (!S.belts.length || S.day < S.defendDue) return null;
  const b = Math.max(...S.belts), o = makeOpp(9400 + b * 37 + S.defends * 11, total(S.stats) * 1.04);
  o.kind = 'defense'; o.belt = b; o.venue = b >= 3 ? 'champ' : LEAGUE_VENUE[b]; o.diff = 'ผู้ท้าชิง' + BELTS[b]; o.money = 700 + b * 500; o.fame = 18 + b * 10; o.id = 'd'; return o;
}
// ---------- tournaments: the career ladder ----------
// Knockout tournaments, one per level from the temple fair to the world title. The draw is made when the player
// enters, one round a day, lose once and he is out. The other bouts in the bracket are fought by the same fight engine
// (deterministic, so any of them can be watched). The winner takes the level's belt, a purse that grows a lot with
// each level, fame and ranking points. A tournament comes round again some days after the last one ended.
// T: [name, entrants, min RP, entry fee, purses per round won (last = champion), fame per round, venue, stat total of
// the field from weakest to strongest, the belt (index in BELTS)]
const TOURS = [
  {th: 'ศึกงานวัด', n: 8, rp: 0, fee: 0, purse: [150, 250, 700], fame: [3, 5, 12], venue: 'temple', field: [245, 290]},
  {th: 'ศึกเวทีอำเภอ', n: 8, rp: 1100, fee: 200, purse: [300, 500, 1400], fame: [5, 8, 18], venue: 'temple', field: [282, 326]},
  {th: 'ศึกเวทีจังหวัด', n: 8, rp: 1250, fee: 400, purse: [500, 900, 2600], fame: [7, 11, 26], venue: 'province', field: [318, 362]},
  {th: 'ศึกเวทีมาตรฐาน', n: 16, rp: 1400, fee: 800, purse: [700, 1000, 1700, 4500], fame: [8, 12, 18, 40], venue: 'stadium', field: [352, 410]},
  {th: 'ศึกชิงแชมป์ประเทศไทย', n: 16, rp: 1600, fee: 1500, purse: [1200, 2000, 3500, 10000], fame: [12, 18, 28, 70], venue: 'champ', field: [400, 460]},
  {th: 'ศึกชิงแชมป์โลก', n: 16, rp: 1750, fee: 3000, purse: [2500, 4000, 7000, 25000], fame: [20, 30, 45, 150], venue: 'champ', field: [452, 525], needBelt: 4}
];
const TOUR_REST = 4; // days before the same tournament is held again
const TOUR_RP = [960, 1110, 1260, 1410, 1610, 1760]; // the field's ranking points, weakest entrant
const ROUND_TH = n => n === 2 ? 'รอบชิงชนะเลิศ' : n === 4 ? 'รอบรองชนะเลิศ' : n === 8 ? 'รอบ 8 คนสุดท้าย' : 'รอบ 16 คน';
const tourOpen = t => { const T = TOURS[t], h = S.tours[t] || {}; return S.rp >= T.rp && (T.needBelt == null || S.belts.includes(T.needBelt)) && S.day >= (h.next || 0); };
function tourMake(t) {
  const T = TOURS[t], ed = ((S.tours[t] || {}).ed || 0) + 1, R = rng(S.seed + t * 7919 + ed * 104729), ents = [];
  for (let i = 0; i < T.n - 1; i++) { const tot = T.field[0] + (T.field[1] - T.field[0]) * (i / (T.n - 2)), o = makeOpp(Math.floor(R() * 1e9), tot); ents.push({name: o.name, style: o.style, body: o.body, look: o.look, stats: o.stats, rp: Math.round(TOUR_RP[t] + i * 14)}); }
  ents.push({me: true});
  for (let i = ents.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ents[i], ents[j]] = [ents[j], ents[i]]; } // the draw
  return {t, ed, start: S.day, ents, rounds: [ents.map((e, i) => i)], res: [], seed: Math.floor(R() * 1e9), out: false, champ: null};
}
const meIdx = tr => tr.ents.findIndex(e => e.me);
const tourSpec = (e, t) => ({name: e.name, first: e.name, style: e.style, stats: e.stats, skin: 1, spLv: oppSpLv(e.style, Math.min(4, t), false)});
const NO_DRAW = {noDraw: true}; // level on points: the one who did more damage goes through (sim.js)
// fight out one bout between two entrants who are not the player
function tourBout(tr, r, a, b) {
  const A = tr.ents[a], B = tr.ents[b], seed = (tr.seed + r * 1009 + a * 37 + b * 101) >>> 0, rules = Object.assign({}, VENUE_RULES[TOURS[tr.t].venue], NO_DRAW); // a bout of a knockout tournament needs a winner
  const f = simulate({seed, specs: [tourSpec(A, tr.t), tourSpec(B, tr.t)], plans: [[OPP_PLAN[A.style]], [OPP_PLAN[B.style]]], rules}).result;
  return {a, b, w: f.w ? b : a, how: f.how === 'คะแนน' ? 'คะแนน' : f.how + ' ยก ' + f.round, seed};
}
// the rest of a round once the player's bout (if any) is settled; then the next round's pairs
function tourCloseRound(tr, mine) {
  const r = tr.res.length, list = tr.rounds[r], out = [];
  for (let i = 0; i < list.length; i += 2) {
    const a = list[i], b = list[i + 1];
    out.push(mine && (tr.ents[a].me || tr.ents[b].me) ? mine : tourBout(tr, r, a, b));
  }
  tr.res.push(out);
  const next = out.map(x => x.w);
  if (next.length === 1) tr.champ = next[0]; else tr.rounds.push(next);
}
function tourFinishWithoutMe(tr) { while (tr.champ == null) tourCloseRound(tr, null); }
// the player's opponent in the round now open, or null
function tourOpp() {
  const tr = S.tour; if (!tr || tr.out || tr.champ != null) return null;
  const r = tr.res.length, list = tr.rounds[r], me = meIdx(tr), k = list.indexOf(me); if (k < 0) return null;
  const oi = list[k ^ 1], e = tr.ents[oi], T = TOURS[tr.t];
  return {name: e.name, style: e.style, body: e.body, look: e.look, stats: e.stats, rp: e.rp, kind: 'tour', venue: T.venue, money: T.purse[r], fame: T.fame[r],
    diff: ROUND_TH(list.length), id: 'u', tourIdx: oi, round: r};
}
const tourDay = tr => tr.start + tr.res.length; // one round a day
// the bracket drawn as columns, round by round; the player's line in gold, a finished bout can be watched
function bracketHtml(tr) {
  const T = TOURS[tr.t], me = meIdx(tr), cols = [];
  for (let r = 0; r < tr.rounds.length; r++) {
    const list = tr.rounds[r], res = tr.res[r] || [];
    const boxes = [];
    for (let i = 0; i < list.length; i += 2) {
      const x = res[i / 2], nm = j => { const e = tr.ents[j]; return '<span class="' + (j === me ? 'me ' : '') + (x ? (x.w === j ? 'won' : 'lost') : '') + '">' + esc(e.me ? S.name : e.name) + '</span>'; };
      const watch = x && x.seed && !tr.ents[list[i]].me && !tr.ents[list[i + 1]].me ? '<button class="btn link" data-act="tourwatch" data-v="' + r + ':' + (i / 2) + '" aria-label="ดูคู่นี้">▶ ดู</button>' : '';
      boxes.push('<div class="bx' + (list[i] === me || list[i + 1] === me ? ' mine' : '') + '">' + nm(list[i]) + nm(list[i + 1]) + (x ? '<small>' + esc(x.how) + '</small>' : '') + watch + '</div>');
    }
    cols.push('<div class="bcol"><div class="bh">' + ROUND_TH(list.length) + '</div>' + boxes.join('') + '</div>');
  }
  if (tr.champ != null) { const e = tr.ents[tr.champ]; cols.push('<div class="bcol champ"><div class="bh">แชมป์</div><div class="bx win' + (e.me ? ' mine' : '') + '">' + art('belt-' + Math.min(5, tr.t + 1), 'beltimg') + '<b>' + esc(e.me ? S.name : e.name) + '</b></div></div>'); }
  return '<div class="bracket">' + cols.join('') + '</div>';
}
function tourHtml() {
  const tr = S.tour, list = TOURS.map((T, t) => {
    const h = S.tours[t] || {}, open = tourOpen(t), lock = S.rp < T.rp ? 'ต้องมี RP ' + T.rp + ' (ตอนนี้ ' + S.rp + ')' : T.needBelt != null && !S.belts.includes(T.needBelt) ? 'ต้องเป็นแชมป์ประเทศไทยก่อน' : S.day < (h.next || 0) ? 'จัดครั้งต่อไปวันที่ ' + h.next : '';
    const busy = tr && tr.champ == null && !tr.out;
    return '<div class="trow' + (open ? '' : ' off') + '">' + art('belt-' + Math.min(5, t + 1), 'beltimg') + '<div><b>' + T.th + '</b><span class="hint">' + T.n + ' คน · แชมป์ได้ ฿ ' + baht(T.purse[T.purse.length - 1]) + ' + ' + BELTS[t] + (h.wins ? ' · เคยเป็นแชมป์ ' + h.wins + ' สมัย' : '') + '</span>' +
      (lock ? '<span class="hint">' + lock + '</span>' : '') + '</div>' +
      (open && !busy ? '<button class="btn go" data-act="tourjoin" data-v="' + t + '">สมัคร' + (T.fee ? ' ฿ ' + baht(T.fee) : ' ฟรี') + '</button>' : '') + '</div>';
  }).join('');
  let cur = '';
  if (tr) {
    const T = TOURS[tr.t], o = tourOpp(), day = tourDay(tr);
    const state = tr.champ != null ? (tr.ents[tr.champ].me ? '<p class="gain">เป็นแชมป์' + T.th + '!</p>' : '<p class="hint">จบแล้ว แชมป์คือ ' + esc(tr.ents[tr.champ].name) + '</p>')
      : tr.out ? '<p class="warn">ตกรอบแล้ว รอดูว่าใครได้แชมป์</p>'
      : o ? (S.day >= day ? oppCard(o, '<button class="btn go" data-act="pick" data-v="u"' + (S.fatigue >= 90 ? ' disabled' : '') + '>ขึ้นชก' + ROUND_TH(tr.rounds[tr.res.length].length) + '</button>') + (S.fatigue >= 90 ? '<p class="warn">ล้าเกินไป ต้องพักก่อน ถ้าไม่ได้ชกวันนี้ถือว่าแพ้ผ่าน</p>' : '<p class="hint">ต้องขึ้นชกวันนี้ ถ้านอนข้ามวันไปถือว่าแพ้ผ่าน</p>')
        : '<p class="hint">รอบต่อไปวันที่ ' + day + ' · พักและซ้อมได้</p>' + oppCard(o, '')) : '';
    cur = '<section class="gcard hot">' + art('venue-' + T.venue, 'venue') + '<h2>' + T.th + ' <small>ครั้งที่ ' + tr.ed + '</small></h2>' + state + bracketHtml(tr) +
      (tr.champ != null || tr.out ? '<div class="rowbtn"><button class="btn" data-act="tourclose">ปิดสายการชกนี้</button></div>' : '') + '</section>';
  }
  return cur + '<section class="gcard"><h2>ทัวร์นาเมนต์ <small>เส้นทางสู่แชมป์โลก</small></h2><p class="hint">ชกทีละคน วันละรอบ แพ้คือตกรอบ แชมป์ได้เข็มขัดและเงินก้อนใหญ่ ทุกรายการจัดซ้ำทุก ' + TOUR_REST + ' วัน</p>' + list + '</section>';
}
// the player's bout is over: the rest of the round, then next round, or the end
function tourAfter(o, win, how) {
  const tr = S.tour, lines = []; if (!tr) return lines;
  const T = TOURS[tr.t], me = meIdx(tr);
  tourCloseRound(tr, {a: me, b: o.tourIdx, w: win ? me : o.tourIdx, how});
  if (!win) { tr.out = true; tourFinishWithoutMe(tr); lines.push('ตกรอบ' + T.th + ' · แชมป์คือ ' + tr.ents[tr.champ].name); }
  else if (tr.champ === me) {
    const h = S.tours[tr.t] = Object.assign(S.tours[tr.t] || {}, {wins: ((S.tours[tr.t] || {}).wins || 0) + 1});
    S.honors.push({k: 'cup', i: tr.t, d: S.day, n: h.wins}); if (F) F.tourWon = tr.t; // for the news (fightNews)
    if (!S.belts.includes(tr.t)) { S.belts.push(tr.t); S.honors.push({k: 'belt', i: tr.t, d: S.day, vs: T.th}); S.defendDue = S.day + DEFEND.every; }
    lines.push('แชมป์' + T.th + '! ได้' + BELTS[tr.t] + (h.wins > 1 ? ' (สมัยที่ ' + h.wins + ')' : '') + moodUp(2));
  } else lines.push('ผ่านเข้า' + ROUND_TH(tr.rounds[tr.res.length].length) + ' ชกวันที่ ' + tourDay(tr));
  if (tr.champ != null || tr.out) S.tours[tr.t] = Object.assign(S.tours[tr.t] || {}, {ed: tr.ed, next: S.day + TOUR_REST});
  return lines;
}
// a new day: a missed bout is lost by walkover
function tourNewDay() {
  const tr = S.tour; if (!tr || tr.out || tr.champ != null) return '';
  const o = tourOpp(); if (!o || S.day <= tourDay(tr)) return '';
  const me = meIdx(tr); tourCloseRound(tr, {a: me, b: o.tourIdx, w: o.tourIdx, how: 'ไม่ขึ้นชก'}); tr.out = true; tourFinishWithoutMe(tr);
  S.tours[tr.t] = Object.assign(S.tours[tr.t] || {}, {ed: tr.ed, next: S.day + TOUR_REST});
  return ' ไม่ได้ขึ้นชก' + TOURS[tr.t].th + ' ถูกปรับแพ้ ตกรอบ';
}
function rankedOpp() {
  const R = rng(S.seed + S.day * 977 + S.ranked * 13 + S.rec.w + S.rec.l), near = rankRows().filter(r => !r.me && Math.abs(r.rp - S.rp) <= 130);
  const pool = near.length ? near : rankRows().filter(r => !r.me).sort((a, b) => Math.abs(a.rp - S.rp) - Math.abs(b.rp - S.rp)).slice(0, 4);
  const r = pool[Math.floor(R() * pool.length)];
  let o;
  if (r.real) o = {name: r.real.name, style: r.real.style, body: r.real.body, look: r.real.look, stats: r.real.stats, real: true, pid: r.real.id};
  else o = makeOpp(r.ghost.seed, ghostTotal(r.rp), r.name);
  const lg = league(S.rp); o.kind = 'ranked'; o.venue = LEAGUE_VENUE[lg]; o.rp = r.rp; o.money = 300 + lg * 150; o.fame = 8 + lg * 4; o.id = 'r'; o.diff = r.rp > S.rp + 40 ? 'อันดับสูงกว่า' : r.rp < S.rp - 40 ? 'อันดับต่ำกว่า' : 'อันดับใกล้กัน';
  return o;
}

// ---------- rendering helpers ----------
const statBars = (st, cls, ref) => KEYS.map(k => '<div class="stat"><span>' + STAT_TH[k] + '</span><span class="t"><i style="width:' + clamp(st[k], 0, 100) + '%"></i></span><span class="v">' + Math.floor(st[k]) + (ref && Math.floor(st[k]) !== Math.floor(ref[k]) ? '' : '') + '</span></div>').join('');
const styleTh = id => STYLES.find(s => s.id === id).th;
const seg = (group, map, cur) => '<div class="segs">' + Object.keys(map).map(k => '<button class="btn seg sm" data-act="plan" data-g="' + group + '" data-v="' + k + '" aria-pressed="' + (k === cur) + '">' + map[k] + '</button>').join('') + '</div>';
function planPicker(p) { return '<div class="plan"><div class="row"><span class="lab">ท่าที</span>' + seg('ag', PLAN.ag, p.ag) + '</div><div class="row"><span class="lab">ระยะ</span>' + seg('range', PLAN.range, p.range) + '</div><div class="row"><span class="lab">เป้าเน้น</span>' + seg('target', PLAN.target, p.target) + '</div><div class="row"><span class="lab">คู่ชกเซ</span>' + seg('fin', PLAN.fin, p.fin || 'rush') + '</div>' + '<p class="hint">' + (p.fin === 'steady' ? 'ชกตามจังหวะ: ตามซ้ำแบบเลือกเป้าที่เปิด เปลืองแรงน้อย โดนสวนยาก แต่ปิดเกมได้น้อยกว่า' : 'ลุยปิดเกม: โหมอาวุธเป็นชุดหวังน็อก เปลืองแรงกว่า และเสี่ยงโดนสวนกลับ') + '</p>' + (p.ag === 'balanced' ? '<p class="hint">ดูเชิง: ยกสุดท้ายนักมวยจะเร่งออกอาวุธเองถ้าแต้มตาม และเน้นตั้งรับเองถ้าแต้มนำ สั่งเดินตีหรือตั้งรับไว้จะทำตามคำสั่ง</p>' : '') + '</div>'; }
const planText = p => PLAN.ag[p.ag] + ' · ' + PLAN.range[p.range] + ' · เน้น' + PLAN.target[p.target] + ' · ' + PLAN.fin[p.fin === 'steady' ? 'steady' : 'rush'];
// a drawn image from assets/ui (embedded in the game page as CSS); without the art it takes no space
const art = (name, cls) => '<i class="ui ' + (cls || '') + '" data-ui="' + name + '" aria-hidden="true"></i>';
function topBar() {
  const bar = $('gMatch'); if (bar) { CH.barHtml = bannersHtml(); bar.innerHTML = CH.barHtml; fillCountdowns(); }
  newsDraw(); chatUi();
  if (!S) { $('gTop').innerHTML = ''; return; }
  const f = Math.round(S.fatigue);
  $('gTop').innerHTML = '<div class="who"><b>' + tagHtml(S.tag) + esc(S.name) + '</b><span>' + LEAGUES[league(S.rp)][1] + ' · วันที่ ' + S.day + ' · อารมณ์ ' + art('mood-' + (S.mood + 1), 'mood') + '<i class="' + (S.mood > 2 ? 'hi' : S.mood < 2 ? 'lo' : '') + '">' + MOODS[S.mood] + '</i></span></div>' +
    '<div class="res"><span title="เงิน">' + art('icon-baht', 'ic') + '<b class="sym">฿</b> ' + baht(S.money) + '</span><span title="ชื่อเสียง">' + art('icon-fame', 'ic') + '<b class="sym">★</b> ' + S.fame + '</span><span title="คะแนนอันดับ">' + art('icon-rp', 'ic') + '<b class="sym">RP</b> ' + S.rp + '</span></div>' +
    '<div class="fat" title="ความล้า"><span>' + art('icon-fatigue', 'ic') + 'ล้า ' + f + '%</span><span class="t"><i class="' + (f >= 70 ? 'hi' : f >= 40 ? 'mid' : '') + '" style="width:' + f + '%"></i></span>' +
    (F ? '' : '<span class="gtools"><button class="btn link gset" data-act="watch" aria-pressed="' + !!(view && view.watch) + '">' + SCREEN + 'ดูมวย</button><button class="btn link gset" data-act="settings" aria-pressed="' + !!(view && view.settings) + '">' + SPEAKER + 'ตั้งค่า</button></span>') + '</div>';
}
const SPEAKER = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>';
// sound settings (the viewer keeps them in this browser)
const SCREEN = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="12.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M10 8.2v5.6l4.6-2.8z"/><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8 20.5h8"/></svg>';
// Watching for its own sake: online challenge matches live, coming up and from the last three days, and an exhibition
// between two fighters from the ranking. Nothing here changes the player's fighter.
function watchHtml() {
  const now = Date.now(), all = CLOUD ? matches().filter(m => m.a && m.a.accept) : [];
  const live = all.filter(m => now >= m.start && now < m.start + MATCH_LEN), soon = all.filter(m => now < m.start);
  const past = all.filter(m => now >= m.start + MATCH_LEN).sort((a, b) => b.start - a.start).slice(0, 20);
  const part = (title, list, empty) => '<div class="fld">' + title + '</div>' + (list.length ? list.map(m => matchRow(m, false)).join('') : '<p class="hint">' + empty + '</p>');
  return '<section class="gcard"><h2>ดูมวย <small>ดูอย่างเดียว ไม่มีผลกับนักมวยของเรา</small></h2>' +
    '<div class="fld">ไฟต์อุ่นเครื่อง</div><p class="hint">สุ่มนักมวยสองคนจากตารางอันดับขึ้นชกให้ดูเต็มไฟต์</p><div class="rowbtn"><button class="btn go" data-act="exh">สุ่มคู่ชกให้ดู</button></div>' +
    (CLOUD ? part('สดตอนนี้', live, 'ไม่มีคู่ท้าชกที่กำลังชกอยู่') + part('กำลังจะขึ้นเวที', soon, 'ยังไม่มีนัด') + part('ดูย้อนหลัง · 3 วันล่าสุด', past, 'ยังไม่มีคู่ท้าชกที่ชกจบ')
      : '<p class="hint">คู่ท้าชกของผู้เล่นคนอื่นดูได้เมื่อเกมออนไลน์</p>') +
    '<div class="rowbtn"><button class="btn" data-act="setback">กลับ</button></div></section>';
}
// an exhibition: two fighters from the ranking (other players and the built-in rivals), the player's own excluded
function exhibition() {
  const pool = GHOSTS.slice(0, 30).map(g => Object.assign(makeOpp(g.seed, ghostTotal(g.rp), g.name), {rp: g.rp}))
    .concat(board.map(b => ({name: b.name, style: b.style, body: b.body, look: b.look, stats: b.stats, rp: b.rp})));
  const a = pool[Math.floor(Math.random() * pool.length)]; let b = a;
  for (let k = 0; k < 20 && (b === a || Math.abs(b.rp - a.rp) > 260); k++) b = pool[Math.floor(Math.random() * pool.length)];
  if (b === a) b = pool[(pool.indexOf(a) + 1) % pool.length];
  const venues = ['temple', 'chuek', 'province', 'stadium', 'champ'], venue = venues[Math.min(4, Math.max(0, league((a.rp + b.rp) / 2)))];
  const side = x => ({spec: {style: x.style, stats: x.stats, sp: (STYLES.find(s => s.id === x.style) || STYLES[0]).sp}, plan: OPP_PLAN[x.style] || PLAN_DEFAULT, look: x.look, body: x.body});
  const seed = 1 + Math.floor(Math.random() * 999999);
  return {key: 'exh:' + seed, from: 'x', to: 'y', exh: true, e: Object.assign(side(a), {seed, venue}), a: Object.assign(side(b), {accept: true}), start: 0, fromName: a.name, toName: b.name, venue};
}
// settings: sound and picture
const VOL_TH = [['music', 'ดนตรีปี่กลอง'], ['voice', 'เสียงพากย์และกรรมการ'], ['crowd', 'เสียงคนดู'], ['sfx', 'เสียงชก ระฆัง']];
// The player's account on the game's website: a code to carry him to another device, taking one in, the documents, and
// being forgotten. (Inside claude.ai the page has no account of its own.)
// the policy pages on the game's website (Thai and English), opened in a new tab
const policyLink = (page, label) => '<a class="link" href="' + WEB + '/' + page + (getLang() === 'th' ? '' : '-en') + '.html" target="_blank" rel="noopener">' + label + '</a>';
function acctHtml() {
  if (!CLOUD || !CLOUD.acct) return '';
  const v = view || {}, c = v.code && v.code.expires > Date.now() ? v.code : null;
  return '<h2>บัญชีและข้อมูล</h2>' +
    '<div class="setrow"><span>ย้ายไปเล่นเครื่องอื่น</span><button class="btn" data-act="xfer">ขอรหัสย้ายเครื่อง</button></div>' +
    (c ? '<p class="xcode">' + c.code + '</p><p class="hint">ใส่รหัสนี้ที่เครื่องใหม่ภายใน 10 นาที (หน้าสร้างนักมวย หรือหน้าตั้งค่า) ใช้แล้วเครื่องนี้จะเล่นนักมวยคนนี้ต่อไม่ได้</p>' : '') +
    claimHtml() +
    '<div class="setrow"><span>ลบบัญชีและข้อมูลทั้งหมด</span><button class="btn" data-act="delacct">' + (v.delSure ? 'กดอีกครั้งเพื่อยืนยัน ลบแล้วกู้คืนไม่ได้' : 'ลบบัญชี') + '</button></div>' +
    (v.acctNote ? '<p class="warn">' + v.acctNote + '</p>' : '') +
    '<p class="hint">' + policyLink('privacy', 'นโยบายความเป็นส่วนตัว') + ' · ' + policyLink('terms', 'ข้อตกลงการใช้งาน') + '</p>';
}
const claimHtml = () => (CLOUD && CLOUD.acct ? '<div class="setrow"><label for="gCode">มีรหัสจากเครื่องเดิม</label><span class="codein"><input id="gCode" class="inp" maxlength="12" placeholder="รหัส 8 ตัว" autocomplete="off" autocapitalize="characters"><button class="btn" data-act="claim">ใช้รหัส</button></span></div>' : '');
// a note to the developer from inside the game (the game's own website and the app): it goes to the site's log with the
// build, the fighter and the screen size, so a tester's report says where it came from
const feedbackHtml = () => (CLOUD && CLOUD.site ? '<h2>แจ้งปัญหา · เสนอแนะ</h2><textarea id="gFb" class="inp fb" maxlength="500" rows="3" placeholder="เจออะไรแปลก ๆ หรืออยากให้มีอะไรเพิ่ม เขียนบอกได้เลย"></textarea>' +
  '<div class="rowbtn"><button class="btn" data-act="feedback">ส่งถึงผู้พัฒนา</button></div><p class="hint" id="gFbNote">ส่งพร้อมชื่อนักมวย รุ่นของเกม และขนาดหน้าจอ เพื่อให้ตามแก้ได้ถูกจุด</p>' : '');
function settingsHtml() {
  const snd = API.sound, v = snd.vols;
  return langHtml() + '<section class="gcard gset-card"><h2>ตั้งค่า · เสียง</h2>' +
    '<div class="setrow"><span>เสียงทั้งหมด</span><button class="btn ' + (snd.on ? 'go' : '') + '" data-act="soundon" role="switch" aria-checked="' + snd.on + '">' + (snd.on ? 'เปิดอยู่' : 'ปิดอยู่ แตะเพื่อเปิด') + '</button></div>' +
    VOL_TH.map(([k, th]) => '<label class="setrow vol"><span>' + th + '</span><input type="range" min="0" max="100" step="5" data-vol="' + k + '" value="' + Math.round(v[k] * 100) + '" aria-label="' + th + '"><output>' + Math.round(v[k] * 100) + '%</output></label>').join('') +
    '<h2>ภาพ</h2><label class="setrow vol"><span>ความสว่าง</span><input type="range" min="70" max="160" step="5" data-bright="1" value="' + Math.round(API.bright.v * 100) + '" aria-label="ความสว่าง"><output>' + Math.round(API.bright.v * 100) + '%</output></label>' +
    '<p class="hint">ค่าทั้งหมดจำไว้ในเครื่องนี้ เปิดเสียงไว้แล้วครั้งหน้าเสียงจะกลับมาเมื่อแตะหน้าจอครั้งแรก</p>' +
    '<div class="rowbtn"><button class="btn" data-act="soundtest"' + (snd.on ? '' : ' disabled') + '>ลองฟัง (ระฆัง)</button><button class="btn" data-act="setback">กลับ</button></div>' +
    acctHtml() + feedbackHtml() +
    (MON.mode() === 'none' ? '' : '<h2>การซื้อ</h2><div class="rowbtn"><button class="btn" data-act="viprestore">กู้คืนการซื้อ</button></div>' + (view && view.vipNote ? '<p class="hint">' + view.vipNote + '</p>' : '')) + '</section>';
}
function nav() {
  const tabs = [['home', 'ค่าย'], ['train', 'ซ้อม'], ['dress', 'แต่งตัว'], ['fight', 'หาคู่ชก'], ['rank', 'อันดับ']];
  const icon = {home: 'tab-camp', train: 'tab-train', dress: 'tab-dress', fight: 'tab-fight', rank: 'tab-rank'};
  $('gNav').innerHTML = tabs.map(t => '<button class="btn seg" data-act="tab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + art(icon[t[0]], 'tab') + '<span>' + t[1] + '</span></button>').join('');
}
function setMode(fight) { const app = document.querySelector('.app'); app.classList.add('game'); app.classList.toggle('g-fight', !!fight); app.classList.toggle('g-menu', !fight); app.classList.toggle('g-drill', !!DR); app.classList.toggle('g-clock', !!(fight && F && F.clock)); }
function showMe(pose, view) { if (S) API.camp(S.gym); if (S) API.preview(Object.assign({fighter: S.body}, pending ? pending.look : S.look), pose || 'guard', undefined, view); }
// a change to the face is shown on the face: hands down, the camera close on the head
const FACE_FIELDS = {skin: 1, hair: 1, beard: 1}, faceView = f => (FACE_FIELDS[f] ? ['cerStand', 'face'] : ['guard', '']);

// ---------- screens ----------
// Scene music (website only, docs/MUSIC_BRIEF.md): the piece that fits what is on screen. During a fight the ring has its
// own music, so nothing is asked for until the referee raises a hand (onCeremony) or the result is up.
function tune() {
  if (!API || !API.music) return;
  API.music(view === 'create' ? 'title'
    : F ? (F.phase === 'result' ? (F.res && F.res.draw ? 'calm' : F.res && F.res.win === false ? 'lose' : 'win') : F.phase === 'plan' ? 'night' : F.cer || null)
    : DR ? 'train' : SC ? (SC.a.id === 'run' ? 'train' : 'calm')
    : (view && view.watch) || tab === 'fight' ? 'night' : 'camp');
}
function render() {
  if (S) { if (!Object.isExtensible(S)) S = JSON.parse(JSON.stringify(S)); fix(S); } // whatever path the save came in by, newer fields exist
  tune(); topBar();
  if (view === 'create') return renderCreate();
  if (F) return renderFight();
  if (CLOUD && CLOUD.dead) return renderMoved();
  nav();
  const b = $('gBody');
  try {
    if (view && view.settings) b.innerHTML = settingsHtml();
    else if (view && view.watch) b.innerHTML = watchHtml();
    else if (view && view.hall) b.innerHTML = hallHtml();
    else if (view && view.news) b.innerHTML = newsHtml();
    else if (tab === 'home') b.innerHTML = homeHtml();
    else if (tab === 'train') b.innerHTML = trainHtml();
    else if (tab === 'dress') b.innerHTML = dressHtml();
    else if (tab === 'fight') b.innerHTML = fightHtml();
    else b.innerHTML = rankHtml();
  } catch (e) { // a screen that cannot be drawn says so instead of leaving the last one up; the website reports it
    console.error(e);
    try { navigator.sendBeacon && location.protocol.startsWith('http') && !window.claude && navigator.sendBeacon((window.MUAY_API || '/api') + '/log', JSON.stringify({msg: 'render ' + tab + ': ' + (e && e.stack || e), ver: (document.getElementById('ver') || {}).textContent})); } catch (e2) { /* no report */ }
    b.innerHTML = '<section class="gcard"><h2>หน้านี้แสดงไม่ได้</h2><p class="warn">' + esc(String(e && e.message || e)).slice(0, 160) + '</p><p class="hint">ลองกดเมนูอื่นแล้วกลับมา ถ้ายังเป็นอยู่ให้แจ้งผู้พัฒนา</p></section>';
  }
}
// the fighter was moved to another device: this one can take him back with a new code, or start a fighter of its own
function renderMoved() {
  $('gNav').innerHTML = '';
  $('gBody').innerHTML = '<section class="gcard hot"><h2>นักมวยคนนี้ย้ายไปเล่นเครื่องอื่นแล้ว</h2>' +
    '<p class="hint">เครื่องนี้เล่น <b>' + esc(S ? S.name : 'นักมวยคนนี้') + '</b> ต่อไม่ได้ ความคืบหน้าทั้งหมดอยู่ที่เครื่องใหม่ ถ้าจะย้ายกลับมาเล่นเครื่องนี้ ให้ขอรหัสย้ายเครื่องจากเครื่องที่เล่นอยู่ แล้วใส่ที่นี่</p>' +
    claimHtml() + '<p class="hint" id="gClaimMsg"></p>' +
    '<div class="rowbtn"><button class="btn" data-act="fresh">เริ่มนักมวยใหม่ในเครื่องนี้</button></div></section>';
}
function go(t) { if (DR) drillEnd(true); if (SC) sceneEnd(true); tab = t; view = null; pending = null; mini = null; setMode(false); render(); showMe(t === 'dress' ? 'guard' : t === 'home' ? 'guard' : 'guard'); }

let draft = {body: 'c', style: 'puncher', name: '', look: Object.assign({}, LOOK0)};
const previewDraft = (pose, view) => API.preview(Object.assign({fighter: draft.body}, draft.look), pose || 'guard', undefined, view);
const SW0 = 'linear-gradient(135deg,#1c1c22 50%,#6a4a2a 50%)', hexCss = c => '#' + c.toString(16).padStart(6, '0'); // the swatch of "as it is" / "none"
// one row of choices on the creation screen (all free there)
function drow(field, label, map, swatch) {
  return '<div class="fld">' + label + '</div><div class="sw">' + Object.keys(map).map(k => { const th = Array.isArray(map[k]) ? map[k][0] : map[k];
    return '<button class="swb" data-act="dlook" data-f="' + field + '" data-v="' + k + '" aria-pressed="' + (draft.look[field] === k) + '"' + (swatch ? ' style="--c:' + (map[k][1] ? hexCss(map[k][1]) : SW0) + '"' : '') + '>' + (swatch ? '<i></i>' : '') + th + '</button>'; }).join('') + '</div>';
}
// on the creation screen: a player who already has a fighter on another device brings him over instead of making a new one
const claimBoxHtml = () => (CLOUD && CLOUD.acct && !CLOUD.dead ? '<section class="gcard slim"><h2>มีนักมวยอยู่แล้วในเครื่องอื่น</h2>' + claimHtml() + '<p class="hint" id="gClaimMsg">ขอรหัสได้ที่เครื่องเดิม: ตั้งค่า → ย้ายไปเล่นเครื่องอื่น</p></section>' : '');
// the language of the page (i18n.js): the device's choice; changing it loads the page again
const langHtml = () => '<section class="gcard slim"><div class="setrow"><span>ภาษา · Language</span><span class="seg2">' + Object.keys(LANGS).map(k => '<button class="btn sm" data-act="lang" data-v="' + k + '" aria-pressed="' + (getLang() === k) + '" lang="' + k + '">' + LANGS[k] + '</button>').join('') + '</span></div></section>';
// a made-up fighter's name for the creation box, in the letters of the language on screen (the names have English lines)
const madeUpName = () => inLang(FIRST[Math.floor(Math.random() * FIRST.length)] + ' ' + CAMP[Math.floor(Math.random() * CAMP.length)]);
function renderCreate() {
  $('gNav').innerHTML = '';
  if (!draft.named) { draft.name = draft.name || madeUpName(); draft.named = true; }
  // The quick start (1 Dec 2026: three in four new players on a games portal left before their fighter was made): the
  // fighter as he stands, straight into his first fight. Everything below can be chosen first, or changed later.
  const quick = '<section class="gcard hot first"><h2>พร้อมขึ้นเวทีแล้ว</h2><p class="hint">นักมวยของคุณพร้อมแล้ว กดปุ่มเดียวขึ้นชกไฟต์แรกที่เวทีงานวัดได้เลย ชื่อ หน้าตา และสายมวยเปลี่ยนได้ข้างล่าง หรือแต่งทีหลังที่เมนูแต่งตัว</p><button class="btn go wide" data-act="quickstart">▶ ขึ้นชกไฟต์แรกเลย</button></section>';
  $('gBody').innerHTML = quick + langHtml() + '<section class="gcard"><h2>สร้างนักมวยของคุณ</h2>' +
    '<label class="fld" for="gName">ชื่อนักมวย</label><input id="gName" class="inp" maxlength="24" placeholder="เช่น เพชรน้ำหนึ่ง ศ.ของคุณ" value="' + esc(draft.name) + '">' +
    '<div class="fld">ตัวนักมวย</div><div class="pick">' + Object.keys(API.ROSTER).map(k => '<button class="btn seg sm" data-act="body" data-v="' + k + '" aria-pressed="' + (draft.body === k) + '">' + API.ROSTER[k][0] + '</button>').join('') + '</div>' +
    '<p class="hint">หน้าตาและทรงผมมากับตัวนักมวยแต่ละคน ส่วนสีผิว สีผม หนวดเครา ชุด และประเจียด เลือกเองได้ข้างล่าง ดูบนตัวจริงได้ทันที ไม่มีผลกับฝีมือบนเวที</p>' +
    drow('skin', 'สีผิว', API.SKINS, 1) + (API.ROSTER[draft.body][2] && API.ROSTER[draft.body][2].bald ? '' : drow('hair', 'สีผม', API.HAIR, 1)) + (noBeard(draft.body) ? '' : drow('beard', 'หนวดเครา', API.BEARDS)) +
    drow('shorts', 'สีกางเกง', API.COLORS, 1) + drow('pattern', 'ลายกางเกง', FREE_PATTERNS()) + (draft.look.pattern === 'plain' ? '' : drow('trim', 'สีลายกางเกง', API.COLORS, 1)) + drow('gloves', 'สีนวม', API.COLORS, 1) + drow('band', 'ประเจียด (ผ้าผูกต้นแขน)', API.BANDS, 1) +
    '<p class="hint">ที่เลือกตอนนี้ได้ฟรีทั้งหมด เปลี่ยนทีหลังได้ที่เมนูแต่งตัว (สีและลายอื่นต้องซื้อ)</p>' +
    '<div class="fld">สายมวย</div><div class="styles">' + STYLES.map(s => '<button class="stylecard" data-act="style" data-v="' + s.id + '" aria-pressed="' + (draft.style === s.id) + '">' + art('style-' + s.id, 'pic') + '<b>' + s.th + '</b><span>' + STYLE_NOTE[s.id] + '</span><span class="sp">ท่าไม้ตาย: ' + s.sp.map(k => MOVES[k].th).join(' · ') + '</span></button>').join('') + '</div>' +
    '<div class="statbox r">' + statBars(START[draft.style]) + '</div>' +
    '<p class="hint" id="gCreateMsg"></p><button class="btn go wide" data-act="create">เริ่มอาชีพ</button>' +
    '<p class="hint policy">เริ่มเล่นถือว่ายอมรับ ' + policyLink('terms', 'ข้อตกลงการใช้งาน') + ' และ ' + policyLink('privacy', 'นโยบายความเป็นส่วนตัว') + '</p></section>' +
    '<div id="gClaimBox">' + claimBoxHtml() + '</div>';
}
// The trophy room: every belt there is (the ones won lit up, with the day and the man beaten for it) and a cup for each
// tournament won. A belt that was taken away for not defending it stays on the wall, greyed.
const CUP_COL = ['#c98a4b', '#b9c2cc', '#e8c24a', '#ecc955', '#f2d66b', '#ffe38a'];
const cupSvg = t => { const c = CUP_COL[t] || CUP_COL[2]; return '<svg class="cupimg" viewBox="0 0 48 48" aria-hidden="true"><path d="M14 6h20v10a10 10 0 0 1-20 0z" fill="' + c + '"/><path d="M14 9H7a7 7 0 0 0 8 9M34 9h7a7 7 0 0 1-8 9" fill="none" stroke="' + c + '" stroke-width="3"/><rect x="22" y="25" width="4" height="9" fill="' + c + '"/><rect x="15" y="34" width="18" height="5" rx="1.5" fill="' + c + '"/><rect x="12" y="39" width="24" height="4" rx="1.5" fill="#6b4a1f"/></svg>'; };
function hallHtml() {
  const cups = S.honors.filter(h => h.k === 'cup'), byT = {}; cups.forEach(h => { (byT[h.i] = byT[h.i] || []).push(h); });
  const belts = BELTS.map((nm, i) => {
    const h = S.honors.filter(x => x.k === 'belt' && x.i === i).pop(), on = S.belts.includes(i);
    return '<div class="hitem' + (h ? on ? ' on' : ' lost' : ' none') + '">' + art('belt-' + Math.min(5, i + 1), 'beltimg') + '<b>' + nm + '</b><span class="hint">' +
      (h ? (on ? 'ครองอยู่' : 'เคยครอง (เสียแชมป์)') + (h.d ? ' · ได้วันที่ ' + h.d : '') + (h.vs ? ' · ชนะ ' + esc(h.vs) : '') : 'ยังไม่ได้') + '</span></div>';
  }).join('');
  const cupHtml = TOURS.map((T, t) => { const w = byT[t] || [], last = w[w.length - 1];
    return '<div class="hitem' + (w.length ? ' on' : ' none') + '">' + cupSvg(t) + '<b>' + T.th + '</b><span class="hint">' + (w.length ? 'แชมป์ ' + w.length + ' สมัย' + (last.d ? ' · ล่าสุดวันที่ ' + last.d : '') : 'ยังไม่ได้') + '</span></div>'; }).join('');
  return '<section class="gcard hall"><h2>ทำเนียบแชมป์ <small>' + esc(S.name) + '</small></h2>' +
    '<p class="hint">เข็มขัด ' + S.belts.length + ' จาก ' + BELTS.length + ' เส้น · ถ้วยทัวร์นาเมนต์ ' + cups.length + ' ใบ · ป้องกันแชมป์สำเร็จ ' + S.defends + ' ครั้ง · ชนะ ' + S.rec.w + ' (น็อก ' + S.rec.ko + ') แพ้ ' + S.rec.l + '</p>' +
    '<h3 class="hh">เข็มขัด</h3><div class="hshelf">' + belts + '</div><h3 class="hh">ถ้วยทัวร์นาเมนต์</h3><div class="hshelf">' + cupHtml + '</div>' +
    (S.honors.some(h => h.k === 'pcup') ? '<p class="gain">ถ้วยศึกชิงถ้วยผู้เล่น (ผู้เล่นพบผู้เล่น): ' + S.honors.filter(h => h.k === 'pcup').length + ' ใบ</p>' : '') +
    '<div class="rowbtn"><button class="btn" data-act="hall">กลับ</button></div></section>';
}
const firstFightDue = () => !!(S && S.rec.w + S.rec.l + (S.rec.d || 0) === 0 && !F && !S.tour && S.fatigue < 90);
// The daily reward (2 Dec 2026, CrazyGames: one new player in 40 came back the next day; the portal looks for 10-15%).
// Each real day he opens the game (the device's date) there is one to take at the camp; days in a row climb the ladder
// to the seventh and stay there; a day missed starts it again. Money only, and fame on the third and seventh days.
const DAILY = [[300, 0], [400, 0], [500, 2], [600, 0], [800, 0], [1000, 0], [1500, 5]];
const dayAfter = (d, n) => { const t = new Date(d + 'T12:00:00'); t.setDate(t.getDate() + n); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
function dailyDue() { // the streak today's reward would make, or 0 when it has been taken
  if (!ONBOARD.daily || !S || !S.daily) return 0; const d = realDay(); if (S.daily.last === d) return 0;
  return S.daily.last === dayAfter(d, -1) ? S.daily.streak + 1 : 1;
}
const dailyPrize = n => DAILY[Math.min(n, DAILY.length) - 1];
const dailyWords = p => '฿ ' + baht(p[0]) + (p[1] ? ' + ★ ' + p[1] : '');
function dailyHtml() {
  const n = dailyDue();
  if (n) return '<section class="gcard hot daily"><h2>รางวัลรายวัน <small>วันที่ ' + n + '</small></h2><div class="dailyrow">' + DAILY.map((p, i) => '<span class="dd' + (i + 1 < Math.min(n, 7) ? ' got' : i + 1 === Math.min(n, 7) ? ' now' : '') + '"><b>' + (i + 1) + '</b>' + dailyWords(p) + '</span>').join('') + '</div><button class="btn go wide" data-act="daily">รับ ' + dailyWords(dailyPrize(n)) + '</button><p class="hint">กลับมาเล่นทุกวันติดกัน รางวัลเพิ่มขึ้นจนถึงวันที่ 7 ขาดวันเดียวเริ่มใหม่</p></section>';
  return '';
}
// what tomorrow brings, once today's is taken: shown on the camp and after a fight, so he knows there is a reason to come back
const dailyTomorrow = () => (S && S.daily && S.daily.last === realDay() ? 'พรุ่งนี้กลับมารับ ' + dailyWords(dailyPrize(S.daily.streak + 1)) + ' (วันที่ ' + Math.min(S.daily.streak + 1, 7) + ')' : '');
// The next bout, straight from the result of a temple-fair one (2 Dec 2026, CrazyGames: most new players left after
// their first fight): the fair's three in turn, the plan he used last, no plan screen; what it pays and how far fame is
// from the next signature move. Too tired to fight: the way to rest instead.
function nextFightHtml() {
  if (!ONBOARD.next || !S || !F || F.live || !F.opp || F.opp.kind !== 'local') return '';
  const nf = S.spOwn.length - 2 < SP_FAME.length && S.spOwn.length < SPECIALS.length ? SP_FAME[S.spOwn.length - 2] : null, lk = SPECIALS.find(k => !S.spOwn.includes(k));
  const goal = nf && lk ? '<div class="goal"><span>ท่าไม้ตายถัดไป <b>' + MOVES[lk].th + '</b></span><span>★ ' + S.fame + ' / ' + nf + '</span><i style="--p:' + Math.min(100, Math.round(S.fame / nf * 100)) + '%"></i></div>' : '';
  const tomorrow = dailyTomorrow(), tm = tomorrow ? '<p class="hint">' + tomorrow + '</p>' : '';
  if (S.fatigue >= 90) return '<section class="gcard hot next"><h2>ล้าเกินไป ต้องพักก่อน</h2><p class="hint">ล้า ' + Math.round(S.fatigue) + '% ขึ้นชกได้เมื่อต่ำกว่า 90% กลับค่ายไปพัก นวด หรือจบวันนอนพัก แล้วมาชกต่อ</p>' + goal + tm + '</section>';
  const o = localOpps()[nextLocal()];
  return '<section class="gcard hot next"><h2>ไฟต์ต่อไป</h2><p class="hint">เวทีงานวัด พบ <b>' + esc(o.name) + '</b> สาย' + styleTh(o.style) + ' · ' + o.diff + ' · รางวัล ฿ ' + baht(o.money) + '</p>' + goal +
    '<button class="btn go wide" data-act="nextfight">▶ ชกไฟต์ต่อไป</button><p class="hint">ล้า ' + Math.round(S.fatigue) + '% · ขึ้นชกได้เมื่อต่ำกว่า 90%</p>' + tm + '</section>';
}
const nextLocal = () => (S.rec.w + S.rec.l + (S.rec.d || 0)) % 3; // the fair's three opponents in turn
function homeHtml() {
  const rows = rankRows(), pos = rows.findIndex(r => r.me) + 1, lg = league(S.rp), next = LEAGUES[lg + 1];
  const goal = next ? 'อีก ' + (next[0] - S.rp) + ' RP จะได้ขึ้น' + next[1] : 'อยู่ระดับสูงสุดแล้ว รักษาอันดับไว้';
  const gymNext = S.gym < 5 ? '<button class="btn" data-act="gym">อัปเกรดค่าย ระดับ ' + (S.gym + 1) + ' · ฿ ' + baht(GYM_COST[S.gym]) + '</button>' : '<span class="hint">ค่ายระดับสูงสุดแล้ว</span>';
  const guide = S.rec.w + S.rec.l === 0 ? '<section class="gcard"><h2>เริ่มต้นยังไง</h2><p class="hint">1. ไปที่ "ซ้อม" ใช้แรงซ้อมวันละ 3 ครั้งเพิ่มค่าพลัง<br>2. ไปที่ "หาคู่ชก" ท้าชกเวทีงานวัดเพื่อหาเงินและประสบการณ์ แล้วลองศึกจัดอันดับ<br>3. ก่อนชกเลือกแผน และแก้แผนได้ทุกพักยกตามที่พี่เลี้ยงแนะนำ<br>4. กลับมา "จบวัน นอนพัก" เพื่อลดความล้าและเริ่มวันใหม่</p></section>' : '';
  // A new player's first fight, one tap from the camp (30 Nov 2026: of 74 new players in two days, the 32 who left within two
  // minutes had none of them fought, while all 21 who stayed ten minutes or more had: the 3D bout is what keeps them)
  const fo = firstFightDue() ? localOpps()[0] : null, first = fo ? '<section class="gcard hot first"><h2>ไฟต์แรกของคุณ</h2><p class="hint">คืนนี้ที่เวทีงานวัด พบ <b>' + esc(fo.name) + '</b> สาย' + styleTh(fo.style) + ' · พี่เลี้ยงเตรียมแผนไว้ให้แล้ว แค่กดแล้วดูนักมวยของคุณชก</p><button class="btn go wide" data-act="firstfight">▶ ขึ้นชกไฟต์แรก</button><p class="hint">ซ้อม เลือกแผน และหาคู่ชกเองได้หลังไฟต์นี้</p></section>' : '';
  const to = tourOpp(), tourToday = to && S.day >= tourDay(S.tour) ? '<section class="gcard hot"><h2>วันนี้มีชก <small>' + TOURS[S.tour.t].th + '</small></h2><p class="hint">' + to.diff + ' พบ ' + esc(to.name) + ' ต้องขึ้นชกวันนี้ ไม่งั้นแพ้ผ่าน</p><div class="rowbtn"><button class="btn go" data-act="tab" data-v="fight">ไปที่สายการชก</button></div></section>' : '';
  return (view && view.note ? '<p class="gain">' + view.note + '</p>' : '') + first + dailyHtml() + tourToday + vsHtml() + (first ? '' : guide) + '<section class="gcard"><h2>' + tagHtml(S.tag) + esc(S.name) + ' <small>สาย' + styleTh(S.style) + '</small></h2>' +
    '<div class="kv"><span>สถิติ</span><b>ชนะ ' + S.rec.w + ' (น็อก ' + S.rec.ko + ') แพ้ ' + S.rec.l + (S.rec.d ? ' เสมอ ' + S.rec.d : '') + '</b><span>อันดับ</span><b>ที่ ' + pos + ' จาก ' + rows.length + ' · ' + LEAGUES[lg][1] + '</b><span>เข็มขัด</span><b>' + (S.belts.length ? '<span class="belts">' + S.belts.map(i => '<span class="belt">' + art('belt-' + (i + 1), 'beltimg') + BELTS[i] + '</span>').join('') + '</span>' : 'ยังไม่มี') + '</b><span>เป้าหมาย</span><b>' + goal + '</b></div>' +
    '<div class="statbox r">' + statBars(S.stats) + '</div><p class="hint">ค่าพลังเฉลี่ย ' + overall(S.stats) + ' · เพดานค่าพลังของค่ายระดับ ' + S.gym + ' คือ ' + cap() + '</p>' +
    '<div class="rowbtn">' + gymNext + '<button class="btn" data-act="hall">ทำเนียบแชมป์ · เข็มขัด ' + S.belts.length + ' ถ้วย ' + S.honors.filter(h => h.k === 'cup').length + '</button></div></section>' +
    '<section class="gcard"><h2>วันนี้</h2><div class="kv"><span>แรงซ้อม</span><b>เหลือ ' + S.slots + ' จาก ' + slotsMax() + ' ครั้ง</b><span>ศึกจัดอันดับ</span><b>เหลือ ' + S.ranked + ' ไฟต์</b></div>' +
    '<div class="rowbtn"><button class="btn" data-act="tab" data-v="train">ไปซ้อม</button><button class="btn" data-act="tab" data-v="fight">หาคู่ชก</button><button class="btn go" data-act="sleep">จบวัน นอนพัก</button></div>' +
    (S.fatigue >= 30 ? adBtn('massage', 'นวดคลายล้า −' + AD.massage.off + ' (ตอนนี้ล้า ' + Math.round(S.fatigue) + '%)') : '') +
    '<p class="hint">นอนพักแล้วความล้าลด ' + (NIGHT + (S.staff.includes('massage') ? 12 : 0) + (built('sauna') ? shopOf('sauna').night : 0)) + ' ได้แรงซ้อมและคู่ชกชุดใหม่ ได้ค่าสปอนเซอร์ ฿ ' + baht(40 + S.fame * 3) + (S.staff.length ? ' จ่ายค่าจ้างทีมงาน ฿ ' + baht(S.staff.reduce((a, id) => a + STAFF.find(x => x.id === id).wage, 0)) : '') + '</p></section>' +
    '<section class="gcard"><h2>ทีมงาน <small>จ่ายค่าจ้างทุกเช้า</small></h2>' + STAFF.map(st => { const on = S.staff.includes(st.id); return '<div class="staff">' + art('staff-' + st.id, 'face') + '<b>' + st.th + (on ? ' ✓' : '') + '</b><span>' + st.note + ' · ค่าจ้างวันละ ฿ ' + st.wage + '</span><button class="btn" data-act="staff" data-v="' + st.id + '">' + (on ? 'เลิกจ้าง' : 'จ้าง ฿ ' + baht(st.hire)) + '</button></div>'; }).join('') + '</section>' +
    shopHtml() +
    '<section class="gcard"><h2>ภารกิจวันนี้</h2>' + MISSIONS.map(m => { const n = Math.min(m.need, (S.mis.day === S.day ? S.mis.n[m.id] : 0) || 0), done = n >= m.need; return '<div class="mis' + (done ? ' done' : '') + '"><span>' + (done ? '✓ ' : '') + m.th + '</span><span>' + n + '/' + m.need + '</span><span>฿ ' + m.money + (m.fame ? ' ★ ' + m.fame : '') + '</span></div>'; }).join('') + '</section>' +
    spHtml() + vipHtml() +
    (S.log.length ? '<section class="gcard"><h2>ไฟต์ล่าสุด</h2>' + S.log.slice(0, 5).map(l => '<div class="logrow ' + (l.d ? 'd' : l.w ? 'w' : 'l') + '"><b>' + (l.d ? 'เสมอ' : l.w ? 'ชนะ' : 'แพ้') + '</b><span>' + esc(l.o) + '</span><span>' + esc(l.h) + '</span></div>').join('') + '</section>' : '') +
    '<p class="hint">' + cloudNote + ' · <button class="link" data-act="reset">' + (resetArmed() ? RESET_SURE : 'เริ่มใหม่ทั้งหมด') + '</button></p>';
}
// Signature moves: choose two to use, learn more from a master, train each up to level 3
function spHtml() {
  const nextFame = S.spOwn.length - 2 < SP_FAME.length && S.spOwn.length < SPECIALS.length ? SP_FAME[S.spOwn.length - 2] : null;
  const learnCost = SP_LEARN[Math.min(SP_LEARN.length - 1, Math.max(0, S.spOwn.length - 2))];
  const rows = SPECIALS.map(k => {
    const own = S.spOwn.includes(k), on = S.sp.includes(k), lv = spLv(k), stars = '★'.repeat(lv) + '☆'.repeat(SP_MAX - lv);
    const act = !own ? '<button class="btn" data-act="splearn" data-v="' + k + '"' + (S.money < learnCost ? ' disabled' : '') + '>เรียน ฿ ' + baht(learnCost) + '</button>'
      : lv < SP_MAX ? '<button class="btn" data-act="spup" data-v="' + k + '"' + (S.money < SP_UP[lv] || S.slots < 1 ? ' disabled' : '') + '>ฝึกขั้น ' + (lv + 1) + ' ฿ ' + baht(SP_UP[lv]) + '</button>' : '<span class="hint">ขั้นสูงสุด</span>';
    return '<div class="sprow' + (own ? '' : ' locked') + '"><button class="btn seg sm" data-act="sp" data-v="' + k + '" aria-pressed="' + on + '"' + (own ? '' : ' disabled') + '>' + MOVES[k].th + '</button>' +
      '<span class="lv" title="ขั้นที่ ' + lv + '">' + (own ? stars : 'ยังไม่ได้เรียน') + '</span>' + act + '</div>';
  }).join('');
  return '<section class="gcard"><h2>ท่าไม้ตาย <small>เลือกใช้ได้ 2 ท่า</small></h2>' + rows +
    '<p class="hint">ฝึกท่าขั้นถัดไปใช้แรงซ้อม 1 ครั้ง ความล้า +' + SP_UP_FAT + ' ทุกขั้นที่สูงขึ้น ท่าบังและหลบยากขึ้น ' + Math.round(RULES.spLvAcc * 100) + '% และแรงขึ้น ' + Math.round(RULES.spLvDmg * 100) + '% ' +
    (nextFame ? '· ท่าถัดไปปลดฟรีเมื่อชื่อเสียงถึง ★ ' + nextFame + ' หรือจ่ายครูเรียนก่อนได้ ' : '') + '· ท่าที่เลือกออกสลับกันเมื่อเกจท่าไม้ตายเต็ม</p></section>';
}
// ---------- activity scenes: run, leisure, rest (website pictures; without them the plain versions stay) ----------
let SC = null;
const SCENE_LEN = {run: 11, fun: 10, rest: 11}, PACE = {lo: .45, hi: .85, decay: .3, step: .09};
function sceneStart(a) {
  const art = sceneArt(), keys = (SCENE_KEYS[a.id] || []).filter(k => art && art[k]); if (!keys.length) return a.id === 'run' && API.hasModels() && run3d(a);
  const key = keys[Math.floor(Math.random() * keys.length)];
  SC = {a, key, len: SCENE_LEN[a.id], pace: .55, inZone: 0, ticks: 0, last: '', caught: 0, spots: 0, nSpots: a.id === 'rest' ? 5 : 0,
    bites: key === 'fun_1' ? [2.2, 5 + Math.random(), 7.6 + Math.random()].map(t => ({t, shown: false, done: null})) : []};
  mini = null; render();
  SC.ctl = playScene($('stage'), key, art[key], SC.len, {tick: sceneTick, spot: () => { SC.spots++; SC.ctl.big(SC.spots >= SC.nSpots ? 'คลายแล้ว!' : 'ดีขึ้น', 'perfect'); }});
  $('stage').scrollIntoView({block: 'start', behavior: 'smooth'});
  return true;
}
// the run without the pictures (the claude.ai page has no room for them): the fighter runs on the spot in the camp,
// a stride for each tap, with the same pace bar and the same result as the pictured run
function run3d(a) {
  SC = {a, key: 'run3d', len: SCENE_LEN.run, pace: .55, inZone: 0, ticks: 0, last: '', caught: 0, spots: 0, nSpots: 0, bites: [], ctl: {step() {}, big() {}, end() {}}};
  mini = null; render();
  const ui = document.createElement('div'); ui.className = 'scene s3d'; ui.innerHTML = '<div class="scap">วิ่งรอบค่าย</div><div class="sbig"></div>';
  $('stage').appendChild(ui); $('stage').scrollIntoView({block: 'start', behavior: 'smooth'});
  const sc = SC;
  API.drillStart(Object.assign({fighter: S.body}, S.look), 'run').then(ok => {
    if (SC !== sc) { ui.remove(); API.drillStop(); return; } // left before the body was ready
    let live = true; const t0 = performance.now();
    sc.ctl = {step() { API.drillStrike('stride'); },
      big(text, cls) { const el = ui.querySelector('.sbig'); el.textContent = text; el.className = 'sbig ' + (cls || ''); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; },
      end() { live = false; ui.remove(); API.drillStop(); }};
    if (!ok) { sceneEnd(true); return; }
    const loop = () => { if (live) { sceneTick((performance.now() - t0) / 1000); requestAnimationFrame(loop); } };
    requestAnimationFrame(loop);
  });
  return true;
}
function sceneTick(t) {
  const sc = SC; if (!sc) return;
  if (sc.a.id === 'run') {
    const dt = Math.min(.1, t - (sc.lastT || t)); sc.lastT = t; // real time, whatever the frame rate
    sc.pace = Math.max(0, sc.pace - PACE.decay * dt); sc.ticks += dt; const ok = sc.pace >= PACE.lo && sc.pace <= PACE.hi; if (ok) sc.inZone += dt;
    const el = $('scPace'); if (el) { el.style.width = Math.min(100, sc.pace / 1.1 * 100) + '%'; el.className = ok ? 'ok' : sc.pace > PACE.hi ? 'hi' : ''; }
  }
  for (const b of sc.bites) {
    if (!b.shown && t >= b.t) { b.shown = true; sc.ctl.bite(); sc.ctl.big('ปลากินเบ็ด!', 'good'); }
    if (b.shown && !b.done && t > b.t + .9) { b.done = 'miss'; sc.ctl.big('ปลาหลุด', 'bad'); }
  }
  if (sc.nSpots) for (let i = 0; i < sc.nSpots; i++) if (t >= 1 + i * 1.7 && !(sc['s' + i])) { sc['s' + i] = 1; sc.ctl.showSpot(i); }
  if (t >= sc.len) sceneEnd(false);
}
function scenePress(kind) {
  const sc = SC; if (!sc) return;
  if (kind === 'L' || kind === 'R') { // strides: left and right in turn keep the pace, the same foot twice loses it
    if (kind !== sc.last) sc.pace = Math.min(1.1, sc.pace + PACE.step); else { sc.pace = Math.max(0, sc.pace - .06); sc.ctl.big('ก้าวผิดจังหวะ', 'bad'); }
    sc.last = kind; sc.ctl.step();
    const b = document.querySelector('[data-scene="' + kind + '"]'); if (b) { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); }
  } else if (kind === 'pull') {
    const t = (performance.now() / 1000), b = sc.bites.find(x => x.shown && !x.done);
    if (b) { b.done = 'hit'; sc.caught++; sc.ctl.big('ได้ปลา!', 'perfect'); } else sc.ctl.big('ยังไม่กิน', 'bad');
    void t;
  }
}
// abort = left the screen: nothing spent
function sceneEnd(abort) {
  const sc = SC; if (!sc) return; SC = null; sc.ctl.end(); tune();
  if (abort) return;
  mini = {act: sc.a};
  let extra = '';
  if (sc.a.id === 'run') { const r = sc.inZone / Math.max(.5, sc.ticks); trainResult(r >= .75 ? .95 : r >= .45 ? .75 : .4); extra = 'วิ่งเข้าจังหวะ ' + Math.round(r * 100) + '%'; }
  else { trainResult(1); }
  if (sc.key === 'fun_1') extra = 'ได้ปลา ' + sc.caught + ' ตัว' + (sc.caught >= 2 ? moodUp(1) : '');
  if (sc.a.id === 'rest' && sc.spots >= sc.nSpots) { S.fatigue = clamp(S.fatigue - 4, 0, 100); extra = 'นวดครบทุกจุด ลดล้าเพิ่มอีก 4'; }
  if (extra && view) { view.msg += ' · ' + extra; save(); render(); }
}
function sceneHtml() {
  const id = SC.a.id, fish = SC.key === 'fun_1';
  return '<section class="gcard drillpad"><h2>' + SC.a.th + '</h2>' +
    (id === 'run' ? '<div class="pace" aria-label="ความเร็วในการวิ่ง"><i id="scPace"></i></div><div class="dbtns"><button class="dbtn k-run" data-scene="L"><b>ซ้าย</b></button><button class="dbtn k-run" data-scene="R"><b>ขวา</b></button></div><p class="hint">แตะซ้าย ขวา สลับกัน ให้แถบความเร็วอยู่ในช่วงสีเขียว ยิ่งอยู่นานยิ่งได้ผล · คีย์บอร์ด ← →</p>'
      : fish ? '<div class="dbtns"><button class="dbtn k-fish" data-scene="pull"><b>ดึง!</b></button></div><p class="hint">รอทุ่นกระตุก แล้วกดดึงให้ทัน · คีย์บอร์ด space</p>'
      : id === 'rest' ? '<p class="hint">แตะจุดที่เรืองแสงบนภาพ ช่วยหมอนวดคลายกล้ามเนื้อ ครบทุกจุดลดล้าเพิ่ม</p>'
      : '<p class="hint">พักใจสบาย ๆ อารมณ์ดีขึ้น</p>') +
    '<button class="btn" data-act="sceneskip">ข้าม</button></section>';
}
function trainHtml() {
  if (SC) return sceneHtml();
  if (DR) return drillHtml();
  if (mini) return miniHtml();
  const c = cap();
  return '<section class="gcard"><h2>ตารางซ้อมวันนี้ <small>เหลือ ' + S.slots + ' ครั้ง</small></h2>' +
    (S.fatigue >= 70 ? '<p class="warn">ล้ามากแล้ว ซ้อมได้ผลน้อยลงและเสี่ยงเจ็บ ควรพัก</p>' : '') +
    '<div class="acts">' + ACTS.map(a => { const st = a.stat.map(k => STAT_TH[k] + ' ' + Math.floor(S.stats[k]) + '/' + c).join(' · '); return '<button class="act' + (a.drill ? ' drill' : '') + '" data-act="train" data-v="' + a.id + '"' + (S.slots < 1 ? ' disabled' : '') + '>' + art('act-' + a.id, 'pic') + '<b>' + a.th + (a.drill || a.id === 'run' ? ' <i>กดเอง</i>' : '') + '</b><span>' + a.note + '</span><span class="sm">' + (st || 'ไม่ได้ค่าพลัง') + ' · ล้า ' + (a.fat > 0 ? '+' : '') + a.fat + (failPct(a) ? ' · เสี่ยงซ้อมพลาด ' + failPct(a) + '%' : '') + (coachOf(a) ? ' · ครูช่วย +25%' : '') + '</span></button>'; }).join('') + '</div>' +
    (S.slots > 0 ? '<div class="fld">ไม่อยากกดเอง: ให้ครูคุมซ้อมแทน ได้ผลระดับดี</div><div class="autos">' + ACTS.filter(a => a.stat.length).map(a => { const free = coachFree(a); return '<button class="btn' + (free ? ' go' : '') + '" data-act="autotrain" data-v="' + a.id + '">' + a.th + ' · ' + (free ? 'ครูคุมฟรี' : '฿ ' + baht(autoCost())) + '</button>'; }).join('') +
      '<button class="btn" data-act="autoday">ซ้อมแทนให้ครบ ' + S.slots + ' ครั้ง · ไม่เกิน ฿ ' + baht(autoCost() * S.slots) + '</button></div>' : '') +
    (S.slots < 1 ? '<p class="hint">แรงซ้อมหมดแล้ว ไปหาคู่ชก หรือจบวันที่หน้าค่าย</p>' : '<p class="hint">กระสอบทราย ต้นกล้วย หุ่น และลงนวมซ้อมคู่ เป็นการซ้อมแบบกดเอง: ครูเรียกท่า ต่อย เตะ ถีบ ให้กดตามจังหวะ ยิ่งตรงยิ่งได้ผลมาก ซ้อมคู่มีปุ่มบัง กดตอนเพื่อนออกอาวุธ การซ้อมอื่นกดปุ่มออกแรงให้ตรงช่วงสีทอง อารมณ์ตอนนี้ "' + MOODS[S.mood] + '" ผลซ้อม ×' + MOOD_TRAIN[S.mood] + ' ล้าเกิน 50% เริ่มเสี่ยงซ้อมพลาด</p>') +
    (view && view.msg ? '<p class="' + (view.bad ? 'warn' : 'gain') + '">' + view.msg + '</p>' : '') + '</section>';
}
function miniHtml() {
  return '<section class="gcard"><h2>' + mini.act.th + '</h2><p class="hint">กดปุ่มตอนเข็มอยู่ในช่วงสีทอง</p>' +
    '<div class="meter"><div class="zone good"></div><div class="zone best"></div><div class="needle" id="gNeedle"></div></div>' +
    '<button class="btn go wide" data-act="hit">ออกแรง!</button></section>';
}
function dressHtml() {
  const L = pending ? pending.look : S.look, hex = c => '#' + c.toString(16).padStart(6, '0');
  const row = (field, label, map, swatch) => '<div class="fld">' + label + '</div><div class="sw">' + Object.keys(map).map(k => {
    const kind = LOOK_KIND[field], owned = !kind || k === 'none' || S.own[kind].includes(k), th = Array.isArray(map[k]) ? map[k][0] : map[k];
    return '<button class="swb" data-act="look" data-f="' + field + '" data-v="' + k + '" aria-pressed="' + (L[field] === k) + '"' + (swatch ? ' style="--c:' + (map[k][1] ? hex(map[k][1]) : 'linear-gradient(135deg,#1c1c22 50%,#6a4a2a 50%)') + '"' : '') + '>' + (swatch ? '<i></i>' : '') + th + (owned ? '' : ' <em>฿' + PRICE[kind][k] + '</em>') + '</button>';
  }).join('') + '</div>';
  let buy = '';
  if (pending) { const cost = pending.items.reduce((a, i) => a + i.price, 0); buy = '<div class="buy"><span>กำลังลองของที่ยังไม่มี: ' + pending.items.map(i => i.th + ' ฿' + i.price).join(', ') + '</span><div class="rowbtn"><button class="btn go" data-act="buy"' + (S.money < cost ? ' disabled' : '') + '>ซื้อ ฿ ' + baht(cost) + '</button><button class="btn" data-act="cancelbuy">ยกเลิก</button></div>' + (S.money < cost ? '<span class="warn">เงินไม่พอ ชกหาเงินก่อน</span>' : '') + '</div>'; }
  return '<section class="gcard"><h2>แต่งตัวนักมวย</h2>' + buy + '<label class="fld" for="gdname">ชื่อ</label><input id="gdname" class="inp" maxlength="24" value="' + esc(S.name) + '">' +
    row('shorts', 'สีกางเกง', API.COLORS, 1) + row('pattern', 'ลายกางเกง', API.PATTERNS) + row('trim', 'สีลายกางเกงและมงคล', API.COLORS, 1) + row('gloves', 'สีนวม', API.COLORS, 1) + row('band', 'ประเจียด (ผ้าผูกต้นแขน)', API.BANDS, 1) + row('skin', 'สีผิว', API.SKINS, 1) + (API.ROSTER[S.body][2] && API.ROSTER[S.body][2].bald ? '' : row('hair', 'สีผม', API.HAIR, 1)) + (noBeard(S.body) ? '' : row('beard', 'หนวดเครา (เปลี่ยนได้ฟรี)', API.BEARDS)) + row('head', 'มงคล (สวมตอนไหว้ครู ถอดก่อนชก)', API.HEADGEAR) +
    '<p class="hint">กดเลือกแล้วเห็นบนตัวนักมวยทันที ของที่มีราคาลองใส่ได้ก่อน ซื้อครั้งเดียวใช้ได้ตลอด สีที่ซื้อแล้วใช้ได้ทั้งกางเกง ลาย นวม และประเจียด สีผิวเปลี่ยนได้ฟรี</p></section>';
}
function oppCard(o, btn) {
  return '<div class="opp"><div class="oh"><b>' + esc(o.name) + '</b><span class="tag">' + o.diff + '</span></div><div class="sty">สาย' + styleTh(o.style) + ' · ค่าพลังเฉลี่ย ' + overall(o.stats) + (o.real ? ' · นักมวยของผู้เล่นจริง' : '') + (o.rp ? ' · RP ' + o.rp : '') + '</div>' +
    '<div class="rw">รางวัลชนะ ฿ ' + baht(o.money) + ' · ★ ' + o.fame + ' · สถานที่: ' + API.VENUES[o.venue] + '</div>' + btn + '</div>';
}
function fightHtml() {
  const tired = S.fatigue >= 90, dis = tired ? ' disabled' : '';
  const tourSec = tourHtml();
  const loc = localOpps().map(o => oppCard(o, '<button class="btn" data-act="pick" data-v="' + o.id + '"' + dis + '>ท้าชก</button>')).join('');
  const ro = rankedOpp();
  const rk = S.ranked > 0 ? oppCard(ro, '<button class="btn go" data-act="pick" data-v="r"' + dis + '>ชกจัดอันดับ</button>') : '<p class="hint">ชกจัดอันดับของวันนี้ครบแล้ว จบวันเพื่อชกต่อ หรือซื้อไฟต์เพิ่ม (วันละไม่เกิน ' + SHOP.extra.max + ' ไฟต์)</p><div class="rowbtn">' + extraBtn() + '</div>';
  const lgNow = league(S.rp), to = titleOpp();
  const title = S.belts.includes(lgNow) ? '<p class="hint">ครอง' + BELTS[lgNow] + 'แล้ว เข็มขัดถัดไปอยู่ที่ระดับสูงกว่า</p>'
    : !to ? '<p class="hint">ได้สิทธิ์ชิง' + BELTS[lgNow] + 'เมื่อคะแนนอันดับถึง RP ' + titleNeed() + ' (ตอนนี้ ' + S.rp + ')</p>'
    : S.title > 0 ? oppCard(to, '<button class="btn go" data-act="pick" data-v="t"' + dis + '>ชิง' + BELTS[lgNow] + '</button>') : '<p class="hint">ชิงเข็มขัดของวันนี้ไปแล้ว พรุ่งนี้ชิงใหม่ได้</p>';
  const df = defenseOpp(), rv = rivalOpp();
  const defSec = df ? '<section class="gcard">' + art('venue-' + df.venue, 'venue') + '<h2>ป้องกันแชมป์ <small>' + BELTS[df.belt] + '</small></h2>' + art('belt-' + (df.belt + 1), 'beltbig') +
    '<p class="hint">มีผู้ท้าชิงเข็มขัดของเรา ' + (S.day > S.defendDue ? '<b class="warn">ต้องขึ้นชกภายในวันที่ ' + (S.defendDue + DEFEND.grace) + ' ไม่งั้นถูกปลด</b>' : 'ขึ้นป้องกันได้ตั้งแต่วันนี้ ถ้าไม่ป้องกันภายใน ' + DEFEND.grace + ' วันจะถูกปลด') + ' แพ้ก็เสียเข็มขัด</p>' +
    oppCard(df, '<button class="btn go" data-act="pick" data-v="d"' + dis + '>ขึ้นป้องกันแชมป์</button>') + '</section>' : '';
  const rvSec = rv ? '<section class="gcard"><h2>ไฟต์ล้างตา <small>วันละ 1 ไฟต์</small></h2><p class="hint">คู่ปรับที่เคยชนะเรา เขาซ้อมมาเพิ่ม ค่าตัวสูงกว่าปกติ ชนะแล้วหายแค้น</p>' +
    oppCard(rv, '<button class="btn go" data-act="pick" data-v="v"' + dis + '>ท้าล้างตา</button>') + '</section>' : '';
  // how tired he is, what it costs him in the ring, and the two ways to get fresh
  const restBtns = '<div class="rowbtn">' + (S.slots > 0 ? '<button class="btn" data-act="train" data-v="rest">พัก นวด · ลดล้า ' + (32 + (S.staff.includes('massage') ? 10 : 0)) + ' (ใช้แรงซ้อม 1)</button>' : '') + '<button class="btn go" data-act="sleep">จบวัน นอนพัก · ลดล้า ' + (NIGHT + (S.staff.includes('massage') ? 12 : 0)) + '</button></div>';
  const fatNote = tired ? '<section class="gcard hot"><h2>ล้าเกินไป ขึ้นชกไม่ได้</h2><p class="warn">ล้า ' + Math.round(S.fatigue) + '% (ขึ้นชกได้เมื่อต่ำกว่า 90%)</p>' + restBtns + '</section>'
    : S.fatigue > 40 ? '<p class="warn">ล้า ' + Math.round(S.fatigue) + '% ค่าพลังตอนขึ้นชกเหลือ ' + Math.round(fatigueMul() * 100) + '% ชกตอนสดชื่นจะได้เปรียบกว่า</p>' + restBtns : '';
  return fatNote + pcupHtml() + tourSec + defSec + rvSec + challengeHtml() +
    '<section class="gcard">' + art('venue-' + LEAGUE_VENUE[lgNow], 'venue') + '<h2>ศึกชิงเข็มขัด <small>' + BELTS[lgNow] + '</small></h2>' + art('belt-' + (lgNow + 1), 'beltbig') + '<p class="hint">แชมป์เก่าแกร่งกว่าคู่ชกทั่วไป ชนะได้เข็มขัด เงินก้อนใหญ่ และ RP +25 ชิงได้วันละครั้ง</p>' + title + '</section>' +
    '<section class="gcard">' + art('venue-' + LEAGUE_VENUE[league(S.rp)], 'venue') + '<h2>ศึกจัดอันดับ <small>เหลือ ' + S.ranked + ' ไฟต์วันนี้</small></h2><p class="hint">ชนะได้คะแนนอันดับ แพ้เสียคะแนน คู่ชกคือนักมวยที่อันดับใกล้กัน</p>' + rk + '</section>' +
    '<section class="gcard">' + art('venue-chuek', 'venue') + '<h2>ศึกมวยคาดเชือก <small>งานประเพณี วันละ 1 ไฟต์</small></h2><p class="hint">ถอดนวม พันหมัดด้วยเชือก ชกบนลานดิน หมัดเท้าเข่าศอกหนักขึ้น การ์ดกันได้น้อยลง น็อกง่ายกว่าเวทีปกติ ไม่มีผลกับอันดับ ได้ชื่อเสียงมาก</p>' + (S.chuek > 0 ? oppCard(chuekOpp(), '<button class="btn" data-act="pick" data-v="c"' + dis + '>ขึ้นชกคาดเชือก</button>') : '<p class="hint">ชกคาดเชือกของวันนี้ไปแล้ว</p>') + '</section>' +
    '<section class="gcard">' + art('venue-temple', 'venue') + '<h2>เวทีงานวัดใกล้ค่าย <small>ท้าชกฝึกฝีมือ</small></h2><p class="hint">ไม่มีผลกับอันดับ ได้เงิน ชื่อเสียง และประสบการณ์เวที ทุกไฟต์เพิ่มความล้า 22</p>' + loc + '</section>';
}
function rankHtml() {
  const rows = rankRows(), me = rows.findIndex(r => r.me), show = new Set();
  rows.forEach((r, i) => { if (i < 10 || Math.abs(i - me) <= 3) show.add(i); });
  let html = '', lastI = -1;
  rows.forEach((r, i) => { if (!show.has(i)) return; if (lastI >= 0 && i - lastI > 1) html += '<div class="rk gap">…</div>'; lastI = i;
    html += '<div class="rk' + (r.me ? ' me' : '') + '"><span class="n">' + (i + 1) + '</span><span class="nm">' + (r.vip ? '<b class="star" title="เจ้าของค่าย">★</b> ' : '') + tagHtml(r.tag) + esc(r.name) + (r.real ? ' <i>ผู้เล่น</i>' : '') + '</span><span class="lg">' + LEAGUES[league(r.rp)][1] + '</span><span class="wl">' + r.w + '-' + r.l + (r.d ? '-' + r.d : '') + '</span><span class="rp">' + r.rp + '</span></div>'; });
  return upcomingHtml() + '<section class="gcard"><h2>ตารางอันดับ</h2><div class="rkh"><span>#</span><span>นักมวย</span><span>ระดับ</span><span>ชนะ-แพ้</span><span>RP</span></div>' + html +
    '<p class="hint">' + (CLOUD ? 'ออนไลน์: นักมวยของผู้เล่นคนอื่นที่เปิดหน้านี้จะขึ้นในตารางและถูกจับคู่ชกได้' : cloudNote + ' ตารางนี้มีเฉพาะคู่แข่งของระบบ') + '</p></section>';
}

// ---------- adverts and the one-time pack (mon.js answers; here are the rules of what they give) ----------
let monBusy = false, monPrice = ''; // an advert or a purchase is on screen; the store's price of the pack
// A bonus the player may take by watching an advert, each with a cap per real day. The owner of the pack takes them
// without watching (the caps stay). None of them touches a live match between players.
const AD = {
  purse:   {cap: 3, th: 'เงินรางวัลไฟต์นี้อีกเท่าตัว'},        // after a win: the purse again
  massage: {cap: 2, th: 'นวดคลายล้า −25', off: 25},            // at the camp: fatigue down
  revenge: {cap: 1, th: 'ลุกขึ้นแก้มือทันที'},                  // after a loss: this fight's fatigue is taken off, and the rematch is his today
  skip:    {cap: SKIP.adCap, th: 'ข้ามไปดูผลได้อีก ' + SKIP.ad + ' ครั้ง'} // out of skips for the day: a few more
};
// how many more of his own fights he may skip today (the real day: game days pass with a tap)
const skipLocked = () => !window.MUAY_SKIP_ANY && !!S && S.rec.w + S.rec.l + (S.rec.d || 0) < SKIP.learn; // one of his first bouts (checks set MUAY_SKIP_ANY)
// seconds of the fight still to be seen before the skip opens in those bouts (SKIP.watch); 0 = open
const skipWait = () => (F && !F.live && skipLocked() ? (F.began ? Math.max(0, Math.ceil(SKIP.watch - (API.fightT() || 0))) : SKIP.watch) : 0);
const speedOn = () => { const b = document.getElementById('btnSpeed'); return !!b && b.getAttribute('aria-pressed') === 'true'; };
const skipLeft = () => { if (!S.skip || S.skip.d !== adDay()) S.skip = {d: adDay(), n: 0, add: 0}; return Math.max(0, SKIP.free + S.skip.add - S.skip.n); };
const adDay = () => { const d = new Date(now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const adLeft = k => { if (S.ad.d !== adDay()) S.ad = {d: adDay(), n: {}}; return Math.max(0, AD[k].cap - (S.ad.n[k] || 0)); };
const adOn = () => MON.mode() !== 'none' || S.vip; // nothing to watch on the plain web page
// ---------- the shop: what money buys besides the camp's levels (SHOP in data.js) ----------
function shopHtml() {
  const row = (title, note, btn, pic) => '<div class="shoprow">' + (pic ? art('shop-' + pic, 'shopimg opt') : '') + '<div><b>' + title + '</b><span>' + note + '</span></div>' + btn + '</div>';
  const b = SHOP.build.map(x => row(x.th + (built(x.id) ? ' ✓' : ''), x.note, built(x.id) ? '<span class="hint">มีแล้ว</span>'
    : S.gym < x.gym ? '<span class="hint">ต้องเป็นค่ายระดับ ' + x.gym + '</span>'
    : '<button class="btn" data-act="shop" data-v="build:' + x.id + '"' + (S.money < x.price ? ' disabled' : '') + '>สร้าง ฿ ' + baht(x.price) + '</button>', x.id)).join('');
  const d = SHOP.daily.map(x => { const p = dailyPrice(x), done = boughtToday(x.id), idle = x.fat ? S.fatigue < 1 : S.mood >= 4;
    return row(x.th, x.note, done ? '<span class="hint">วันนี้แล้ว</span>' : '<button class="btn" data-act="shop" data-v="daily:' + x.id + '"' + (S.money < p || idle ? ' disabled' : '') + '>฿ ' + baht(p) + '</button>', x.id); }).join('');
  const tt = TITLES.map(t => { const own = S.titles.includes(t.id), on = S.tag === t.id, lock = !own && t.need && S.belts.length < t.need;
    return '<button class="btn sm ttlb' + (on ? ' on' : '') + '" data-act="title" data-v="' + t.id + '" aria-pressed="' + on + '"' + (!own && (lock || S.money < t.price) ? ' disabled' : '') + '>' + t.th + '<small>' + (on ? 'ใช้อยู่ ✓' : own ? 'แตะเพื่อใช้' : lock ? 'ต้องมีเข็มขัด ' + t.need + ' เส้น' : '฿ ' + baht(t.price)) + '</small></button>'; }).join('');
  const mp = meritPrice(), m = SHOP.merit;
  return '<section class="gcard" id="gShop"><h2>ใช้เงินในค่าย <small>สร้างค่าย ดูแลนักมวย ทำบุญ</small></h2>' + (view && view.shop ? '<p class="' + (view.bad ? 'warn' : 'gain') + '">' + esc(view.shop) + '</p>' : '') + '<div class="fld">สิ่งปลูกสร้าง · สร้างครั้งเดียวใช้ได้ตลอด</div>' + b +
    '<div class="fld">ดูแลนักมวย · วันละครั้ง ราคาตามระดับเวที</div>' + d +
    row(SHOP.extra.th + (extraToday() ? ' <small>วันนี้ซื้อแล้ว ' + extraToday() + '</small>' : ''), 'ชกจัดอันดับวันนี้ได้อีก 1 ไฟต์ ซื้อได้วันละ ' + SHOP.extra.max + ' ไฟต์ ไฟต์ต่อไปแพงขึ้น', extraBtn(), 'extra') +
    '<div class="fld">ทำบุญ · ครั้งต่อไปทำบุญมากขึ้น</div>' + row(m.th + (S.merit ? ' <small>ทำแล้ว ' + S.merit + ' ครั้ง</small>' : ''), 'ชื่อเสียง +' + m.fame + ' อารมณ์ดีขึ้น · คนในวงการนับถือ', '<button class="btn" data-act="shop" data-v="merit"' + (S.money < mp ? ' disabled' : '') + '>ถวาย ฿ ' + baht(mp) + '</button>', 'merit') +
    '<div class="fld">ฉายา · ขึ้นหน้าชื่อในตารางอันดับและแชทโลก ซื้อแล้วสลับใช้ได้ตลอด</div><div class="ttls">' + tt + '</div></section>';
}
// -> {ok, text}, or null when there is nothing to do
function shopBuy(v) {
  const [kind, id] = String(v).split(':'), no = text => ({ok: false, text});
  if (kind === 'build') {
    const x = shopOf(id); if (!x || built(id)) return null; if (S.gym < x.gym) return no('ต้องเป็นค่ายระดับ ' + x.gym + ' ก่อน');
    if (S.money < x.price) return no('เงินไม่พอ ต้องมี ฿ ' + baht(x.price));
    S.money -= x.price; S.build = S.build.concat(id); if (x.slots) S.slots += x.slots; // the new ring is used today already
    return {ok: true, text: 'สร้าง' + x.th + 'เสร็จแล้ว: ' + x.note};
  }
  if (kind === 'daily') {
    const x = SHOP.daily.find(d => d.id === id); if (!x || boughtToday(id)) return null; const p = dailyPrice(x);
    if (S.money < p) return no('เงินไม่พอ ต้องมี ฿ ' + baht(p));
    S.money -= p; S.shopDay = {day: S.day, ids: (S.shopDay && S.shopDay.day === S.day ? S.shopDay.ids : []).concat(id)};
    if (x.fat) { S.fatigue = clamp(S.fatigue - x.fat, 0, 100); return {ok: true, text: x.th + ' ความล้าเหลือ ' + Math.round(S.fatigue) + '%'}; }
    return {ok: true, text: x.th + moodUp(x.mood)};
  }
  if (kind === 'extra') {
    if (extraToday() >= SHOP.extra.max) return no('วันนี้ซื้อไฟต์เพิ่มครบ ' + SHOP.extra.max + ' ไฟต์แล้ว'); const p = extraPrice();
    if (S.money < p) return no('เงินไม่พอ ต้องมี ฿ ' + baht(p));
    S.money -= p; S.rkBuy = {day: S.day, n: extraToday() + 1}; S.ranked++;
    return {ok: true, text: 'ได้ไฟต์จัดอันดับเพิ่ม 1 ไฟต์ วันนี้เหลือ ' + S.ranked + ' ไฟต์'};
  }
  if (kind === 'merit') {
    const p = meritPrice(); if (S.money < p) return no('เงินไม่พอ ต้องมี ฿ ' + baht(p));
    S.money -= p; S.merit = (S.merit || 0) + 1; S.fame += SHOP.merit.fame;
    return {ok: true, text: SHOP.merit.th + ' ฿ ' + baht(p) + ' (ครั้งที่ ' + S.merit + ') ชื่อเสียง +' + SHOP.merit.fame + moodUp(SHOP.merit.mood) + (u => (u ? ' · ' + u : ''))(unlockSpecials())};
  }
  return null;
}
// a title: bought and worn at once; one he has is worn, or taken off when it is the one he wears
function titlePick(id) {
  const t = titleOf(id); if (!t) return null;
  if (S.titles.includes(id)) { S.tag = S.tag === id ? '' : id; return {ok: true, text: S.tag ? 'ใช้ฉายา "' + t.th + '"' : 'ถอดฉายาแล้ว'}; }
  if (t.need && S.belts.length < t.need) return {ok: false, text: 'ฉายานี้ต้องมีเข็มขัด ' + t.need + ' เส้น'};
  if (S.money < t.price) return {ok: false, text: 'เงินไม่พอ ต้องมี ฿ ' + baht(t.price)};
  S.money -= t.price; S.titles = S.titles.concat(id); S.tag = id; newsPost([{k: 'tag', n: TITLES.indexOf(t)}]);
  return {ok: true, text: 'ได้ฉายา "' + t.th + '" แล้ว ขึ้นหน้าชื่อในตารางอันดับและแชท'};
}
// the button for one bonus (label: what he gets here, e.g. the sum); '' where there is nothing to offer
function adBtn(k, label, extra) {
  if (!adOn()) return ''; const left = adLeft(k);
  if (!left) return '<p class="hint">' + AD[k].th + ': วันนี้รับครบ ' + AD[k].cap + ' ครั้งแล้ว</p>';
  return '<button class="btn adb" data-act="adr" data-v="' + k + '"' + (extra || '') + '>' + (S.vip ? '★ รับเลย · ' : '▶ ดูโฆษณา · ') + label + ' <small>เหลือ ' + left + ' ครั้งวันนี้</small></button>';
}
async function adReward(k, el) {
  if (!AD[k] || !adOn() || !adLeft(k) || monBusy) return;
  if (k === 'purse' && !(F && F.res && F.res.win && !F.res.ad)) return;
  if (k === 'revenge' && !(F && F.res && F.res.win === false && !F.res.ad && F.res.rev)) return;
  if (!S.vip) { monBusy = true; if (el) el.disabled = true; const ok = await MON.rewarded(k); monBusy = false; if (!ok) { if (el) el.disabled = false; view = Object.assign(view || {}, {note: 'ดูโฆษณาไม่จบ ยังไม่ได้รับของ'}); render(); return; } }
  if (!adLeft(k)) return; S.ad.n[k] = (S.ad.n[k] || 0) + 1; if (view) delete view.note;
  if (k === 'purse') { S.money += F.res.money; F.res.ad = 'ได้เงินรางวัลเพิ่ม ฿ ' + baht(F.res.money); }
  else if (k === 'massage') { S.fatigue = clamp(S.fatigue - AD.massage.off, 0, 100); view = {note: 'นวดคลายล้าแล้ว ความล้าเหลือ ' + Math.round(S.fatigue) + '%'}; }
  else if (k === 'skip') { skipLeft(); S.skip.add += SKIP.ad; }
  else if (k === 'revenge') { S.fatigue = clamp(S.fatigue - F.res.fat, 0, 100); S.rematch = 1; F.res.ad = 'พร้อมแก้มือ: ความล้าของไฟต์นี้หายไป และมีสิทธิ์ล้างตา ' + esc(F.opp.name) + ' วันนี้ (ที่เมนูหาคู่ชก)'; }
  save(); topBar(); render();
}
// The pack: bought once. No adverts between screens, the bonuses above without watching, every colour, and a gold star by the name.
function vipOn() { if (S.vip) return; S.vip = true; S.own.colors = Object.keys(API.COLORS); save(); if (CLOUD) pushCloud(); }
const VIP_PERKS = ['ไม่มีโฆษณาคั่น', 'รับโบนัสจากจุดโฆษณาได้ทันที ไม่ต้องดู', 'ปลดล็อกสีครบทั้ง ' + 9 + ' สี (กางเกง นวม ประเจียด)', 'ดาวทอง ★ หน้าชื่อในตารางอันดับ'];
function vipHtml() {
  if (PAID || (PORTAL && !S.vip)) return '';
  if (S.vip) return '<section class="gcard vip"><h2>★ เจ้าของค่าย</h2><p class="hint">ขอบคุณที่สนับสนุนเกม · ' + VIP_PERKS.join(' · ') + '</p></section>';
  const m = MON.mode(), pr = monPrice || '';
  return '<section class="gcard vip"><h2>แพ็กเจ้าของค่าย <small>ซื้อครั้งเดียว ใช้ได้ตลอด</small></h2><ul class="perks">' + VIP_PERKS.map(x => '<li>' + x + '</li>').join('') + '</ul>' +
    (m === 'none' ? '<button class="btn" data-act="vipsoon">' + (S.vipAsk ? 'ขอบคุณที่สนใจ เร็ว ๆ นี้ในแอปมือถือ ✓' : 'สนใจแพ็กนี้ (เร็ว ๆ นี้ในแอปมือถือ)') + '</button>'
      : '<div class="rowbtn"><button class="btn go" data-act="vipbuy">ซื้อ' + (pr ? ' ' + esc(pr) : '') + '</button><button class="btn" data-act="viprestore">กู้คืนการซื้อ</button></div>') +
    (view && view.vipNote ? '<p class="hint">' + view.vipNote + '</p>' : '') + '</section>';
}
// at start, and when asked: what the store says is owned decides (in the app); elsewhere the save keeps it
async function vipSync(say) {
  const own = await MON.owned(); if (own) { if (own.includes(MON.PRODUCT)) vipOn(); else if (S && S.vip && MON.mode() === 'native') { S.vip = false; save(); } }
  if (say) { view = Object.assign(view || {}, {vipNote: own ? (S.vip ? 'กู้คืนแล้ว: แพ็กเจ้าของค่ายใช้งานอยู่' : 'ไม่พบการซื้อในบัญชีสโตร์นี้') : 'กู้คืนได้ในแอปมือถือเท่านั้น'}); render(); }
}

// ---------- fight flow ----------
// Scouting report: how the other man likes to fight (his style's usual plan), his best and worst numbers, his trained moves
const HABIT = {ag: {attack: 'ชอบเดินบี้เข้าหา', balanced: 'ดูเชิงเป็นจังหวะ', counter: 'ชอบยืนรอสวน'}, range: {out: 'คุมระยะวงนอก', mixed: '', in: 'ชอบเข้าวงใน'}, target: {head: 'เล็งหัว', body: 'เน้นลำตัว', leg: 'ตัดขา', mixed: ''}};
const WEAK = {pow: 'หมัดไม่หนัก แลกวงในได้', kick: 'เตะไม่หนัก ยืนวงนอกได้', spd: 'ช้า ออกอาวุธก่อนได้เปรียบ', def: 'การ์ดหลวม ออกอาวุธบ่อย ๆ', end: 'อึดน้อย ยกท้ายจะหมดแรง เร่งยกหลัง', chin: 'คางไม่แข็ง ลูกหนักเข้าหน้าได้ผล'};
const STRONG = {pow: 'หมัดหนัก ระวังเข้าวงใน', kick: 'เตะหนัก อย่ายืนวงนอกนาน', spd: 'เร็ว หลบเก่ง อย่าออกอาวุธเดี่ยว ๆ', def: 'ป้องกันดี ต้องออกเป็นชุด', end: 'อึด ลากยาวไม่ช่วยเรา', chin: 'คางแข็ง น็อกยาก ต้องเก็บแต้ม'};
function scoutHtml(o) {
  const p = OPP_PLAN[o.style], ks = KEYS.slice().sort((a, b) => o.stats[b] - o.stats[a]), lg = league(S.rp), lv = oppSpLv(o.style, lg, o.kind === 'title')[STYLES.find(x => x.id === o.style).sp[0]];
  const habit = [HABIT.ag[p.ag], HABIT.range[p.range], HABIT.target[p.target]].filter(Boolean).join(' '), riv = S.rivals.find(x => x.name === o.name);
  const lines = [habit, 'จุดแข็ง: ' + STAT_TH[ks[0]] + ' ' + o.stats[ks[0]] + ' (' + STRONG[ks[0]] + ')', 'จุดอ่อน: ' + STAT_TH[ks[5]] + ' ' + o.stats[ks[5]] + ' (' + WEAK[ks[5]] + ')',
    'ท่าไม้ตาย: ' + STYLES.find(x => x.id === o.style).sp.map(k => MOVES[k].th).join(' · ') + ' ขั้น ' + lv].concat(riv ? [(riv.losses ? 'เคยชนะเรา ' + riv.losses + ' ครั้ง' : '') + (riv.draws ? (riv.losses ? ' · ' : '') + 'เคยเสมอกัน ' + riv.draws + ' ครั้ง' : '')] : []);
  return '<div class="scout"><b>รายงานคู่ชก</b><ul>' + lines.map(l => '<li>' + l + '</li>').join('') + '</ul></div>';
}
// One-touch corner orders between rounds: each sets the whole plan
const QUICK = {teep: ['ถีบดักคุมระยะ', {ag: 'counter', range: 'out', target: 'body'}], press: ['เดินบี้เข้าวงใน', {ag: 'attack', range: 'in', target: 'mixed'}], ease: ['ผ่อนแรง เก็บแต้ม', {ag: 'balanced', range: 'out', target: 'mixed'}]};
const quickHtml = () => '<div class="fld">สั่งด่วน</div><div class="quick">' + Object.keys(QUICK).map(k => { const q = QUICK[k][1], on = F.plan.ag === q.ag && F.plan.range === q.range && F.plan.target === q.target; return '<button class="btn seg" data-act="quick" data-v="' + k + '" aria-pressed="' + on + '">' + QUICK[k][0] + '</button>'; }).join('') + '</div>';
function planHtml() {
  const o = F.opp, me = playerSpec();
  return '<section class="gcard"><h2>ก่อนขึ้นเวที <small>' + API.VENUES[o.venue] + '</small></h2><div class="vs"><div class="statbox r"><b>' + esc(S.name) + '</b><span class="sty">สาย' + styleTh(S.style) + (fatigueMul() < 1 ? ' · ล้า ค่าพลังลด ' + Math.round((1 - fatigueMul()) * 100) + '%' : '') + '</span>' + statBars(me.stats) + '</div>' +
    '<div class="statbox b"><b>' + esc(o.name) + '</b><span class="sty">สาย' + styleTh(o.style) + '</span>' + statBars(o.stats) + '</div></div>' +
    scoutHtml(o) + '<p class="advice"><b>พี่เลี้ยง:</b> ' + matchupTip(o.style) + '</p>' + quickHtml() + planPicker(F.plan) + fansHtml() +
    '<div class="rowbtn"><button class="btn go wide" data-act="startfight">ขึ้นเวที</button><button class="btn" data-act="backout">ถอนตัว</button></div></section>';
}
function advice(st) {
  const me = st[0], op = st[1], tips = [];
  if (op.wearLeg > 28) tips.push('ขาเขาเริ่มช้าแล้ว เตะขาต่อ');
  if (me.st < 38) tips.push('แรงเราเหลือน้อย ตั้งรับ เก็บแรง');
  if (op.st < 38) tips.push('เขาหอบแล้ว บุกเลย');
  if (op.head >= me.head + 3) tips.push('เราโดนเข้าหน้าบ่อย ถอยวงนอก หรือตั้งรับ');
  if (op.wearBody > 34) tips.push('ลำตัวเขาช้ำ เน้นลำตัวต่อ แรงเขาจะฟื้นช้า');
  const diff = Math.round(me.pts - op.pts);
  if (diff <= -10) tips.unshift('แต้มตาม ' + (-diff) + ' ต้องบุกหนัก หรือทำให้เขาถูกนับ (ได้ +10)');
  else if (diff < -2) tips.unshift('แต้มตาม ' + (-diff) + ' ออกอาวุธให้เข้าเป้ามากขึ้น');
  else if (diff >= 8) tips.push('แต้มนำ ' + diff + ' คุมเกม อย่าเสี่ยงโดนนับ (เสีย 10 แต้ม)');
  if (!tips.length) tips.push('ยกนี้สูสี ' + matchupTip(F.opp.style));
  return tips.slice(0, 2);
}
function breakHtml() {
  const st = F.stats, n = F.round;
  const line = (label, a, b) => '<span>' + a + '</span><b>' + label + '</b><span>' + b + '</span>';
  const count = F.restHold ? '<p class="hint">หยุดเวลาไว้แล้ว เลือกแผนได้ตามสบาย กด "ชกต่อ" เมื่อพร้อม</p>'
    : '<div class="restline"><span>ยก ' + (n + 1) + ' เริ่มเองใน <b class="cd big" data-restcd="' + F.restEnd + '">' + Math.max(0, Math.ceil((F.restEnd - now()) / 1000)) + '</b> วินาที</span><button class="btn" data-act="resthold">รอก่อน</button></div>';
  return '<section class="gcard"><h2>พักยก ' + n + '</h2>' + count + '<div class="rowbtn"><button class="btn go" data-act="resume">เริ่มยก ' + (n + 1) + ' เลย · แผนเดิม</button><button class="btn link" data-act="nobreak" aria-pressed="' + !!S.noBreak + '">' + (S.noBreak ? '✓ ' : '') + 'ไม่ต้องหยุดพักยก</button></div><div class="cmp">' + line('แต้มยกนี้', st[0].rp, st[1].rp) + line('แต้มรวม', Math.round(st[0].pts), Math.round(st[1].pts)) + line('เข้าเป้า', st[0].landed, st[1].landed) + line('เข้าหน้า', st[0].head, st[1].head) + line('เข้าลำตัว', st[0].body, st[1].body) + line('เข้าขา', st[0].leg, st[1].leg) + line('แรงเหลือ', Math.round(st[0].st) + '%', Math.round(st[1].st) + '%') + line('พลังชีวิต', Math.round(st[0].hp) + '%', Math.round(st[1].hp) + '%') + '</div>' +
    advice(st).map(t => '<p class="advice"><b>พี่เลี้ยง:</b> ' + t + '</p>').join('') + quickHtml() + '<div class="fld">แผนยกต่อไป</div>' + planPicker(F.plan) +
    '<button class="btn go wide" data-act="resume">ชกต่อ</button></section>';
}
function liveHtml() {
  if (F.live) return '<section class="gcard slim"><div class="kv"><span>' + (F.live.cup ? 'ศึกชิงถ้วยผู้เล่น' + (F.clock ? ' · สด' : '') : F.live.exh ? 'อุ่นเครื่อง' : F.clock ? 'ท้าชก · สด' : 'ท้าชก') + '</span><b>' + esc(F.live.fromName) + ' vs ' + esc(F.live.toName) + '</b><span>เวที</span><b>' + API.VENUES[F.live.venue] + '</b>' + (F.clock && F.me >= 0 ? '<span>แผนตอนนี้</span><b>' + planText(F.plan) + '</b>' : '') + (F.clock ? '<span>ผู้ชม</span><b data-viewers>' + viewers(F.live) + '</b>' : '') + '</div>' +
    (F.loading ? '<p class="hint">กำลังขึ้นเวที…</p>' : F.clock ? cheerHtml() + (F.me < 0 ? '<div class="rowbtn"><button class="btn" data-act="home">ออกจากการชม</button></div>' : '') + '<p class="hint">ชกสดพร้อมกันทั้งสองฝั่ง ภาพและแต้มเดียวกัน · พักยก ' + LIVE_REST + ' วินาที ' + (F.me >= 0 ? 'เลือกแผนยกถัดไปได้ ' : '') + 'แล้วชกต่อเอง</p>' : '<div class="rowbtn"><button class="btn" data-act="skip">ข้ามไปดูผล</button></div>') + '</section>';
  const sl = skipLeft(), learn = skipLocked(), wait = skipWait();
  return '<section class="gcard slim"><div class="kv"><span>แผนตอนนี้</span><b>' + planText(F.plan) + '</b><span>คู่ชก</span><b>' + esc(F.opp.name) + ' · สาย' + styleTh(F.opp.style) + '</b></div>' +
    '<div class="rowbtn">' + (wait ? '<button class="btn" data-act="skip" disabled>ข้ามไปดูผลได้ใน <b data-skipcd>' + wait + '</b> วินาที</button>' : sl ? '<button class="btn" data-act="skip">ข้ามไปดูผล <small>เหลือ ' + sl + ' ครั้งวันนี้</small></button>' : '<button class="btn" data-act="skip" disabled>ข้ามไปดูผล · วันนี้ใช้ครบแล้ว</button>') +
    (learn ? '<button class="btn" data-act="speed2" aria-pressed="' + speedOn() + '">' + (speedOn() ? '✓ เร็ว ×2 · แตะเพื่อดูปกติ' : 'เร็ว ×2') + '</button>' : '') +
    '<button class="btn link" data-act="nobreak" aria-pressed="' + !!S.noBreak + '">' + (S.noBreak ? 'ไม่ต้องหยุดพักยก · แตะเพื่อหยุดแก้แผนทุกพักยก' : 'หยุดพักยกทุกยก · แตะเพื่อไม่ต้องหยุดพักยก') + '</button></div>' +
    (wait ? '<p class="hint">ดูนักมวยของคุณออกอาวุธสักครู่ · กด "เร็ว ×2" เพื่อดูเร็วขึ้น</p>' : sl ? '' : adBtn('skip', 'ข้ามได้อีก ' + SKIP.ad + ' ครั้ง') + '<p class="hint">ข้ามไปดูผลได้วันละ ' + SKIP.free + ' ไฟต์ ได้สิทธิ์ใหม่ตอนเที่ยงคืน · กด "เร็ว ×2" ใต้ภาพเพื่อดูเร็วขึ้น</p>') + '</section>';
}
function resultHtml() {
  const r = F.res;
  if (F.live) return '<section class="gcard"><h2' + (r.draw && r.win != null ? ' class="draw">เสมอ · แต้มเท่ากัน' : r.win == null ? '>' + (F.live.cup ? 'ผลศึกชิงถ้วยผู้เล่น' : F.live.exh ? 'ผลไฟต์อุ่นเครื่อง' : 'ผลการท้าชก') : ' class="' + (r.win ? 'win' : 'lose') + ' ribbon" data-ui="ribbon-' + (r.win ? 'win' : 'lose') + '">' + (r.win ? 'ชนะ' : 'แพ้') + ' ' + esc(r.how)) + '</h2><p class="hint">' + esc(r.detail) + '</p>' + r.extra.map(x => '<p class="gain">' + x + '</p>').join('') + (F.me < 0 ? '<div class="rowbtn"><button class="btn go" data-act="watchmore">ดูคู่อื่นต่อ</button><button class="btn" data-act="home">กลับค่าย</button></div>' : '<button class="btn go wide" data-act="home">กลับค่าย</button>') + '</section>';
  return '<section class="gcard">' + (r.draw ? '<h2 class="draw">เสมอ · แต้มเท่ากัน</h2>' : '<h2 class="' + (r.win ? 'win' : 'lose') + ' ribbon" data-ui="ribbon-' + (r.win ? 'win' : 'lose') + '">' + (r.win ? 'ชนะ' : 'แพ้') + ' ' + esc(r.how) + '</h2>') + '<p class="hint">' + esc(r.detail) + '</p>' +
    '<div class="kv"><span>เงินรางวัล</span><b>+ ฿ ' + baht(r.money) + '</b><span>ชื่อเสียง</span><b>+ ' + r.fame + '</b>' + (r.drp != null ? '<span>คะแนนอันดับ</span><b>' + (r.drp >= 0 ? '+' : '') + r.drp + ' (เป็น ' + S.rp + ')</b>' : '') + '<span>ประสบการณ์เวที</span><b>' + r.xp + '</b><span>ความล้า</span><b>+' + r.fat + '</b></div>' +
    (r.promo ? '<p class="gain">เลื่อนขึ้น' + r.promo + '! โบนัส ฿ ' + baht(r.promoMoney) + '</p>' : '') + r.extra.map(x => '<p class="gain">' + x + '</p>').join('') +
    (r.ad ? '<p class="gain">' + r.ad + '</p>' : r.win ? adBtn('purse', 'รับเงินรางวัลอีก ฿ ' + baht(r.money)) : r.rev ? adBtn('revenge', 'ลุกขึ้นแก้มือทันที (ล้างความล้า +' + r.fat + ' ของไฟต์นี้)') : '') +
    (view && view.note ? '<p class="hint">' + view.note + '</p>' : '') + '</section>' + nextFightHtml() +
    '<section class="gcard slim"><button class="btn wide" data-act="home">กลับค่าย</button></section>';
}
function renderFight() {
  $('gNav').innerHTML = '';
  const b = $('gBody');
  if (F.phase === 'plan') b.innerHTML = planHtml();
  else if (F.phase === 'break') b.innerHTML = F.live ? liveBreakHtml() : breakHtml();
  else if (F.phase === 'result') b.innerHTML = F.res ? resultHtml() : '<section class="gcard slim"><p class="hint">กำลังบันทึกผล…</p></section>';
  else b.innerHTML = liveHtml();
}
function plansFor() { return [F.plans, [OPP_PLAN[F.opp.style], OPP_PLAN[F.opp.style], OPP_PLAN[F.opp.style]]]; }
// What is at stake in the ring, for the presentation after the raised hand: a belt (a title fight or a defence) or the
// tournament's cup (its final)
function prizeFor(o) {
  if (o.kind === 'title' || o.kind === 'defense') return {kind: 'belt', tier: o.belt, name: (o.kind === 'title' ? 'แชมป์คนใหม่ ' : 'ป้องกันแชมป์ ') + BELTS[o.belt]};
  const tr = S.tour, now = o.kind === 'tour' && tr && tr.rounds[tr.res.length];
  return now && now.length === 2 ? {kind: 'cup', tier: tr.t, name: 'แชมป์' + TOURS[tr.t].th} : null;
}
async function startFight() {
  F.plans = [F.plan, F.plan, F.plan].map(p => Object.assign({}, p)); F.phase = 'live'; S.plan = Object.assign({}, F.plan);
  setMode(true); render();
  const o = F.opp; useCount('f', o.kind || 'local');
  const fan = fansOf(S.fans), fp = fan ? fansPrice(fan) : 0; F.fans = null; // the cheering section is paid now, if he has the money
  if (fan && S.money >= fp) { S.money -= fp; F.fans = {id: fan.id, paid: fp}; save(); topBar(); } else if (fan) F.fansShort = true;
  const f = F; f.began = false; f.fr0 = API.frames(); f.at0 = performance.now(); // pictures a second over this fight go into the save (useFps)
  await API.startFight({fans: F.fans ? {name: S.name, tag: S.tag && titleOf(S.tag) ? titleOf(S.tag).th : '', banners: fan.banners, flags: fan.flags, hype: fan.hype} : null,venue: o.venue, rules: o.kind === 'tour' ? Object.assign({}, VENUE_RULES[o.venue], NO_DRAW) : VENUE_RULES[o.venue] || null, seed: F.seed, specs: [playerSpec(), {name: o.name, first: o.name, style: o.style, stats: o.stats, skin: 1, spLv: oppSpLv(o.style, league(S.rp), o.kind === 'title')}], plans: plansFor(), prize: prizeFor(o),
    looks: [Object.assign({name: S.name, fighter: S.body}, S.look), Object.assign({name: o.name, fighter: o.body}, o.look)]});
  if (F === f) { f.began = true; if (f.phase === 'live' && skipLocked()) render(); } // its own clock from here (skipWait)
}
function onRoundBreak(n, st, left) {
  if (F && F.live) { if (left != null) liveBreak(n, st, left); return; } // a live match: a rest by the clock
  F.phase = 'break'; F.round = n; F.stats = st;
  if (S.noBreak) { F.phase = 'live'; render(); API.resume(); return; } // the player chose not to stop between rounds: same plan, straight on
  F.restEnd = now() + REST_AUTO * 1000; F.restHold = false; restStop(); restTimer = setInterval(restTick, 250);
  render(); $('gBody').scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
// The rest of the player's own fight is timed: REST_AUTO seconds, then the next round starts by itself with the plan
// that is on screen. "Wait" stops the count, and the rest then lasts until he presses on, as it always did.
let restTimer = 0;
function restStop() { clearInterval(restTimer); restTimer = 0; }
function restTick() {
  if (!F || F.live || F.phase !== 'break' || F.restHold) { restStop(); return; }
  if (F.restEnd - now() <= 0) { restGo('auto'); return; }
  fillCountdowns();
}
function restGo(how) { // on with the fight: the plan on screen is the plan for the rounds left
  restStop(); if (!F || F.live || F.phase !== 'break') return;
  useCount('rest', how || (F.restHold ? 'held' : 'go')); // pressed on, pressed on after "wait", or the count ran out
  for (let i = F.round; i < 3; i++) F.plans[i] = Object.assign({}, F.plan);
  API.replan(plansFor()); F.phase = 'live'; render(); API.resume(); $('stage').scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function onOver(res) {
  if (F && F.live) { liveMatchOver(res); return; }
  useCount('end', F.skipped ? 'skip' : 'full');
  const draw = res.w < 0, win = res.w === 0, o = F.opp, ko = !draw && res.how !== 'คะแนน', lgBefore = league(S.rp); // a draw: level on points after three rounds
  const r = {win, draw, how: draw ? 'เสมอ' : res.how === 'คะแนน' ? 'คะแนน' : res.how + ' ยก ' + res.round, detail: (res.move ? 'ปิดเกมด้วย' + MOVES[res.move].th + ' · ' : '') + 'แต้ม ' + res.pts[0] + ' ต่อ ' + res.pts[1] + (res.how === 'คะแนน' && res.pts[0] === res.pts[1] ? ' (เท่ากัน ตัดสินจากความเสียหายที่ทำได้)' : '') + ' · ' + 'เข้าเป้า ' + res.landed[0] + ' ต่อ ' + res.landed[1]};
  r.money = win ? o.money + (ko ? 80 : 0) : Math.round(o.money * (draw ? .5 : .25)); r.fame = win ? o.fame + (ko ? 2 : 0) : draw ? Math.max(1, Math.round(o.fame * .4)) : 1; // a draw splits the purse
  r.fat = 22 + (!win && ko ? 12 : 0);
  if (o.kind === 'ranked' || o.kind === 'tour') { const ex = 1 / (1 + Math.pow(10, (o.rp - S.rp) / 400)); r.drp = Math.round(32 * ((win ? 1 : draw ? .5 : 0) - ex)); S.rp = Math.max(600, S.rp + r.drp); if (o.kind === 'ranked') S.ranked = Math.max(0, S.ranked - 1); }
  if (o.kind === 'tour' && !win) r.money = Math.round(o.money * .3); // the purse of the round for a win; a loser's fee otherwise
  if (o.kind === 'chuek') S.chuek = 0;
  if (o.kind === 'ranked') vsNote(o, r);
  if (o.kind === 'title') { S.title = 0; if (win) { S.belts.push(o.belt); S.honors.push({k: 'belt', i: o.belt, d: S.day, vs: o.name}); r.drp = 25; S.rp += 25; S.defendDue = S.day + DEFEND.every; } }
  const rivalLine = [];
  if (o.kind === 'rival') { S.rematch = 0; if (win) { S.rivals = S.rivals.filter(x => x.name !== o.name); rivalLine.push('ล้างตา ' + o.name + ' สำเร็จ!' + moodUp(1)); } }
  if (o.kind === 'title' && draw) rivalLine.push('เสมอกัน แชมป์ยังครอง' + BELTS[o.belt] + ' พรุ่งนี้ชิงใหม่ได้');
  if (o.kind === 'defense') { S.defendDue = S.day + DEFEND.every; if (win || draw) { S.defends++; rivalLine.push(draw ? 'เสมอกัน ยังครอง' + BELTS[o.belt] + 'ไว้ได้ (ป้องกันครั้งที่ ' + S.defends + ')' : 'ป้องกัน' + BELTS[o.belt] + 'สำเร็จ ครั้งที่ ' + S.defends); } else { S.belts = S.belts.filter(b => b !== o.belt); rivalLine.push('เสีย' + BELTS[o.belt] + 'ให้ ' + o.name); } }
  if (o.kind === 'tour') rivalLine.push(...tourAfter(o, win, r.how));
  if (F.fans) { const fan = fansOf(F.fans.id), ff = win ? fan.fame : 0; r.fame += ff; rivalLine.push(fan.th + ' ฿ ' + baht(F.fans.paid) + (ff ? ' · กองเชียร์ช่วยให้คนรู้จักมากขึ้น ชื่อเสียง +' + ff : '')); }
  else if (F.fansShort) rivalLine.push('เงินไม่พอพากองเชียร์ไปไฟต์นี้');
  if (!win && o.kind !== 'title' && o.kind !== 'defense' && o.kind !== 'tour') { // he goes on the rivals list (or stays at the top of it): a loss to avenge, or a draw to settle
    const prev = S.rivals.find(x => x.name === o.name), entry = {name: o.name, style: o.style, body: o.body, look: o.look, stats: roundStats(o.stats), losses: (prev ? prev.losses : 0) + (draw ? 0 : 1), draws: (prev && prev.draws || 0) + (draw ? 1 : 0)};
    S.rivals = [entry].concat(S.rivals.filter(x => x.name !== o.name)).slice(0, RIVAL.keep); r.rev = !draw;
    if (draw) rivalLine.push('เสมอกับ ' + o.name + ': มีไฟต์ล้างตาให้ท้าที่หน้าหาคู่ชก');
  }
  // ring experience: a little growth in what the style leans on, more for a win
  const grow = win ? .7 : draw ? .5 : .35, ks = KEYS.slice().sort((a, b) => START[S.style][b] - START[S.style][a]).slice(0, 2);
  ks.forEach(k => { S.stats[k] = Math.min(cap(), S.stats[k] + grow); }); r.xp = ks.map(k => STAT_TH[k] + ' +' + grow).join(' · ');
  S.money += r.money; S.fame += r.fame; S.fatigue = clamp(S.fatigue + r.fat, 0, 100);
  if (win) { S.rec.w++; if (ko) S.rec.ko++; } else if (draw) S.rec.d = (S.rec.d || 0) + 1; else S.rec.l++;
  if (S.rp > S.best) { const lgNow = league(S.rp); if (lgNow > league(S.best)) { r.promo = LEAGUES[lgNow][1]; r.promoMoney = 1000 * lgNow; S.money += r.promoMoney; } S.best = S.rp; }
  S.log.unshift({w: win, d: draw, o: o.name, h: r.how}); S.log = S.log.slice(0, 12);
  r.extra = [o.kind === 'title' && win ? 'ได้' + BELTS[o.belt] + 'มาครอง!' : '', (win ? moodUp(ko ? 2 : 1) : draw ? '' : moodUp(ko ? -2 : -1)).trim(), win ? mission('win') : '', o.kind === 'ranked' ? mission('ranked') : '', unlockSpecials()].concat(rivalLine).filter(Boolean);
  save(); F.res = r; F.phase = 'result'; newsPost(fightNews(o, res, r, win, draw, ko)); topBar(); render(); $('gBody').scrollIntoView({block: 'nearest', behavior: 'smooth'});
  void lgBefore;
}

// ---------- online challenges ----------
// One player challenges another (from the ranking board) for a set time. The other accepts or declines. At that time
// both, and anyone else who opens the page, watch the same fight: the simulation is deterministic, so everyone runs it
// from the same seed, the two fighters as they were when challenged and accepted, and the plans they chose then.
// Shared documents (rules in the artifact's db declaration): challenges/<challenger id> {name, list: {<opponent id>: …}}
// and answers/<responder id> {list: {<challenger id>: …}}; each player writes only his own document.
const CH_PAID = 3; // challenge matches a day that pay (one per opponent)
const MATCH_LEN = LIVE.matchLen * 1e3, MATCH_KEEP = LIVE.keepDays * 24 * 3600e3, CH_REWARD = LIVE.reward; // the rules of a match live in data.js (LIVE): the server reads the same ones
const CH = {cdocs: {}, adocs: {}, on: false, live: new Set(), entered: new Set(), skew: 0, q: Promise.resolve(), beatAt: 0, fp: {}, cheered: {}, cheerAt: 0};
// A live match is fought on the server's clock (now()), not each device's own, so both screens show the same second.
const now = () => Date.now() + CH.skew;
// The rest between rounds of a live match: LIVE_REST seconds in all, the first LIVE_PICK to choose the plan for the next
// round, both sides' choices read at LIVE_READ, and the bell goes by itself.
const LIVE_REST = LIVE.rest, LIVE_PICK = LIVE.pick, LIVE_READ = LIVE.read;
// READY: a match starts no sooner than this after the challenge is accepted, so both get the countdown. QUICK_WAIT: how long
// a "fight now" challenge waits for its answer. ONLINE: a player whose record was touched this recently is shown as online.
const READY = LIVE.ready * 1e3, QUICK_WAIT = LIVE.quickWait * 1e3, QUIT_UNTIL = LIVE.quitUntil * 1e3, ONLINE = 60e3, PRESENCE = 25e3, COUNT_FROM = 10e3;
const isOnline = b => !!(b && b.seen && now() - b.seen < ONLINE);
const agoTh = ms => { const m = Math.max(1, Math.round(ms / 60e3)), l = getLang(), h = Math.round(m / 60), d = Math.round(m / 1440); // spelled here, not in the catalog: it lands inside names and other text kept as it is
  return l === 'th' ? (m < 60 ? m + ' นาทีที่แล้ว' : m < 1440 ? h + ' ชม. ที่แล้ว' : d + ' วันที่แล้ว') : l === 'zh' ? (m < 60 ? m + ' 分钟前' : m < 1440 ? h + ' 小时前' : d + ' 天前') : m < 60 ? m + ' min ago' : m < 1440 ? h + ' h ago' : d + (d > 1 ? ' days ago' : ' day ago'); };
// Every PRESENCE ms while the game is on screen; and once with off when it is closed or hidden, so the others see
// "offline" at their next look instead of after the ONLINE window runs out (that window is for a lost connection).
// "Start over" asks twice. The first press is remembered here, not on the button: the menu may be redrawn between the two.
let resetAt = 0; const RESET_SURE = 'กดอีกครั้งเพื่อยืนยันการลบนักมวยคนนี้', resetArmed = () => Date.now() - resetAt < 10000;
function presence(off) { if (!CLOUD || CLOUD.dead || !S || (document.hidden && !off)) return; CH.seenAt = Date.now(); try { const ref = CLOUD.db.doc('board/' + CLOUD.uid); (CLOUD.site ? ref.set(boardDoc(off), {keepalive: !!off}) : ref.set(boardDoc(off))).catch(keyDead); } catch (e) { /* leaving anyway */ } }
// people watching a live match who are not in it (from the leaderboard records, ours included)
const viewers = m => board.filter(b => b.in === m.key && isOnline(b) && b.id !== m.from && b.id !== m.to).length + (sideOf(m) < 0 && F && F.live && F.clock && F.live.key === m.key ? 1 : 0);
const WHEN = [['n5', 'อีก 5 นาที'], ['n30', 'อีก 30 นาที'], ['n60', 'อีก 1 ชั่วโมง'], ['t18', '18:00 น.'], ['t20', '20:00 น.'], ['t21', '21:00 น.']];
function whenTime(k) {
  if (k === 'now') return now();
  if (k[0] === 'n') return now() + (+k.slice(1)) * 60e3;
  const d = new Date(); d.setHours(+k.slice(1), 0, 0, 0); if (d.getTime() < Date.now() + 60e3) d.setDate(d.getDate() + 1); return d.getTime() + CH.skew;
}
const hm = t => { const d = new Date(t), th = getLang() === 'th'; return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (th ? ' น.' : '') + (new Date(t).toDateString() !== new Date().toDateString() ? (th ? ' พรุ่งนี้' : getLang() === 'zh' ? ' 明天' : ' tomorrow') : ''); };
const countdown = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
// everything from the shared store is someone else's input: cleaned the same way on every viewer, so all run the same fight
function chSubscribe() {
  if (!CLOUD || CH.on) return; CH.on = true;
  const fail = () => { CH.err = 'ดึงข้อมูลท้าชกไม่ได้ในตอนนี้'; };
  CLOUD.db.collection('challenges').limit(300).onSnapshot(s => { const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); CH.cdocs = o; chChanged(); }, fail);
  CLOUD.db.collection('answers').limit(300).onSnapshot(s => { const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); CH.adocs = o; chChanged(); }, fail);
  setInterval(chTick, 1000);
}
function matches() {
  const out = [], t = now();
  for (const from in CH.cdocs) {
    const c = CH.cdocs[from] || {}, list = c.list && typeof c.list === 'object' ? c.list : {};
    for (const to in list) {
      const e = list[to]; if (!e || typeof e.time !== 'number' || !e.spec) continue;
      // An answer counts for the challenge it was given to (it carries that challenge's seed; an older one must at least be
      // newer than the challenge). Without this, a new challenge between the same two was "accepted" at once by the answer
      // to an old one, with the fighter as he was back then.
      const a0 = ((CH.adocs[to] || {}).list || {})[from] || null, a = a0 && (a0.seed != null ? a0.seed === e.seed : +a0.at >= +e.created) ? a0 : null;
      const start = a && a.accept ? Math.max(e.time, (+a.at || 0) + READY) : e.time;
      if (t > start + MATCH_KEEP || (e.quick && !a && t > (+e.until || 0))) continue;
      out.push({key: from + '>' + to + '>' + e.seed, from, to, e, a, start, fromName: API.cleanName(c.name) || 'นักมวย', toName: API.cleanName(e.toName) || 'นักมวย', venue: own(API.VENUES, e.venue) ? e.venue : 'stadium'});
    }
  }
  return out.sort((x, y) => x.start - y.start);
}
const mine = () => CLOUD ? matches().filter(m => m.from === CLOUD.uid || m.to === CLOUD.uid) : [];
// How often the shared lists (challenges, answers, the chat and who is online riding with them) are asked for again
// (src/netdb.js setPace). Every poll reads rows of the database and the free plan caps them a day: quick only while
// something of this player's is under way, slow when he is away from the keys or the tab is hidden.
let lastInput = Date.now();
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(k => window.addEventListener(k, () => { lastInput = Date.now(); }, {capture: true, passive: true}));
function pollPace() {
  if (document.hidden) return 120000;
  const t = now(), busy = (F && F.live) || mine().some(m => !(m.a && !m.a.accept) && t < m.start + MATCH_LEN && m.start - t < 15 * 60e3);
  if (busy) return 8000;
  return Date.now() - lastInput > 3 * 60e3 ? 45000 : 15000;
}
// Out of an agreed match before its bell (asked twice): the challenger takes the challenge back, the other side turns
// its answer to no. The match is then off for both: nobody fights, nothing is won or lost.
function quitMatch(key, el) {
  const m = mine().find(x => x.key === key); if (!m || !CLOUD || !m.a || !m.a.accept || now() >= m.start - QUIT_UNTIL) return;
  if (!(CH.quitAsk && CH.quitAsk.key === key && Date.now() < CH.quitAsk.until)) { CH.quitAsk = {key, until: Date.now() + 8000}; topBar(); if (idle()) render(); return; }
  CH.quitAsk = null; CH.quit = key; if (el) el.disabled = true;
  (m.from === CLOUD.uid ? cancelChallenge(m.to) : answerChallenge(m.from, false)).then(() => { countOff(); CH.notice = {text: 'ถอนตัวแล้ว · นัดชกกับ ' + (sideOf(m) ? m.fromName : m.toName) + ' ถูกยกเลิก', until: Date.now() + 15000}; topBar(); if (idle()) render(); }, () => { if (el) el.disabled = false; });
}
// a match that turns out to be off (the other side withdrew) while we are on our way into the ring, or in it
function callOff(text) { F = null; API.stop(); countOff(); CH.notice = {text, until: Date.now() + 20000}; CH.seenAt = 0; go('home'); }
// an agreed match of ours that is gone before its bell: the other side withdrew (unless we did)
function trackMine() {
  if (!CLOUD || !S) return; const t = now(), cur = {};
  for (const m of mine()) if (m.a && m.a.accept && t < m.start) cur[m.key] = {name: sideOf(m) ? m.fromName : m.toName, start: m.start};
  for (const k in (CH.known || {})) if (!cur[k] && t < CH.known[k].start && CH.quit !== k) CH.notice = {text: CH.known[k].name + ' ถอนตัว · นัดชกถูกยกเลิก', until: Date.now() + 20000};
  CH.known = cur;
}
function chChanged() {
  settleMatches(); trackMine(); cheersIn();
  const nw = S ? vsNews()[0] : null; // somebody has just fought my fighter: said once, at the top of the screen
  if (nw && nw.t > (S.vsNote || 0)) { S.vsNote = nw.t; if (!F) CH.notice = {text: nw.name + ' ' + VS_RES[nw.r] + 'ในศึกจัดอันดับ · ดูที่หน้าค่าย', until: Date.now() + 15000}; loadBoard().then(() => { if (!F && !DR && !SC && tab === 'home' && !view) render(); }); }
  const typing = document.activeElement && document.activeElement.matches && document.activeElement.matches('input,select');
  if (!F && !DR && !SC && !typing && view !== 'create' && (tab === 'fight' || tab === 'rank' || tab === 'home')) render();
}
// once a match is over, its result counts for the two players whether or not they watched it
function settleMatches() {
  if (!S || !CLOUD) return; let note = '';
  for (const m of mine()) {
    if (!m.a || !m.a.accept || now() < m.start + MATCH_LEN || S.chDone.includes(m.key)) continue;
    const res = simulate(matchCfg(m)).result; note += applyMatch(m, res) + ' ';
  }
  if (note) { view = {note: note.trim()}; topBar(); }
}
// What everyone runs the fight from: the two fighters as they were when the challenge was sent and accepted, and each
// side's plan round by round (the plan given then, and whatever it chose at each rest of the live match: rp[2], rp[3]).
function matchCfg(m) {
  const side = (x, name) => ({name, spec: x.spec, plans: [x.plan, x.rp && x.rp[2], x.rp && x.rp[3]]});
  return matchInput(m.e.seed, [side(m.e, m.fromName), side(m.a, m.toName)], m.venue, m.noDraw ? NO_DRAW : null);
}
const chPaidLeft = () => (S.chDay && S.chDay.d === adDay() ? Math.max(0, CH_PAID - S.chDay.n) : CH_PAID);
function applyMatch(m, res) {
  const me = m.from === CLOUD.uid ? 0 : 1, draw = res.w < 0, win = res.w === me, other = me ? m.fromName : m.toName, oid = me ? m.from : m.to, day = adDay();
  if (!S.chDay || S.chDay.d !== day) S.chDay = {d: day, n: 0, opp: []};
  const paid = S.chDay.n < CH_PAID && !S.chDay.opp.includes(oid), [money, fame] = paid ? CH_REWARD[win ? 'win' : draw ? 'draw' : 'lose'] : [0, 0]; // the record always counts; the purse has its limits
  if (paid) { S.chDay.n++; S.chDay.opp.push(oid); }
  S.chDone = S.chDone.concat(m.key).slice(-60); S.money += money; S.fame += fame;
  if (win) S.rec.w++; else if (draw) S.rec.d = (S.rec.d || 0) + 1; else S.rec.l++;
  S.log.unshift({w: win, d: draw, o: other, h: 'ท้าชก · ' + (draw ? 'เสมอ' : res.how === 'คะแนน' ? 'คะแนน' : res.how + ' ยก ' + res.round)}); S.log = S.log.slice(0, 12);
  if (win) { const ko = res.how !== 'คะแนน'; newsPost([Object.assign({k: ko ? 'ko' : 'win', o: other, hw: !ko ? 'pts' : res.how === 'ทีเคโอ' ? 'tko' : 'ko', ch: 1}, ko ? {rd: res.round | 0} : {})]); } // the winner's game tells it
  save(); return 'ผลท้าชกกับ ' + other + ': ' + (win ? 'ชนะ' : draw ? 'เสมอ' : 'แพ้') + (paid ? ' ได้ ฿ ' + baht(money) + ' ★ ' + fame : ' (ไม่มีรางวัล: วันนี้รับรางวัลท้าชกครบ ' + CH_PAID + ' แมตช์ หรือชกกับคนนี้ไปแล้ว)');
}
// Every change to this player's own challenge or answer document goes through one queue: each is read, changed and
// written back, and two at once would lose one of them (the heartbeat and the plan for the next round, say).
function myDoc(coll, change) {
  const run = async () => { if (CLOUD.dead) return; const ref = CLOUD.db.doc(coll + '/' + CLOUD.uid), snap = await ref.get(), next = change(snap.exists ? snap.data() : {}); if (next) { try { await ref.set(next); } catch (e) { keyDead(e); throw e; } (coll === 'challenges' ? CH.cdocs : CH.adocs)[CLOUD.uid] = next; } };
  return (CH.q = CH.q.then(run, run));
}
const sideOf = m => (!CLOUD ? -1 : m.from === CLOUD.uid ? 0 : m.to === CLOUD.uid ? 1 : -1);
// our next accepted match, from a quarter of an hour before it until it is over
const nextMine = () => mine().filter(x => x.a && x.a.accept && now() < x.start + MATCH_LEN && x.start - now() < 15 * 60e3 && !S.chDone.includes(x.key)).sort((a, b) => a.start - b.start)[0] || null;
// A fingerprint of the fight as this device works it out: both sides must get the same one
function fightPrint(m) {
  const cfg = matchCfg(m), key = m.key + JSON.stringify(cfg.plans); if (CH.fp.key === key) return CH.fp.v;
  let v = 'x'; try { const r = simulate(cfg).result; v = [SIM_VERSION, r.w, r.round, r.pts[0], r.pts[1], r.landed[0], r.landed[1]].join('.'); } catch (e) { /* x */ }
  CH.fp = {key, v}; return v;
}
// While a match of ours is near or under way each side keeps a heartbeat in its own entry: when it was last here (the
// other side's banner shows it), which build of the game it runs, and its fingerprint of the fight.
function beat(m) {
  const me = sideOf(m); if (me < 0) return; CH.beatAt = Date.now();
  const hb = {t: now(), b: BUILD, fp: fightPrint(m)}, k = me ? m.from : m.to;
  myDoc(me ? 'answers' : 'challenges', cur => { const list = Object.assign({}, cur.list || {}); if (!list[k]) return null; list[k] = Object.assign({}, list[k], {hb}); return Object.assign({}, cur, {list}); }).catch(() => {});
}
const theirBeat = m => { const me = sideOf(m), x = me === 0 ? m.a : me === 1 ? m.e : null; return x && x.hb && typeof x.hb.t === 'number' ? x.hb : null; };
// PORTAL: the game is a guest on a games portal (CrazyGames: tools/portal-pack.mjs sets MUAY_PORTAL in the page). A portal
// has its own full-screen button and its own rules (docs/CRAZYGAMES.md): no link to a playable copy elsewhere (the
// "invite to watch" link), no chat without its moderation settings, no word of another platform (the app's pack), and
// its updates go through the portal, not version.json.
const PORTAL = window.MUAY_PORTAL || '';
// PAID: the store edition, bought once (tools/portal-pack.mjs --paid): the camp owner pack is part of the game, no adverts,
// nothing to buy inside it (STATUS.md round 116)
const PAID = !!window.MUAY_PAID;
const API_BASE = window.MUAY_API || '/api', WEB = window.MUAY_WEB || location.origin; // set by the app's shell (docs/APP_BUILD_GUIDE.md): there the page is a local file
const siteLog = msg => { try { if (CLOUD && CLOUD.site && navigator.sendBeacon) navigator.sendBeacon(API_BASE + '/log', JSON.stringify({msg, ver: VER})); } catch (e) { /* only a note */ } };
// A newer build of the game is out (the page on the server changed, or the other side of a match runs a newer one):
// load it, but never in the middle of a fight or a drill, and not over and over.
function selfUpdate() {
  if (F || DR || SC || (document.activeElement && document.activeElement.matches && document.activeElement.matches('input,select'))) return;
  try { const last = +sessionStorage.getItem('muayReloadAt') || 0; if (Date.now() - last < 90000) return; sessionStorage.setItem('muayReloadAt', String(Date.now())); } catch (e) { return; }
  location.reload();
}
async function checkBuild() { // the website says which build it serves now (version.json, written by build.mjs)
  if (MON.mode() === 'native' || PORTAL) return; // the app is updated by its store, a portal's copy by the portal
  try { const r = await fetch('/version.json', {cache: 'no-store'}), j = r.ok ? await r.json() : null; if (j && j.build > BUILD) CH.stale = true; } catch (e) { /* offline */ }
  if (CH.stale) selfUpdate();
}
const idle = () => !F && !DR && !SC && view !== 'create';
const fillCountdowns = () => {
  const t = now();
  document.querySelectorAll('[data-cd]').forEach(el => { const left = +el.dataset.cd - t; el.textContent = left > 0 ? countdown(left) : 'เริ่มแล้ว'; });
  document.querySelectorAll('[data-restcd]').forEach(el => { el.textContent = String(Math.max(0, Math.ceil((+el.dataset.restcd - t) / 1000))); });
};
// the skip countdown of a new fighter's first bouts (skipWait): the number on the button, then the button itself
setInterval(() => { const el = document.querySelector('#gBody [data-skipcd]'); if (!el) return; const w = skipWait(); if (w) el.textContent = String(w); else if (F && F.phase === 'live') render(); }, 500);
// into the ring of a match whose bell has gone, without anybody pressing (not out of another fight or a drill)
function enterDue(m) { const t = now(); if (!m || t < m.start || t >= m.start + MATCH_LEN || CH.entered.has(m.key) || !idle()) return false; CH.entered.add(m.key); countOff(); watchMatch(m.key); return true; }
function chTick() {
  const t = now();
  for (const m of matches()) { const live = t >= m.start && t < m.start + MATCH_LEN && m.a && m.a.accept; if (live && !CH.live.has(m.key)) { CH.live.add(m.key); chChanged(); } }
  if (CH.stale) selfUpdate();
  if (!S || !CLOUD) return;
  if (Date.now() - (CH.seenAt || 0) > PRESENCE) presence();
  if (NW.queue.length) newsSend();
  chatUi();
  if (CLOUD.call && !F && !document.hidden && Date.now() - NW.at > NEWS_EVERY) newsLoad(); // the news: read while a menu is up
  newsDraw();
  // who is online, and who is watching: the leaderboard is read again while it matters
  if (CLOUD.call) { // the players' cup: read at the start and now and then, more often while its page is up; the page is redrawn when the cup moves on
    const ph = cupPhase(t), up = tab === 'fight' && idle();
    if (ph !== PC.phase) { const was = PC.phase; PC.phase = ph; if (was) { PC.at = 0; if (up) render(); } }
    if (!PC.at || Date.now() - PC.at > (up ? (ph === 'open' ? 60e3 : 30e3) : 600e3)) cupLoad();
  }
  const watching = F && F.clock, pageUp = tab === 'fight' && idle();
  if ((watching || pageUp || CH.barHtml) && Date.now() - (CH.boardAt || 0) > (pageUp || nextMine() ? 10000 : 30000) && !CH.boardBusy) {
    CH.boardBusy = true; CH.boardAt = Date.now();
    loadBoard().then(() => { CH.boardBusy = false; const typing = document.activeElement && document.activeElement.matches && document.activeElement.matches('input,select'); if (tab === 'fight' && idle() && !typing) render(); const v = document.querySelector('[data-viewers]'); if (v && F && F.live) v.textContent = String(viewers(F.live)); }, () => { CH.boardBusy = false; });
  }
  const m = nextMine();
  if (m) {
    if (Date.now() - CH.beatAt > 15000) beat(m);
    const o = theirBeat(m);
    if (o && o.b > BUILD) { CH.stale = true; selfUpdate(); }                  // he runs a newer build: get it before the bell
    if (o && o.b === BUILD && o.fp && t < m.start && o.fp !== fightPrint(m) && CH.warned !== m.key && t - o.t < 20000) { CH.warned = m.key; siteLog('live match differs between the two devices: ' + m.key + ' mine ' + fightPrint(m) + ' his ' + o.fp); }
    if (!(o && o.b > BUILD)) enterDue(m);
    if (m.start - t > 0 && m.start - t <= COUNT_FROM + 500 && idle()) countOn(m);
  }
  // a match somebody's link brought us to: taken to it when its bell goes
  if (CH.follow) { const x = matches().find(k => k.key === CH.follow && k.a && k.a.accept); if (x && sideOf(x) < 0 && !enterDue(x) && t >= x.start + MATCH_LEN && !CH.entered.has(x.key) && idle()) { CH.entered.add(x.key); watchMatch(x.key); } }
  // a challenge to fight now has just come in: the bell, once
  const ask = mine().find(x => x.to === CLOUD.uid && !x.a && x.e.quick && t < x.e.until);
  if (ask && CH.rang !== ask.key) { CH.rang = ask.key; try { API.sound.test(); } catch (e) { /* no sound */ } }
  const html = bannersHtml(); if (html !== CH.barHtml) topBar();
  fillCountdowns();
}
// The last seconds before our own match: the count in figures that fill the screen
function countOn(m) {
  if (CH.cnt) return;
  const el = document.createElement('div'); el.id = 'gCount'; el.setAttribute('role', 'timer');
  el.innerHTML = '<div class="cn-h">เตรียมขึ้นเวที</div><div class="cn-vs"><b class="r">' + esc(m.fromName) + '</b><i>VS</i><b class="b">' + esc(m.toName) + '</b></div><div class="cn-n" id="gCountN"></div><div class="cn-s">' + API.VENUES[m.venue] + ' · เข้าเวทีให้เองเมื่อครบเวลา</div><button class="btn cn-q" id="gCountQ">ถอนตัว</button>';
  document.body.appendChild(el); el.querySelector('#gCountQ').addEventListener('click', e => quitMatch(m.key, e.currentTarget));
  const step = () => {
    const left = m.start - now(), n = $('gCountN'); if (!CH.cnt || !n) return;
    if (!idle() || left > COUNT_FROM + 1500 || !matches().some(x => x.key === m.key && x.a && x.a.accept)) { countOff(); return; } // called off, or busy now
    if (left <= 0) { if (!enterDue(m)) countOff(); return; }
    const q = $('gCountQ'), ask = CH.quitAsk && CH.quitAsk.key === m.key && Date.now() < CH.quitAsk.until;
    if (q) { q.hidden = left <= QUIT_UNTIL; const lab = ask ? 'แตะอีกครั้งเพื่อยืนยันถอนตัว (ยกเลิกนัดนี้)' : 'ถอนตัว'; if (q.textContent !== lab) q.textContent = lab; }
    const v = String(Math.ceil(left / 1000)); if (n.textContent !== v) { n.textContent = v; n.classList.remove('tick'); void n.offsetWidth; n.classList.add('tick'); }
  };
  CH.cnt = {el, timer: setInterval(step, 100)}; step();
}
function countOff() { if (!CH.cnt) return; clearInterval(CH.cnt.timer); CH.cnt.el.remove(); CH.cnt = null; }
// The banners across the top of every screen: our own match that is near (who is here, the time left in big figures, the
// way in once the bell has gone), a challenge waiting for our answer, our own "fight now" challenge waiting for his, and a
// match of others to watch. No time-dependent text in here (the countdowns are filled in by the tick), so the same state
// gives the same markup and the page is only touched when something changed.
// ---------- the world chat, and who is online ----------
// Short lines from any player to everyone, in a panel over the lower half of the screen (menus and fights alike: a fight
// plays itself, so there is time to talk). The lines and the number of people online come with the challenges list the
// game polls anyway (netdb's rider); a line sent is one request. The server cleans every line and names its sender.
const CT = {items: [], ids: new Set(), polled: 0, seen: -1, open: false, mute: {}, hid: {}, more: 0, note: '', noteAt: 0, on: null, sending: false, sig: ''};
try { const v = localStorage.getItem('muayChatSeen'); if (v != null) CT.seen = +v || 0; CT.mute = JSON.parse(localStorage.getItem('muayChatMute') || '{}') || {}; } catch (e) { /* this visit only */ }
const chatLive = () => !!(S && CLOUD && CLOUD.call && CLOUD.ride && !CLOUD.dead && view !== 'create' && !DR && !SC), chatOn = () => chatLive() && !PORTAL;
const chatKeep = () => { try { localStorage.setItem('muayChatSeen', String(CT.seen)); localStorage.setItem('muayChatMute', JSON.stringify(CT.mute)); } catch (e) { /* this visit only */ } };
function chatAdd(list) {
  let got = false;
  for (const x of list) {
    if (!x || !Number.isInteger(x.id) || CT.ids.has(x.id) || typeof x.msg !== 'string') continue;
    CT.ids.add(x.id); CT.items.push({id: x.id, t: +x.t || 0, pid: String(x.pid || ''), name: API.cleanName(x.name) || 'นักมวย', tag: titleOf(x.tag) ? x.tag : '', msg: x.msg.slice(0, 200)}); got = true;
  }
  if (got) { CT.items.sort((a, b) => a.id - b.id); if (CT.items.length > 120) { CT.items.splice(0, CT.items.length - 120); CT.ids = new Set(CT.items.map(x => x.id)); } }
  return got;
}
// what came with the poll: who is online, and the lines after the last one a poll brought (a line of my own, added when
// it was sent, does not move that mark: somebody else's earlier line may still be on its way)
function chatGot(j) {
  if (j && j.on && typeof j.on.n === 'number') CT.on = {n: j.on.n, list: (Array.isArray(j.on.list) ? j.on.list : []).slice(0, 30).map(x => ({id: String(x && x.id || ''), name: API.cleanName(x && x.name) || 'นักมวย'}))};
  const list = j && j.chat && Array.isArray(j.chat.items) ? j.chat.items : [], got = chatAdd(list);
  list.forEach(x => { if (x && Number.isInteger(x.id) && x.id > CT.polled) CT.polled = x.id; });
  if (CT.seen < 0) { CT.seen = CT.polled; chatKeep(); } // a first visit: what was said before he came is not "unread"
  chatUi(got);
}
const chatShown = () => CT.items.filter(x => !CT.mute[x.pid] && !CT.hid[x.id]);
const chatUnread = () => (CLOUD ? chatShown().filter(x => x.id > CT.seen && x.pid !== CLOUD.uid).length : 0);
const chatTime = t => { const d = new Date(t - CH.skew), p = n => String(n).padStart(2, '0'), hm = p(d.getHours()) + ':' + p(d.getMinutes()); return d.toDateString() === new Date().toDateString() ? hm : d.getDate() + '/' + (d.getMonth() + 1) + ' ' + hm; };
const chatSay = text => { CT.note = text; CT.noteAt = Date.now(); };
function chatListHtml() {
  const list = chatShown();
  if (!list.length) return '<p class="chat-empty">ยังไม่มีใครพูดอะไร เริ่มทักทายคนแรกได้เลย</p>';
  return list.map(x => { const me = x.pid === CLOUD.uid;
    return '<div class="cm' + (me ? ' me' : '') + '"><button type="button" class="cm-b" data-act="chatmore" data-v="' + x.id + '"' + (me ? ' disabled' : '') + '><b>' + tagHtml(x.tag) + esc(x.name) + '</b><span>' + esc(x.msg) + '</span><small>' + chatTime(x.t) + '</small></button>' +
      (CT.more === x.id && !me ? '<span class="cm-acts"><button type="button" class="btn sm" data-act="chatmute" data-v="' + esc(x.pid) + '">ซ่อนข้อความจากคนนี้</button><button type="button" class="btn sm" data-act="chatreport" data-v="' + x.id + '">รายงานข้อความนี้</button></span>' : '') + '</div>'; }).join('');
}
// the panel stands on the part of the screen that can be seen (above a phone's keyboard, when that is up)
function chatFit() {
  const el = $('gChat'); if (!el || el.hidden) return;
  const vv = window.visualViewport, h = vv ? vv.height : window.innerHeight, top = vv ? vv.offsetTop : 0, ph = Math.round(Math.max(200, Math.min(h * .55, 460)));
  el.style.top = Math.round(top + h - ph) + 'px'; el.style.height = ph + 'px';
}
// everything of the chat on the screen: the number online at the top, the button with its count, and the open panel
function chatUi(fresh) {
  const pill = $('gOnline'), fab = $('gChatBtn'), el = $('gChat'); if (!pill || !fab || !el) return;
  const on = chatOn(); if (!on && CT.open) CT.open = false;
  const n = CT.on ? Math.max(1, CT.on.n) : 0, unread = on && !CT.open ? chatUnread() : 0;
  pill.hidden = !(chatLive() && CT.on); if (!pill.hidden) { const t = 'ออนไลน์ ' + n; if ($('gOnlineN').textContent !== t) $('gOnlineN').textContent = t; }
  fab.hidden = !on || CT.open; const bd = $('gChatBadge'); bd.hidden = !unread; if (unread) bd.textContent = unread > 99 ? '99+' : String(unread);
  if (el.hidden === CT.open) { el.hidden = !CT.open; if (CT.open) { chatFit(); fresh = true; CT.sig = ''; } }
  if (!CT.open) return;
  if (CT.items.length) { const last = CT.items[CT.items.length - 1].id; if (last > CT.seen) { CT.seen = last; chatKeep(); } }
  const names = CT.on ? CT.on.list.map(x => x.name) : [], muted = Object.keys(CT.mute).length;
  $('gChatOn').textContent = CT.on ? 'ออนไลน์ ' + n + ' คน' + (names.length ? ': ' + names.join(', ') + (n > names.length ? ' …' : '') : '') : '';
  const note = CT.note && Date.now() - CT.noteAt < 6000 ? CT.note : '';
  $('gChatNote').innerHTML = note ? esc(note) : 'คุยกันสุภาพ ไม่ใส่ข้อมูลส่วนตัว · แตะข้อความของคนอื่นเพื่อซ่อนหรือรายงาน' + (muted ? ' · <button type="button" class="link" data-act="chatunmute">เลิกซ่อน ' + muted + ' คน</button>' : '');
  const sig = CT.items.length + ':' + (CT.items.length ? CT.items[CT.items.length - 1].id : 0) + ':' + CT.more + ':' + muted + ':' + Object.keys(CT.hid).length;
  if (sig === CT.sig) return; CT.sig = sig;
  const box = $('gChatList'), atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  box.innerHTML = chatListHtml(); if (fresh || atEnd) box.scrollTop = box.scrollHeight;
}
async function chatSend() {
  const inp = $('gChatText'), text = inp.value.replace(/\s+/g, ' ').trim(); if (!text || CT.sending || !chatOn()) return;
  CT.sending = true; const j = await CLOUD.call('/chat', 'POST', {text}); CT.sending = false;
  if (j && j.status === 200 && j.item) { inp.value = ''; chatAdd([j.item]); CT.note = ''; CT.sig = ''; chatUi(true); return; }
  chatSay(!j ? 'ส่งไม่ได้ เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองอีกครั้ง' : j.status === 429 ? 'ส่งถี่เกินไป รอสักครู่แล้วส่งใหม่' : j.status === 409 ? 'ยังส่งไม่ได้ รอเกมบันทึกนักมวยขึ้นเซิร์ฟเวอร์สักครู่' : j.error === 'banned' ? 'บัญชีนี้ถูกระงับการใช้แชท' : j.status === 400 ? 'ข้อความว่าง' : 'ส่งไม่ได้ในตอนนี้'); chatUi();
}
function chatAct(act, v) {
  if (act === 'chat') { CT.open = !CT.open && chatOn(); CT.more = 0; chatUi(true); if (CT.open && !('ontouchstart' in window)) $('gChatText').focus({preventScroll: true}); return true; }
  if (act === 'chatmore') { CT.more = CT.more === +v ? 0 : +v; chatUi(); return true; }
  if (act === 'chatmute') { CT.mute[v] = 1; const k = Object.keys(CT.mute); if (k.length > 100) delete CT.mute[k[0]]; CT.more = 0; chatKeep(); chatSay('ซ่อนข้อความจากคนนี้แล้ว (เฉพาะในเครื่องนี้)'); chatUi(); return true; }
  if (act === 'chatunmute') { CT.mute = {}; chatKeep(); chatUi(); return true; }
  if (act === 'chatreport') { CT.hid[+v] = 1; CT.more = 0; chatSay('รายงานแล้ว ขอบคุณ ข้อความนี้ถูกซ่อนในเครื่องคุณ'); chatUi(); CLOUD.call('/chat/report', 'POST', {id: +v}); return true; }
  return false;
}
// the chat's own pieces of the page: the number online beside the logo, the round button, the panel
function chatBuild() {
  const app = document.querySelector('.app'), head = app.querySelector('header'); if (!head || $('gChat')) return;
  head.insertAdjacentHTML('beforeend', '<button type="button" id="gOnline" class="onpill" data-act="chat" hidden aria-label="จำนวนผู้เล่นออนไลน์ แตะเพื่อเปิดแชทโลก"><i></i><span id="gOnlineN"></span></button>');
  app.insertAdjacentHTML('beforeend', '<button type="button" id="gChatBtn" class="chatfab" data-act="chat" hidden aria-label="แชทโลก"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9.5L5 21v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><b id="gChatBadge" hidden></b></button>' +
    '<section id="gChat" class="chat" hidden aria-label="แชทโลก"><div class="chat-h"><b>แชทโลก</b><span id="gChatOn"></span><button type="button" class="btn sm" data-act="chat">ปิด</button></div>' +
    '<div class="chat-list" id="gChatList" aria-live="polite"></div><div class="chat-note" id="gChatNote"></div>' +
    '<form class="chat-in" id="gChatForm"><input class="inp" id="gChatText" maxlength="120" placeholder="พิมพ์คุยกับทุกคน" autocomplete="off" enterkeyhint="send" aria-label="ข้อความ"><button class="btn go" type="submit">ส่ง</button></form></section>');
  [$('gOnline'), $('gChatBtn'), $('gChat')].forEach(el => el.addEventListener('click', onClick));
  $('gChatForm').addEventListener('submit', e => { e.preventDefault(); useCount('a', 'chatsend'); chatSend(); });
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', chatFit); window.visualViewport.addEventListener('scroll', chatFit); }
  window.addEventListener('resize', chatFit);
}
// ---------- the news ticker ----------
// One line across the top of the menu screens, running right to left: what players' fighters have just done (the
// server's list, read once a minute while a menu is up; each game posts its own notable results), the matches and the
// cup to come, who leads. A tap opens the same lines as a list.
const NW = {items: [], own: [], queue: [], hold: 0, sending: false, at: 0, busy: false, html: '', next: null, shown: false};
const NEWS_EVERY = 90e3, NEWS_OWN = 180e3, NEWS_MAX = 14, NEWS_SPEED = 62 /* px a second */, NEWS_AGE = 24 * 3600e3, NEWS_STILL = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const NEWS_KINDS = {ko: 1, win: 1, draw: 1, belt: 1, def: 1, rev: 1, cup: 1, pcup: 1, up: 1, new: 1, tag: 1}, NEWS_HOW = {ko: 'ชนะน็อก', tko: 'ชนะทีเคโอ', pts: 'ชนะคะแนนเหนือ', draw: 'เสมอกับ'}; // a verb with the opponent after it ("ชนะคะแนน" alone ends a fight call: i18n keys differ)
// my fighter's own news: on this screen at once, and sent to the list everyone reads
function newsPost(list) {
  if (!S || !list || !list.length) return;
  const t = now(), items = list.slice(0, 2).map(x => Object.assign({name: S.name}, x));
  NW.own = NW.own.concat(items.map(x => Object.assign({t, pid: CLOUD ? CLOUD.uid : 'me', own: true}, x))).slice(-6);
  NW.queue = NW.queue.concat(items.map(x => ({t: Date.now(), x}))).slice(-6); newsSend(); newsDraw();
}
// The lines wait here until the server has them: the connection may not be up yet (a fighter just made), and the server
// takes one post per fight (two lines at most), a few seconds apart.
async function newsSend() {
  NW.queue = NW.queue.filter(q => Date.now() - q.t < NEWS_OWN);
  if (!NW.queue.length || NW.sending || !CLOUD || !CLOUD.call || CLOUD.dead || Date.now() < NW.hold) return;
  const batch = NW.queue.slice(0, 2); NW.sending = true;
  const j = await CLOUD.call('/news', 'POST', {items: batch.map(q => q.x)}); NW.sending = false;
  if (j && (j.status === 200 || j.status === 400)) NW.queue = NW.queue.filter(q => !batch.includes(q)); // said, or not worth saying
  NW.hold = Date.now() + (j && j.status === 200 ? 8500 : j && j.status === 429 ? 9000 : 30000);
}
// what a fight of mine is worth telling everyone (nothing for a loss, or for a win on points in a small local fight)
function fightNews(o, res, r, win, draw, ko) {
  const out = [], base = {o: o.name, hw: draw ? 'draw' : res.how === 'คะแนน' ? 'pts' : res.how === 'ทีเคโอ' ? 'tko' : 'ko'}; if (ko) base.rd = res.round | 0;
  if (o.kind === 'title' && win) out.push(Object.assign({k: 'belt', n: o.belt}, base));
  else if (o.kind === 'defense' && (win || draw)) out.push(Object.assign({k: 'def', n: o.belt}, base));
  else if (o.kind === 'tour' && win && F && F.tourWon != null) out.push({k: 'cup', n: F.tourWon});
  else if (o.kind === 'rival' && win) out.push(Object.assign({k: 'rev'}, base));
  else if (win && (ko || o.kind !== 'local')) out.push(Object.assign({k: ko ? 'ko' : 'win'}, base));
  else if (draw) out.push(Object.assign({k: 'draw'}, base));
  if (r.promo) out.push({k: 'up', n: league(S.rp)});
  return out;
}
async function newsLoad() {
  if (!CLOUD || !CLOUD.call || NW.busy) return; NW.busy = true; NW.at = Date.now();
  const j = await CLOUD.call('/news'); NW.busy = false;
  if (!j || j.status !== 200 || !Array.isArray(j.items)) return;
  NW.items = j.items.filter(x => x && own(NEWS_KINDS, x.k) && typeof x.t === 'number' && typeof x.name === 'string').slice(0, 40);
  // my own lines the list now has are shown from the list
  NW.own = NW.own.filter(x => !NW.items.some(y => y.pid === x.pid && y.k === x.k && (y.o || '') === (x.o || '') && Math.abs(y.t - x.t) < NEWS_OWN));
  newsDraw();
}
// one line about a fighter, as safe HTML: set words around cleaned names
function newsLine(x) {
  const nm = v => '<b>' + esc(API.cleanName(v) || 'นักมวย') + '</b>', a = nm(x.name), o = x.o ? ' ' + nm(x.o) : '', how = own(NEWS_HOW, x.hw) ? x.hw : 'pts';
  const rd = (how === 'ko' || how === 'tko') && x.rd >= 1 && x.rd <= 5 ? (x.rd === 1 ? ' ในยกแรก' : ' ในยก ' + x.rd) : '', beat = NEWS_HOW[how] + o + rd, belt = BELTS[x.n] || 'เข็มขัด';
  switch (x.k) {
    case 'ko': case 'win': return ['ผลชก', a + ' ' + beat + (x.ch ? ' ในแมตช์ท้าชก' : '')];
    case 'draw': return ['ผลชก', a + ' เสมอกับ' + o + ' สูสีจนครบยก'];
    case 'rev': return ['ล้างตา', a + ' ล้างตาสำเร็จ ' + beat];
    case 'belt': return ['เข็มขัด', a + ' คว้า' + belt + ' ' + beat];
    case 'def': return ['เข็มขัด', a + ' ป้องกัน' + belt + 'สำเร็จ ' + beat];
    case 'cup': return ['แชมป์', a + ' คว้าแชมป์' + ((TOURS[x.n] || {}).th || 'ทัวร์นาเมนต์')];
    case 'pcup': return ['แชมป์', a + ' คว้าถ้วยศึกชิงถ้วยผู้เล่น' + (x.n ? ' ครั้งที่ ' + x.n : '')];
    case 'tag': return ['ฉายา', a + ' ได้รับฉายา "' + ((TITLES[x.n] || {}).th || 'ใหม่') + '"'];
    case 'up': return ['ขึ้นชั้น', a + ' ขึ้นชั้นสู่' + ((LEAGUES[x.n] || LEAGUES[1])[1])];
    default: return ['หน้าใหม่', 'นักมวยหน้าใหม่ ' + a + ' เปิดตัวที่เวทีงานวัด'];
  }
}
// every line for the strip, the most pressing first: {tag, html, t (when it happened, if it did), go (where a button leads), live}
function newsAll() {
  const out = [], t = now();
  if (CLOUD) {
    const all = matches().filter(m => m.a && m.a.accept && !m.exh), met = m => all.some(x => x !== m && x.start < m.start && ((x.from === m.from && x.to === m.to) || (x.from === m.to && x.to === m.from)));
    const pair = m => '<b>' + esc(m.fromName) + '</b> กับ <b>' + esc(m.toName) + '</b>';
    all.filter(m => t >= m.start && t < m.start + MATCH_LEN).slice(0, 2).forEach(m => out.push({tag: 'สด', live: true, go: 'watch', html: pair(m) + ' กำลังชกกันอยู่ · กดปุ่ม ดูมวย เพื่อดูสด'}));
    all.filter(m => t < m.start).slice(0, 3).forEach(m => out.push({tag: 'นัดชก', go: 'watch', html: 'เชิญชม' + (met(m) ? 'นัดล้างตา' : 'แมตช์ท้าชก') + 'ระหว่าง ' + pair(m) + ' เวลา ' + hm(m.start - CH.skew) + ' · ดูได้ที่ปุ่ม ดูมวย'}));
    const d = PC.data, c = d && d.next;
    if (c) {
      const ph = cupPhase(t), n = c.entries.length;
      if (ph === 'open') out.push({tag: 'ชิงถ้วย', go: 'fight', html: 'ศึกชิงถ้วยผู้เล่น ระฆังแรก ' + whenTh(c.start) + ' · ลงชื่อได้ที่เมนู หาคู่ชก' + (n ? ' · ลงชื่อแล้ว ' + n + ' คน' : ' · ยังไม่มีใครลงชื่อ เป็นคนแรกได้เลย')});
      else if (ph === 'closed') out.push({tag: 'ชิงถ้วย', go: 'fight', html: 'ศึกชิงถ้วยผู้เล่นปิดรับสมัครแล้ว · ระฆังแรก ' + hm(c.start - CH.skew) + ' · ดูสายการแข่งขันที่เมนู หาคู่ชก'});
      else if (/^on/.test(ph) && !/x$/.test(ph)) out.push({tag: 'ชิงถ้วย', live: true, go: 'fight', html: 'ศึกชิงถ้วยผู้เล่นกำลังแข่ง · ดูสายการแข่งขันและดูสดได้ที่เมนู หาคู่ชก'});
    }
    const seen = {}; // the server's list and my own lines, newest first, one of each
    NW.own.filter(x => t - x.t < NEWS_OWN).concat(NW.items).filter(x => t - x.t < NEWS_AGE).sort((x, y) => y.t - x.t).forEach(x => {
      const key = x.pid + x.k + (x.o || '') + Math.round(x.t / NEWS_OWN); if (seen[key] || out.length >= NEWS_MAX) return; seen[key] = 1;
      const [tag, html] = newsLine(x); out.push({tag, html, t: x.t});
    });
    all.filter(m => t >= m.start + MATCH_LEN && t < m.start + MATCH_LEN + 6 * 3600e3).slice(-2).forEach(m => out.push({tag: 'ดูย้อนหลัง', go: 'watch', html: pair(m) + ' ชกจบแล้ว · ดูย้อนหลังได้ที่ปุ่ม ดูมวย'}));
    const real = board.filter(b => b.real), top = real.concat(S ? [{name: S.name, rp: S.rp}] : []).sort((x, y) => y.rp - x.rp)[0], on = CT.on ? CT.on.n : real.filter(isOnline).length + 1;
    if (real.length && top) out.push({tag: 'อันดับ', go: 'rank', html: 'ผู้เล่นคะแนนสูงสุดตอนนี้ <b>' + esc(top.name) + '</b> · RP ' + top.rp});
    if (on >= 2) out.push({tag: 'ออนไลน์', html: 'ตอนนี้มีผู้เล่นออนไลน์ ' + on + ' คน · ท้าชกกันได้ที่เมนู หาคู่ชก'});
  } else NW.own.filter(x => t - x.t < NEWS_OWN).forEach(x => { const [tag, html] = newsLine(x); out.push({tag, html, t: x.t}); });
  return out;
}
const newsItemHtml = x => '<span class="nw"><i' + (x.live ? ' class="live"' : '') + '>' + x.tag + '</i>' + x.html + '</span>';
function newsSet(html) { // the lines, as many times over as fill the strip, and then the same again: the run has no seam and no empty stretch
  const run = $('gNewsRun'); NW.html = html; NW.next = null; run.innerHTML = html;
  if (NEWS_STILL) return;
  const w = run.scrollWidth || 1, k = Math.max(1, Math.ceil(run.parentNode.clientWidth / w)), unit = html.repeat(k);
  run.innerHTML = unit + unit; run.style.animation = 'none'; void run.offsetWidth; run.style.animation = ''; run.style.setProperty('--news-s', Math.max(8, k * w / NEWS_SPEED).toFixed(1) + 's');
}
function newsDraw() {
  const el = $('gNews'); if (!el) return;
  const list = S && !F && !DR && !SC && view !== 'create' && !(CLOUD && CLOUD.dead) ? newsAll() : [], show = list.length > 0;
  if (show !== NW.shown) { NW.shown = show; el.hidden = !show; el.classList.toggle('still', NEWS_STILL); document.querySelector('.app').classList.toggle('has-news', show); NW.html = ''; }
  if (!show) return;
  // moving: every line in one run. Still (the viewer asked for less motion): one line at a time, changed every few seconds
  const html = NEWS_STILL ? newsItemHtml(list[Math.floor(Date.now() / 6000) % list.length]) : list.map(newsItemHtml).join('');
  if (html === NW.html) { NW.next = null; return; }
  if (NW.html && !NEWS_STILL) NW.next = html; else newsSet(html); // the run on screen finishes first (see the listener in bootGame)
}
// the same lines as a list, for reading at rest
function newsHtml() {
  const list = newsAll(), goTh = {watch: 'ดูมวย', fight: 'หาคู่ชก', rank: 'อันดับ'};
  return '<section class="gcard"><h2>ข่าวจากทุกเวที <small>เหตุการณ์ล่าสุดของผู้เล่นทุกคน</small></h2>' +
    (list.length ? list.map(x => '<div class="newsrow"><div><i class="nwtag' + (x.live ? ' live' : '') + '">' + x.tag + '</i>' + x.html + (x.t ? ' <small>' + agoTh(now() - x.t) + '</small>' : '') + '</div>' +
      (x.go ? '<button class="btn sm" data-act="' + (x.go === 'watch' ? 'watch' : 'tab') + '"' + (x.go === 'watch' ? '' : ' data-v="' + x.go + '"') + '>' + goTh[x.go] + '</button>' : '') + '</div>').join('') : '<p class="hint">ยังไม่มีข่าว ขึ้นชกแล้วชนะน็อกสักไฟต์ ชื่อของคุณจะขึ้นที่นี่</p>') +
    '<div class="rowbtn"><button class="btn" data-act="setback">กลับ</button></div></section>';
}
function bannersHtml() {
  if (!S || !CLOUD || (F && F.clock)) return '';
  const t = now(), out = [], busy = !!(F || DR || SC), all = mine(), vs = (x, on) => '<div class="mb-vs">' + ['from', 'to'].map((k, i) => '<span class="p' + (on && on[i] ? ' on' : '') + (on ? '' : ' plain') + '">' + esc(x[k + 'Name']) + '</span>').join('<i>VS</i>') + '</div>';
  const m = nextMine();
  if (m && !(F && F.live && F.live.key === m.key)) {
    const me = sideOf(m), o = theirBeat(m), ob = board.find(b => b.id === (me ? m.from : m.to)), on = ob ? isOnline(ob) : !!(o && t - o.t < 40e3), live = t >= m.start, soon = !live && m.start - t <= COUNT_FROM, oppName = me ? m.fromName : m.toName, ask = CH.quitAsk && CH.quitAsk.key === m.key && Date.now() < CH.quitAsk.until;
    out.push('<div class="matchbar' + (live ? ' live' : soon ? ' soon' : '') + '" role="status">' +
      '<div class="mb-h">' + (live ? 'ระฆังดังแล้ว! ไฟต์ของเรากำลังชก' : on ? 'จับคู่แล้ว · ทั้งสองฝ่ายออนไลน์ · เตรียมตัวขึ้นชก' : 'จับคู่แล้ว · รอ ' + esc(oppName) + ' เข้าเกม') + '</div>' + vs(m, [me === 0 || on, me === 1 || on]) +
      (!live ? '<div class="mb-cd" data-cd="' + m.start + '"></div>' : busy ? '<div class="mb-w">' + (F ? 'จบไฟต์นี้แล้วกลับค่าย' : 'จบการซ้อมนี้') + ' ระบบพาขึ้นเวทีให้เอง</div>' : '<button class="btn go mb-go" data-act="chwatch" data-v="' + m.key + '">▶ ขึ้นเวทีเลย</button>') +
      '<div class="mb-s">' + API.VENUES[m.venue] + ' · ขึ้นเวที ' + hm(m.start - CH.skew) + (live ? '' : ' · ถึงเวลาแล้วเข้าเวทีให้เอง') + '</div>' +
      (live || m.start - t <= QUIT_UNTIL ? '' : ask ? '<div class="mb-w">ถอนตัวแล้วนัดนี้ถูกยกเลิกทั้งสองฝั่ง ไม่มีการชก</div><div class="mb-row"><button class="btn sm danger" data-act="chquit" data-v="' + m.key + '">ยืนยันถอนตัว</button><button class="btn sm" data-act="chquitno">ไม่ถอน ชกต่อ</button></div>'
        : '<div class="mb-row"><button class="btn sm" data-act="chquit" data-v="' + m.key + '">ถอนตัว</button>' + (CLOUD.site && !PORTAL && !soon ? '<button class="btn sm" data-act="chshare" data-v="' + m.key + '">' + (CH.shared === m.key ? 'คัดลอกลิงก์แล้ว ✓' : 'ชวนเพื่อนมาดู') + '</button>' : '') + '</div>') +
      (o && o.b < BUILD ? '<div class="mb-w">เครื่องของ ' + esc(oppName) + ' ยังเป็นเกมรุ่นเก่า กำลังรอให้โหลดรุ่นใหม่</div>' : !on && !live ? '<div class="mb-w">ไม่เข้ามาก็ชกตามแผนที่ตั้งไว้ · ถ้าอีกฝั่งเปิดเกมอยู่แล้วยังไม่ขึ้นว่าออนไลน์ ให้รีเฟรชหนึ่งครั้ง</div>' : '') + '</div>');
  }
  all.filter(x => x.to === CLOUD.uid && !x.a && t < (x.e.quick ? x.e.until : x.e.time)).slice(0, 2).forEach(x => out.push('<div class="matchbar ask" role="alert">' +
    '<div class="mb-h">' + esc(x.fromName) + ' ท้าชกคุณ' + (x.e.quick ? ' · ชกเดี๋ยวนี้' : ' · นัด ' + hm(x.e.time - CH.skew)) + '</div>' +
    '<div class="mb-s">' + API.VENUES[x.venue] + (x.e.quick ? ' · รับแล้วขึ้นเวทีใน ' + READY / 1000 + ' วินาที · ตอบได้อีก <b class="cd" data-cd="' + x.e.until + '"></b>' : '') + '</div>' +
    '<div class="mb-row"><button class="btn go mb-go" data-act="chyes" data-v="' + x.from + '">รับคำท้า</button><button class="btn" data-act="chno" data-v="' + x.from + '">ปฏิเสธ</button></div></div>'));
  all.filter(x => x.from === CLOUD.uid && !x.a && x.e.quick && t < x.e.until).slice(0, 1).forEach(x => out.push('<div class="matchbar slim" role="status"><div class="mb-h">ส่งคำท้าถึง ' + esc(x.toName) + ' แล้ว · รอคำตอบอีก <b class="cd" data-cd="' + x.e.until + '"></b></div><div class="mb-row"><button class="btn sm" data-act="chcancel" data-v="' + x.to + '">ยกเลิกคำท้า</button></div></div>'));
  // a match of others: under way, about to start, or the one a link brought us to
  const others = matches().filter(x => x.a && x.a.accept && sideOf(x) < 0 && t < x.start + MATCH_LEN && (t >= x.start - 120e3 || x.key === CH.follow));
  if (others.length) {
    const x = others.find(k => k.key === CH.follow) || others[0], live = t >= x.start, n = viewers(x);
    out.push('<div class="matchbar slim watch' + (live ? ' live' : '') + '" role="status"><div class="mb-h">' + (live ? '<span class="livetag">สด</span> กำลังชก' : 'กำลังจะชก · อีก <b class="cd" data-cd="' + x.start + '"></b>') + (others.length > 1 ? ' · อีก ' + (others.length - 1) + ' คู่' : '') + '</div>' + vs(x) +
      '<div class="mb-row">' + (live ? busy ? '<span class="mb-s">จบที่ทำอยู่แล้วกดดูได้</span>' : '<button class="btn go mb-go" data-act="chwatch" data-v="' + x.key + '">▶ ดูสด</button>' : '<span class="mb-s">' + API.VENUES[x.venue] + (x.key === CH.follow ? ' · ถึงเวลาแล้วพาเข้าไปดูเอง' : ' · ถึงเวลาแล้วกดดูสดได้') + '</span>') + (n ? '<span class="mb-s">ผู้ชม ' + n + '</span>' : '') + '</div></div>');
  }
  // the players' cup has a round on: said at the top of every screen, with the way to it
  if (PC.data && !busy && /^on/.test(PC.phase)) { const c = PC.data.next, cup = cupOf(c); if (cup.held && cupTimes(cup, c.start, PC.data.gap).some(x => t >= x.start && t < x.end)) out.push('<div class="matchbar watch live" role="status"><div class="mb-h"><span class="livetag">สด</span> ศึกชิงถ้วยผู้เล่นกำลังชก</div><div class="mb-row"><button class="btn go mb-go" data-act="tab" data-v="fight">ไปดูสายการแข่งขัน</button></div></div>'); }
  if (CH.notice && Date.now() < CH.notice.until) out.push('<div class="matchbar slim note" role="status"><div class="mb-h">' + esc(CH.notice.text) + '</div></div>');
  return out.join('');
}
// ---------- the players' cup (cup.js; the server's part is /api/cup) ----------
// Once a week the players' fighters meet in a knockout cup. A player puts his fighter down before the list closes; at
// the hour every screen has the same bracket and the same bouts, shown live round by round, and anyone can watch any
// bout. The fighters fight to the plan they were entered with; the owner watches like everybody else.
const PC = {data: null, at: 0, busy: false, built: {}, phase: '', note: ''};
const cupSpec = () => ({style: S.style, stats: roundStats(S.stats), sp: S.sp.slice(), spLv: Object.assign({}, S.spLv || {})}); // as trained: how tired he is on the day he is entered does not count
const cupFiller = (seed, T) => { const o = makeOpp(seed, T); return {name: o.name, style: o.style, body: o.body, look: o.look, stats: o.stats, sp: (STYLES.find(x => x.id === o.style) || STYLES[0]).sp, plan: OPP_PLAN[o.style]}; };
function cupOf(c) { // the bracket of one cup in the server's answer, worked out once per list
  const sig = c.entries.map(e => e.id + '.' + e.at + '.' + JSON.stringify(e.data).length).join(',');
  if (!PC.built[c.k] || PC.built[c.k].sig !== sig) PC.built[c.k] = {sig, cup: buildCup(c.k, c.entries, cupFiller, rng, API.cleanName)};
  return PC.built[c.k].cup;
}
async function cupLoad() {
  if (!CLOUD || !CLOUD.call || PC.busy) return; PC.busy = true; PC.at = Date.now();
  const j = await CLOUD.call('/cup'); PC.busy = false;
  if (!j || j.status !== 200 || !j.next || !Array.isArray(j.next.entries)) return;
  PC.data = j; const typing = document.activeElement && document.activeElement.matches && document.activeElement.matches('input,select,textarea');
  if (tab === 'fight' && idle() && !typing && !(view && view.settings)) render();
}
// where the cup stands, as a short word that changes whenever the fight menu has something new to show
function cupPhase(t) {
  const d = PC.data; if (!d) return ''; const c = d.next;
  if (t < c.close) return 'open'; if (t < c.start) return 'closed';
  const cup = cupOf(c); if (!cup.held) return 'none';
  const T = cupTimes(cup, c.start, d.gap); return 'on' + T.filter(x => t >= x.start).length + '.' + T.filter(x => t >= x.end).length + (t >= c.start + 4 * d.gap + 2000 ? 'x' : ''); // x: the server now lists it as the cup before
}
const whenTh = t => getLang() === 'th' ? new Date(t - CH.skew).toLocaleString('th-TH', {weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) + ' น.'
  : new Date(t - CH.skew).toLocaleString(getLang() === 'zh' ? 'zh-CN' : 'en-GB', {weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}); // the date in the language on screen
function cupBracket(cup, start, gap, t) {
  const T = cupTimes(cup, start, gap);
  return cup.res.map((list, r) => {
    const st = t < T[r].start ? 'wait' : t < T[r].end ? 'live' : 'done', hide = r > 0 && t < T[r - 1].end; // the pairs of a round are known when the round before it is over
    return '<div class="fld">' + ROUND_TH(list.length * 2) + (st === 'wait' ? ' · ระฆัง <b class="cd" data-cd="' + T[r].start + '"></b>' : st === 'live' ? ' · <span class="livetag">สด</span> กำลังชก' : ' · จบแล้ว') + '</div>' + list.map((x, i) => {
      const nm = j => { const e = cup.ents[j]; return '<span class="' + (CLOUD && e.id === CLOUD.uid ? 'me ' : '') + (st === 'done' ? (x.w === j ? 'won' : 'lost') : '') + '">' + esc(e.name) + (e.bot ? '' : ' <i>ผู้เล่น</i>') + '</span>'; };
      return '<div class="bout">' + (hide ? '<span class="hint">รอผลรอบก่อนหน้า</span>' : '<div>' + nm(x.a) + ' <small>vs</small> ' + nm(x.b) + (st === 'done' ? ' <small>· ' + esc(x.how) + '</small>' : '') + '</div>' +
        (st === 'wait' ? '' : '<button class="btn' + (st === 'live' ? ' go' : '') + '" data-act="cupwatch" data-v="' + cup.k + ':' + r + ':' + i + '">' + (st === 'live' ? 'ดูสด' : 'ดูย้อนหลัง') + '</button>')) + '</div>';
    }).join('');
  }).join('') + (t >= T[T.length - 1].end ? '<p class="gain">แชมป์: ' + esc(cup.ents[cup.champ].name) + '</p>' : '');
}
const CUP_PLACE = ['แชมป์', 'รองแชมป์', 'รอบรองชนะเลิศ', 'ร่วมแข่งขัน'];
const cupOver = (cup, c, d, t) => { const T = cupTimes(cup, c.start, d.gap); return cup.held && t >= T[T.length - 1].end; };
function cupPrizeHtml(cup, k) { // my fighter's place in a finished cup, and the prize to take (once)
  const place = cupPlace(cup, CLOUD.uid); if (place < 0) return '';
  return '<p class="hint">นักมวยของคุณ: ' + CUP_PLACE[place] + '</p>' + ((S.cupDone || []).includes(k) ? '<p class="hint">รับรางวัลแล้ว</p>'
    : '<button class="btn go wide" data-act="cupclaim" data-v="' + k + '">รับรางวัล ฿ ' + baht(CUP_PRIZE[place][0]) + ' ★ ' + CUP_PRIZE[place][1] + (place === 0 ? ' และถ้วย' : '') + '</button>');
}
function pcupHtml() {
  if (!CLOUD || !CLOUD.call) return '';
  const d = PC.data, head = k => '<section class="gcard hot">' + art('venue-stadium', 'venue') + '<h2>' + art('trophy-cup', 'trophyimg opt') + 'ศึกชิงถ้วยผู้เล่น <small>ผู้เล่นพบผู้เล่น' + (k != null && k >= 0 ? ' · ครั้งที่ ' + (k + 1) : '') + '</small></h2>';
  if (!d) return head() + '<p class="hint">กำลังโหลดกำหนดการ…</p></section>';
  const t = now(), c = d.next, mine = c.entries.some(e => e.id === CLOUD.uid), P = CUP_PRIZE; let body;
  if (t < c.close) {
    body = '<p class="hint">ระฆังแรก ' + whenTh(c.start) + ' · ปิดรับสมัครใน <b class="cd" data-cd="' + c.close + '"></b></p>' +
      '<div class="pents">' + (c.entries.map(e => '<span class="pent' + (e.id === CLOUD.uid ? ' me' : '') + '">' + esc(API.cleanName(e.data && e.data.name) || 'นักมวย') + '</span>').join('') || '<span class="hint">ยังไม่มีใครลงชื่อ เป็นคนแรกได้เลย</span>') + '</div>' +
      '<div class="rowbtn"><button class="btn go" data-act="cupin">' + (mine ? 'ลงชื่อแล้ว ✓ · ส่งนักมวยชุดล่าสุด' : 'ลงชื่อเข้าแข่ง') + '</button>' + (mine ? '<button class="btn" data-act="cupout">ถอนชื่อ</button>' : '') + '</div>' +
      (PC.note ? '<p class="gain">' + PC.note + '</p>' : '') +
      '<p class="hint">ลงแข่งด้วยค่าพลัง ท่าไม้ตาย และแผนตอนกดลงชื่อ (ไม่นับความล้า) ส่งใหม่ได้จนปิดรับ · ผู้เล่นไม่ครบสาย เกมเติมนักมวยของเวทีให้ · ถึงเวลาทุกคนดูสดพร้อมกัน รอบละ ' + Math.round(d.gap / 60e3) + ' นาที นักมวยชกเองตามแผนที่ลงไว้ · ' +
      'รางวัล: แชมป์ ฿ ' + baht(P[0][0]) + ' ★' + P[0][1] + ' และถ้วย · รองแชมป์ ฿ ' + baht(P[1][0]) + ' · รอบรอง ฿ ' + baht(P[2][0]) + ' · ร่วมแข่ง ฿ ' + baht(P[3][0]) + '</p>';
  } else {
    const cup = cupOf(c);
    body = !cup.held ? '<p class="hint">ครั้งนี้มีผู้ลงชื่อไม่ถึง ' + CUP_MIN + ' คน จึงไม่จัด · ครั้งหน้าเปิดรับสมัครหลังจบช่วงเวลาของครั้งนี้</p>'
      : (t < c.start ? '<p class="hint">ปิดรับสมัครแล้ว ' + cup.ents.filter(e => !e.bot).length + ' ผู้เล่นในสาย ' + cup.n + ' คน · ระฆังแรกใน <b class="cd" data-cd="' + c.start + '"></b></p>' : '') + cupBracket(cup, c.start, d.gap, t) + (cupOver(cup, c, d, t) ? cupPrizeHtml(cup, c.k) : '');
  }
  // the cup before this one: who won it, and my prize if my fighter was in it
  let prev = ''; const p = d.prev;
  if (p && p.entries.length >= CUP_MIN) {
    const cup = cupOf(p), place = cupPlace(cup, CLOUD.uid), done = (S.cupDone || []).includes(p.k), recent = t - p.start < 3 * 864e5;
    if (cup.held && (recent || (place >= 0 && !done))) prev = '<section class="gcard"><h2>ผลศึกชิงถ้วยผู้เล่น <small>' + (p.k >= 0 ? 'ครั้งที่ ' + (p.k + 1) : 'ครั้งก่อน') + '</small></h2><p class="gain">แชมป์: ' + esc(cup.ents[cup.champ].name) + '</p>' +
      cupPrizeHtml(cup, p.k) +
      '<details class="pbr"><summary>สายการแข่งขันและดูย้อนหลัง</summary>' + cupBracket(cup, p.start, d.gap, t) + '</details></section>';
  }
  return head(c.k) + body + '</section>' + prev;
}
function cupWatch(v) {
  const [k, r, i] = String(v).split(':').map(Number), d = PC.data, c = d && [d.next, d.prev].find(x => x && x.k === k); if (!c) return;
  const cup = cupOf(c), T = cup.held && cupTimes(cup, c.start, d.gap); if (!T || !cup.res[r] || !cup.res[r][i] || now() < T[r].start) return;
  watchMatch(null, cupMatch(cup, r, i, T[r].start));
}
function cupClaim(k) {
  const d = PC.data, p = d && [d.next, d.prev].find(x => x && x.k === +k); if (!p || p.entries.length < CUP_MIN || (S.cupDone || []).includes(p.k)) return;
  const cup = cupOf(p), place = cupPlace(cup, CLOUD.uid); if (place < 0 || !cupOver(cup, p, d, now())) return; // only once its final is over
  const [money, fame] = CUP_PRIZE[place]; S.cupDone = (S.cupDone || []).concat(p.k).slice(-12); S.money += money; S.fame += fame;
  if (place === 0) { S.honors.push({k: 'pcup', i: p.k, d: S.day}); newsPost([{k: 'pcup', n: p.k + 1}]); }
  view = {note: 'ศึกชิงถ้วยผู้เล่น: ' + CUP_PLACE[place] + ' ได้ ฿ ' + baht(money) + ' ★ ' + fame + (place === 0 ? ' และถ้วยเข้าทำเนียบ' : '')}; save(); topBar(); render();
}
// ---------- cheers during a live match ----------
// Anyone in a live match, the two players and the people watching, can press a cheer: no typing, four of them. It goes
// into the presser's own answers document (cheer: {key, k, t, n}) and shows on every screen that has that match on, with
// his name, as a line floating up the side of the ring and a rise from the crowd. One every few seconds at most.
const CHEERS = {red: ['👏', 'เชียร์มุมแดง'], blue: ['👏', 'เชียร์มุมน้ำเงิน'], fire: ['🔥', 'สุดยอด!'], wow: ['😮', 'โอ้โห!']}, CHEER_GAP = 4000, CHEER_SHOW = 25000;
function showCheer(c, from) {
  CH.cheered[from] = c.t;
  const box = $('gCheers'); if (!box) return;
  const el = document.createElement('div'); el.className = 'cheer ' + c.k; el.textContent = CHEERS[c.k][0] + ' ' + (API.cleanName(c.n) || 'ผู้ชม').slice(0, 18) + ' · ' + CHEERS[c.k][1];
  box.appendChild(el); setTimeout(() => el.remove(), 4200); while (box.children.length > 5) box.firstChild.remove();
  if (API.cheer) API.cheer(c.k);
}
function sendCheer(k) {
  if (!F || !F.live || !F.clock || F.phase === 'result' || !CLOUD || CLOUD.dead || !own(CHEERS, k) || Date.now() - CH.cheerAt < CHEER_GAP) return false;
  CH.cheerAt = Date.now(); const c = {key: F.live.key, k, t: now(), n: S.name};
  showCheer(c, CLOUD.uid); // on my own screen at once
  myDoc('answers', cur => Object.assign({}, cur, {cheer: c})).catch(() => {});
  return true;
}
function cheersIn() { // the other people's cheers for the match on this screen
  if (!F || !F.live || !F.clock || !CLOUD) return;
  const key = F.live.key, t = now();
  for (const from in CH.adocs) {
    const c = from === CLOUD.uid ? null : (CH.adocs[from] || {}).cheer;
    if (c && c.key === key && own(CHEERS, c.k) && typeof c.t === 'number' && t - c.t < CHEER_SHOW && c.t > (CH.cheered[from] || 0)) showCheer({k: c.k, t: c.t, n: String(c.n || '')}, from);
  }
}
const cheerHtml = () => '<div class="cheers">' + Object.keys(CHEERS).map(k => '<button class="btn cheerb ' + k + '" data-act="cheer" data-v="' + k + '">' + CHEERS[k][0] + ' ' + CHEERS[k][1] + '</button>').join('') + '</div>';
const chDoc = (cur, list) => Object.assign(Array.isArray(cur.vs) ? {vs: cur.vs} : {}, {name: S.name, list}); // my challenges document: the challenges, and the lines about my ranked fights (vsNote)
// ---------- news from the ranking: somebody fought my fighter ----------
// A ranked fight can be against another player's fighter, run by the game. The one who fought writes a line about it in
// his own challenges document (vs: [{to, t, r, how}]), which everybody reads anyway. The owner of that fighter finds the
// lines addressed to him: who came, how it went, and a button to challenge him back. Nothing else changes for the owner.
const VS_KEEP = 3 * 24 * 3600e3, VS_MAX = 12, VS_RES = {w: 'ชนะนักมวยของคุณ', l: 'แพ้นักมวยของคุณ', d: 'เสมอกับนักมวยของคุณ'};
function vsNote(o, r) {
  if (!CLOUD || CLOUD.dead || !o.real || !o.pid) return;
  const e = {to: o.pid, t: now(), r: r.draw ? 'd' : r.win ? 'w' : 'l', how: r.how};
  myDoc('challenges', cur => { const t = now(), vs = (Array.isArray(cur.vs) ? cur.vs : []).filter(x => x && x.t > t - VS_KEEP).concat(e).slice(-VS_MAX); return Object.assign({}, cur, {name: S.name, vs}); }).catch(() => {});
}
function vsNews() { // the lines about my fighter, newest first
  if (!CLOUD) return [];
  const out = [], t = now();
  for (const from in CH.cdocs) {
    const c = CH.cdocs[from] || {}; if (from === CLOUD.uid || !Array.isArray(c.vs)) continue;
    for (const x of c.vs) if (x && x.to === CLOUD.uid && typeof x.t === 'number' && x.t > t - VS_KEEP && x.t < t + 60e3 && own(VS_RES, x.r)) out.push({from, name: API.cleanName(c.name) || 'นักมวย', t: x.t, r: x.r, how: String(x.how || '').slice(0, 24)});
  }
  return out.sort((a, b) => b.t - a.t).slice(0, 6);
}
function vsHtml() {
  const list = vsNews(); if (!list.length) return '';
  const seen = S.vsSeen || 0; S.vsSeen = list[0].t; // kept with the next save
  return '<section class="gcard"><h2>ข่าวจากเวที <small>มีคนขึ้นชกกับนักมวยของคุณ</small></h2>' + list.map(x => {
    const b = board.find(p => p.id === x.from), on = isOnline(b);
    return '<div class="vsrow' + (x.t > seen ? ' new' : '') + '"><div><b>' + esc(x.name) + '</b> ' + VS_RES[x.r] + ' <small>' + esc(x.how) + ' · ' + agoTh(now() - x.t) + '</small></div>' +
      '<button class="btn" data-act="chsend" data-v="' + x.from + '" data-n="' + esc(x.name) + '" data-w="' + (on ? 'now' : 'n30') + '">' + (x.r === 'w' ? 'ท้าแก้มือ' : 'ท้าชก') + (on ? 'เดี๋ยวนี้' : '') + '</button></div>'; }).join('') +
    '<p class="hint">ศึกจัดอันดับอาจจับคู่กับนักมวยของผู้เล่นคนอื่น โดยเกมคุมแทนเจ้าของ ผลมีผลกับคะแนนของคนที่ขึ้นชกเท่านั้น นักมวยของคุณไม่เสียอะไร ปุ่มท้าชกส่งคำท้าถึงเจ้าของตัวจริง</p></section>';
}
async function sendChallenge(oppId, oppName, when) {
  return myDoc('challenges', cur => {
    const list = {}, t = now(); for (const k in (cur.list || {})) if (cur.list[k] && cur.list[k].time > t - MATCH_KEEP) list[k] = cur.list[k]; // forget old ones
    list[oppId] = Object.assign({toName: oppName, time: whenTime(when), seed: 1 + Math.floor(Math.random() * 999999), venue: LEAGUE_VENUE[league(S.rp)], spec: playerSpec(), look: S.look, body: S.body, plan: cleanPlan(S.plan), created: t, hb: {t, b: BUILD}},
      when === 'now' ? {quick: true, until: t + QUICK_WAIT} : {});
    return chDoc(cur, list);
  });
}
async function answerChallenge(fromId, accept) {
  const e = ((CH.cdocs[fromId] || {}).list || {})[CLOUD.uid] || {};
  return myDoc('answers', cur => { const list = Object.assign({}, cur.list || {}); list[fromId] = {accept, at: now(), seed: e.seed, name: S.name, spec: playerSpec(), look: S.look, body: S.body, plan: cleanPlan(S.plan), hb: {t: now(), b: BUILD}}; return {list}; });
}
async function cancelChallenge(toId) {
  return myDoc('challenges', cur => { if (!cur.list) return null; const list = Object.assign({}, cur.list); delete list[toId]; return chDoc(cur, list); });
}
function matchRow(m, mineView) {
  const t = now(), live = m.a && m.a.accept && t >= m.start && t < m.start + MATCH_LEN, over = m.a && m.a.accept && t >= m.start + MATCH_LEN;
  const me = CLOUD && m.from === CLOUD.uid ? 0 : CLOUD && m.to === CLOUD.uid ? 1 : -1;
  const vs = '<b>' + esc(m.fromName) + '</b> <span class="hint">vs</span> <b>' + esc(m.toName) + '</b>';
  let state, btn = '';
  if (m.a && !m.a.accept) state = 'ปฏิเสธคำท้า';
  else if (!m.a) { state = 'รอคำตอบ · นัด ' + hm(m.e.time - CH.skew); if (me === 1) btn = '<button class="btn go" data-act="chyes" data-v="' + m.from + '">รับคำท้า</button><button class="btn" data-act="chno" data-v="' + m.from + '">ปฏิเสธ</button>'; else if (me === 0) btn = '<button class="btn" data-act="chcancel" data-v="' + m.to + '">ยกเลิก</button>'; }
  else if (live) { state = '<span class="livetag">สด</span> กำลังชก'; btn = '<button class="btn go" data-act="chwatch" data-v="' + m.key + '">' + (me >= 0 ? 'ขึ้นเวที' : 'ดูสด') + '</button>'; }
  else if (over) { state = 'จบแล้ว'; btn = '<button class="btn" data-act="chwatch" data-v="' + m.key + '">ดูย้อนหลัง</button>'; }
  else {
    state = 'ขึ้นเวที ' + hm(m.start - CH.skew) + ' · อีก <b class="cd" data-cd="' + m.start + '">' + countdown(m.start - t) + '</b>';
    const ask = CH.quitAsk && CH.quitAsk.key === m.key && Date.now() < CH.quitAsk.until;
    if (me >= 0 && m.start - t > QUIT_UNTIL) btn = '<button class="btn" data-act="chquit" data-v="' + m.key + '">' + (ask ? 'ยืนยันถอนตัว (ยกเลิกนัดนี้)' : 'ถอนตัว') + '</button>';
    if (CLOUD && CLOUD.site && !PORTAL) btn += '<button class="btn" data-act="chshare" data-v="' + m.key + '">' + (CH.shared === m.key ? 'คัดลอกลิงก์แล้ว ✓' : 'ชวนเพื่อนมาดู') + '</button>';
  }
  return '<div class="match' + (live ? ' live' : '') + '"><div>' + vs + '</div><div class="hint">' + API.VENUES[m.venue] + ' · ' + state + '</div>' + (btn ? '<div class="rowbtn">' + btn + '</div>' : '') + '</div>';
}
function challengeHtml() {
  if (!CLOUD) return '<section class="gcard"><h2>ท้าชกออนไลน์</h2><p class="hint">ต้องเปิดเกมแบบออนไลน์ (ลงชื่อเข้า claude.ai) จึงท้าชกกับผู้เล่นคนอื่นได้</p></section>';
  const cur = $('chWhen'); if (cur) CH.when = cur.value; // the page is drawn again as people come and go: keep the chosen time
  const my = mine(), others = board.filter(b => b.id).sort((a, b) => (isOnline(b) - isOnline(a)) || Math.abs(a.rp - S.rp) - Math.abs(b.rp - S.rp)).slice(0, 12);
  const sent = new Set(my.filter(m => m.from === CLOUD.uid && !(m.a && (!m.a.accept || now() > m.start + MATCH_LEN))).map(m => m.to));
  const row = b => {
    const on = isOnline(b), busy = on && !!b.in;
    return '<div class="opp"><div class="oh"><b>' + esc(b.name) + '</b><span class="tag">RP ' + b.rp + '</span></div>' +
      '<div class="sty"><span class="pres' + (on ? ' on' : '') + '">' + (busy ? 'ออนไลน์ · อยู่ในไฟต์สด' : on ? 'ออนไลน์' : b.seen ? 'ออฟไลน์ · ' + agoTh(now() - b.seen) : 'ออฟไลน์') + '</span> · สาย' + styleTh(b.style) + ' · ชนะ ' + b.w + ' แพ้ ' + b.l + '</div>' +
      (sent.has(b.id) ? '<span class="hint">ส่งคำท้าแล้ว</span>' : '<div class="rowbtn">' + (on && !busy ? '<button class="btn go" data-act="chsend" data-w="now" data-v="' + b.id + '">ท้าชกเดี๋ยวนี้</button>' : '') + '<button class="btn" data-act="chsend" data-v="' + b.id + '">นัดเวลา</button></div>') + '</div>';
  };
  return '<section class="gcard"><h2>ท้าชกออนไลน์ <small>ชกเดี๋ยวนี้กับคนที่ออนไลน์ หรือนัดเวลา · ใครก็เข้ามาดูสดได้</small></h2>' +
    (my.length ? '<div class="fld">แมตช์ของเรา</div>' + my.map(m => matchRow(m, true)).join('') : '<p class="hint">ยังไม่มีแมตช์ท้าชก</p>') +
    '<div class="fld">ท้าผู้เล่นคนอื่น</div>' + (others.length ? '<label class="fld" for="chWhen">เวลานัด (ใช้กับปุ่ม "นัดเวลา")</label><select id="chWhen" class="inp">' + WHEN.map(w => '<option value="' + w[0] + '"' + (w[0] === (CH.when || 'n5') ? ' selected' : '') + '>' + w[1] + '</option>').join('') + '</select>' +
      others.map(row).join('') : '<p class="hint">ยังไม่มีผู้เล่นคนอื่นในตารางอันดับ ชวนเพื่อนมาเล่น (แชร์หน้านี้ให้เพื่อน)</p>') +
    '<p class="hint"><b>ท้าชกเดี๋ยวนี้:</b> อีกฝ่ายมีเวลา ' + QUICK_WAIT / 1000 + ' วินาทีกดรับ รับแล้วขึ้นเวทีใน ' + READY / 1000 + ' วินาที · <b>นัดเวลา:</b> ถึงเวลาแล้วชกเองตามแผนที่ตั้งไว้แม้ไม่ได้เข้ามา ถอนตัวได้ก่อนเวลา</p>' +
    '<p class="hint">ทั้งสองฝ่ายชกด้วยค่าพลัง ท่าไม้ตาย และแผนตอนส่งหรือรับคำท้า พักยก ' + LIVE_REST + ' วินาที เลือกแผนยกถัดไปได้แล้วชกต่อเอง ชนะได้ ฿ ' + CH_REWARD.win[0] + ' ★ ' + CH_REWARD.win[1] + ' แพ้ได้ ฿ ' + CH_REWARD.lose[0] + ' ไม่มีผลกับอันดับ · รางวัลท้าชกรับได้วันละ ' + CH_PAID + ' แมตช์ คู่ชกคนเดิมนับวันละครั้ง (วันนี้เหลือ ' + chPaidLeft() + ') แมตช์ที่เกินยังบันทึกผลแพ้ชนะตามปกติ</p>' +
    (CH.err ? '<p class="warn">' + CH.err + '</p>' : '') + '</section>';
}
const upcomingHtml = () => { const list = matches().filter(m => m.a && m.a.accept && now() < m.start + MATCH_LEN).slice(0, 8); return list.length ? '<section class="gcard"><h2>แมตช์ท้าชกที่กำลังจะมา <small>ใครก็ดูได้</small></h2>' + list.map(m => matchRow(m, false)).join('') + '</section>' : ''; };
// the two records of a match read again from the server, not from the last poll
async function freshMatch(m) { // -> {ok: the read worked, m: the match as the records have it now (null when it is gone)}
  try {
    const [c, a] = await Promise.all([CLOUD.db.doc('challenges/' + m.from).get(), CLOUD.db.doc('answers/' + m.to).get()]);
    CH.cdocs[m.from] = c.exists ? c.data() : {}; CH.adocs[m.to] = a.exists ? a.data() : {};
  } catch (e) { return {ok: false, m: null}; }
  return {ok: true, m: matches().find(x => x.key === m.key) || null};
}
const stillOn = fr => !fr.ok || !!(fr.m && fr.m.a && fr.m.a.accept); // unknown counts as on: a lost connection does not stop a fight
// Into the ring of a match. A match of two players under way is one fight for everybody: the same records, the same
// venue, shown by the server's clock (clock: true); its rests last LIVE_REST seconds and the bell goes by itself. A
// finished one, an exhibition or a tournament pair is only played back.
async function watchMatch(key, given) {
  let m = given || matches().find(x => x.key === key); if (!m || !m.a || !m.a.accept) return;
  if (!given) CH.entered.add(m.key);
  useCount('f', m.cup ? 'cup' : m.exh ? 'exhibition' : sideOf(m) >= 0 ? 'challenge' : 'spectator');
  const real = !given && !!CLOUD, hold = F = {opp: {name: '', style: 'tech'}, live: m, me: -1, phase: 'live', plan: cleanPlan(m.e.plan), loading: true};
  if (real) { setMode(true); render(); const fr = await freshMatch(m); if (F !== hold) return; if (!stillOn(fr)) { callOff('นัดชกนี้ถูกยกเลิกแล้ว (มีฝ่ายถอนตัว)'); return; } m = fr.m || m; }
  const cfg = matchCfg(m), me = real ? sideOf(m) : -1, start = m.start, clock = (real || !!m.cup) && now() < start + MATCH_LEN;
  F = {opp: {name: me === 1 ? m.fromName : m.toName, style: cfg.specs[me === 1 ? 0 : 1].style}, seed: cfg.seed, live: m, me, phase: 'live', plans: cfg.plans, plan: Object.assign({}, cfg.plans[Math.max(0, me)][0]), clock, planSig: JSON.stringify(cfg.plans)};
  const f = F; setMode(true); topBar(); render(); CH.seenAt = 0; CH.boardAt = 0; // the record says at once that we are in this match
  const body = (b, d) => (own(API.ROSTER, b) ? b : d);
  await API.startFight(Object.assign({venue: m.venue, rules: cfg.rules, seed: cfg.seed, specs: cfg.specs, plans: cfg.plans,
    looks: [Object.assign({name: m.fromName, fighter: body(m.e.body, 'c')}, cleanLook(m.e.look)), Object.assign({name: m.toName, fighter: body(m.a.body, 'd')}, cleanLook(m.a.look))]},
    clock ? {restLen: LIVE_REST, clock: () => (now() - start) / 1000} : {noBreaks: true}));
  if (F === f && clock && !m.cup) syncPlans(f); // a plan sent while the bodies loaded
}
// The rest of a live match: left seconds to the bell. The two in it choose the plan for the next round (it is written to
// their own record at each touch); the choice closes LIVE_PICK seconds in, everybody reads both records LIVE_READ seconds
// in, and the fight goes on by itself.
function liveBreak(n, st, left) {
  const f = F, end = now() + left * 1000, at = s => end - (LIVE_REST - s) * 1000 - now();
  if (f.rest) f.rest.timers.forEach(clearTimeout);
  f.phase = 'break'; f.round = n; f.stats = st;
  if (f.me >= 0) f.plan = Object.assign({}, f.plans[f.me][Math.min(2, n)]); // starts as the plan in use
  const own = fn => () => { if (F === f && f.rest === rest) fn(); };
  const rest = f.rest = {n, end, locked: at(LIVE_PICK) <= 0, want: null, queued: false, timers: [
    setTimeout(own(() => { rest.locked = true; render(); }), Math.max(0, at(LIVE_PICK))),
    setTimeout(own(() => syncPlans(f)), Math.max(0, at(LIVE_READ))),
    setTimeout(own(() => { f.rest = null; f.phase = 'live'; render(); }), Math.max(0, left * 1000)),
    setTimeout(() => { if (F === f) syncPlans(f); }, left * 1000 + 4000),   // a record that came in late: both screens still end up on the same fight
    setTimeout(() => { if (F === f) syncPlans(f); }, left * 1000 + 10000)]};
  render(); const b = $('gBody'); if (f.me >= 0 && b) b.scrollIntoView({block: 'nearest', behavior: 'smooth'});
}
function sendRoundPlan() {
  const f = F, rest = f.rest, m = f.live, k = f.me ? m.from : m.to; if (!rest || rest.locked || f.me < 0) return;
  rest.want = cleanPlan(f.plan); if (rest.queued) return; rest.queued = true; // one write waits at a time; it takes the latest choice
  myDoc(f.me ? 'answers' : 'challenges', cur => { rest.queued = false; const list = Object.assign({}, cur.list || {}); if (!list[k]) return null; const rp = Object.assign({}, list[k].rp || {}); rp[rest.n + 1] = rest.want; list[k] = Object.assign({}, list[k], {rp}); return Object.assign({}, cur, {list}); })
    .catch(() => { rest.queued = false; });
}
// Both records read again; if the plans in them are not the ones on screen, the fight is worked out again from them
async function syncPlans(f) {
  if (F !== f || !f.live || !f.clock || f.live.cup) return; // (a bout of the cup has no plans to change)
  try { await CH.q; } catch (e) { /* our own write failed: the record still says what counts */ }
  const fr = await freshMatch(f.live); if (F !== f || f.phase === 'result' || !fr.ok) return;
  if (!stillOn(fr)) { callOff('นัดชกถูกยกเลิก: อีกฝ่ายถอนตัวก่อนระฆัง'); return; }
  const m = fr.m;
  const cfg = matchCfg(m), sig = JSON.stringify(cfg.plans); f.live = m; f.plans = cfg.plans;
  if (sig !== f.planSig) { f.planSig = sig; API.replan(cfg.plans); }
  if (f.me >= 0 && (!f.rest || f.rest.locked)) f.plan = Object.assign({}, cfg.plans[f.me][Math.min(2, f.rest ? f.rest.n : (f.round || 0))]);
  render();
}
function liveBreakHtml() {
  const f = F, st = f.stats, n = f.round, rest = f.rest, m = f.live, left = rest ? Math.max(0, Math.ceil((rest.end - now()) / 1000)) : 0;
  const line = (label, a, b) => '<span>' + a + '</span><b>' + label + '</b><span>' + b + '</span>';
  const pick = f.me < 0 ? '' : rest && !rest.locked
    ? '<div class="fld">แผนยก ' + (n + 1) + ' · เลือกได้อีก <b class="cd" data-restcd="' + (rest.end - (LIVE_REST - LIVE_PICK) * 1000) + '">' + Math.max(0, left - (LIVE_REST - LIVE_PICK)) + '</b> วินาที</div>' + quickHtml() + planPicker(f.plan) + '<p class="hint">แตะเลือกแล้วส่งให้เอง ไม่ต้องกดชกต่อ หมดเวลาแล้วระฆังดังเอง</p>'
    : '<div class="kv"><span>แผนยก ' + (n + 1) + '</span><b>' + planText(f.plan) + '</b></div><p class="hint">ปิดรับแผนแล้ว รอระฆัง</p>';
  return '<section class="gcard"><h2>พักยก ' + n + ' · ยก ' + (n + 1) + ' เริ่มใน <b class="cd big" data-restcd="' + (rest ? rest.end : 0) + '">' + left + '</b> วินาที</h2>' + pick + (f.clock ? cheerHtml() : '') +
    '<div class="cmp"><span><b>' + esc(m.fromName) + '</b></span><b></b><span><b>' + esc(m.toName) + '</b></span>' + line('แต้มยกนี้', st[0].rp, st[1].rp) + line('แต้มรวม', Math.round(st[0].pts), Math.round(st[1].pts)) + line('เข้าเป้า', st[0].landed, st[1].landed) + line('แรงเหลือ', Math.round(st[0].st) + '%', Math.round(st[1].st) + '%') + line('พลังชีวิต', Math.round(st[0].hp) + '%', Math.round(st[1].hp) + '%') + '</div></section>';
}
async function liveMatchOver(res) {
  const f = F; let m = f.live; const me = f.me;
  if (f.rest) { f.rest.timers.forEach(clearTimeout); f.rest = null; }
  f.phase = 'result'; f.res = null;
  if (f.clock && !m.cup) { // the result that counts is the one the two records give, on both screens
    const fr = await freshMatch(m), fresh = fr.m; if (F !== f) return;
    if (fresh && fresh.a && fresh.a.accept) { m = f.live = fresh; const c = simulate(matchCfg(m)).result; if (c.w !== res.w || c.pts[0] !== res.pts[0] || c.pts[1] !== res.pts[1]) { siteLog('live match: the screen showed ' + res.w + ' ' + res.pts.join(':') + ', the records give ' + c.w + ' ' + c.pts.join(':') + ' (' + m.key + ')'); res = c; } }
  }
  const win = res.w === me; let line = '';
  if (me >= 0 && !S.chDone.includes(m.key)) line = applyMatch(m, res); // watched to the end: counts now
  f.res = {win: me < 0 ? null : win, draw: res.w < 0, how: res.w < 0 ? 'เสมอ' : res.how === 'คะแนน' ? 'คะแนน' : res.how + ' ยก ' + res.round, detail: (res.w < 0 ? 'เสมอกัน' : (res.w ? m.toName : m.fromName) + ' ชนะ') + ' · แต้ม ' + res.pts[0] + ' ต่อ ' + res.pts[1], money: 0, fame: 0, xp: '-', fat: 0, extra: [line].filter(Boolean), spectator: me < 0};
  topBar(); render();
}

// ---------- drill: trainer calls, player presses ----------
function drillChart(mix, seed) {
  const R = rng(seed), kinds = Object.keys(mix), notes = []; let t = DRILL.lead;
  const pick = () => { let x = R(); for (const k of kinds) { if ((x -= mix[k]) < 0) return k; } return kinds[0]; };
  while (notes.length < DRILL.notes) {
    const n = Math.min(DRILL.notes - notes.length, 2 + Math.floor(R() * 3));
    for (let i = 0; i < n; i++) { notes.push({t, kind: pick(), res: null, el: null}); t += DRILL.beat; }
    t += DRILL.gap - DRILL.beat;
  }
  return notes;
}
// sparring: a few strikes of ours, then the partner answers and we cover up, then again; his strikes are known ahead
function sparChart(seed) {
  const R = rng(seed), mix = DRILL_MIX.spar, kinds = Object.keys(mix), moves = API.TARGETS.spar.partner, notes = []; let t = DRILL.lead;
  const pick = () => { let x = R(); for (const k of kinds) { if ((x -= mix[k]) < 0) return k; } return kinds[0]; };
  while (notes.length < DRILL.notes) {
    const n = 1 + Math.floor(R() * 3);
    for (let i = 0; i < n && notes.length < DRILL.notes - 1; i++) { notes.push({t, kind: pick(), res: null, el: null}); t += DRILL.beat; }
    t += .45; notes.push({t, kind: 'guard', move: moves[Math.floor(R() * moves.length)], res: null, el: null}); t += 1.15;
  }
  return notes;
}
// skipping: the rope passes under the feet faster and faster, then the rope goes down and a few shadowboxing calls
function skipChart(seed) {
  const R = rng(seed), notes = []; let t = DRILL.lead, p = .74;
  for (let i = 0; i < 18; i++) { notes.push({t, kind: 'jump', res: null, el: null}); t += p; p = Math.max(.46, p * .965); }
  t += 1.1;
  for (let i = 0; i < 6; i++) { notes.push({t, kind: R() < .7 ? 'punch' : 'kick', res: null, el: null}); t += i % 3 === 2 ? .95 : .5; }
  return notes;
}
async function drillStart(act) {
  const seed = S.seed + S.day * 17 + S.slots * 5 + Math.floor(S.fatigue), notes = act.drill === 'spar' ? sparChart(seed) : act.drill === 'skip' ? skipChart(seed) : drillChart(DRILL_MIX[act.drill], seed);
  const tempo = 1 - .05 * (S.gym - 1); // a bigger camp drills at a quicker beat: up to a fifth faster at level 5
  notes.forEach(n => { n.t = DRILL.lead + (n.t - DRILL.lead) * tempo; });
  DR = {act, notes, t0: 0, combo: 0, best: 0, n: {perfect: 0, good: 0, late: 0, miss: 0}, score: 0, w: {}, seq: {punch: 0, kick: 0, teep: 0}, ready: false, raf: 0};
  mini = null; setMode(false); render();
  const ui = document.createElement('div'); ui.id = 'drillUi';
  ui.innerHTML = '<div class="dtop"><span id="dCombo"></span><span id="dLeft"></span></div><div class="dmsg" id="dMsg">เตรียมตัว</div><div class="dtrack"><div class="dring"></div><div id="dNotes"></div></div>';
  $('stage').appendChild(ui);
  notes.forEach(n => { n.el = document.createElement('div'); n.el.className = 'dnote k-' + n.kind; n.el.textContent = KINDS[n.kind].th; $('dNotes').appendChild(n.el); });
  $('stage').scrollIntoView({block: 'start', behavior: 'smooth'});
  tune(); await API.drillStart(Object.assign({fighter: S.body}, S.look), act.drill);
  if (!DR) return;
  DR.t0 = performance.now(); DR.ready = true; DR.raf = requestAnimationFrame(drillTick);
  if (act.drill === 'skip') API.drillSkip(DR.t0 / 1000, notes.filter(n => n.kind === 'jump').map(n => n.t)); // the rope keeps time with the calls
}
function drillMsg(text, cls) { const m = $('dMsg'); if (!m) return; m.textContent = text; m.className = 'dmsg ' + (cls || ''); m.style.animation = 'none'; void m.offsetWidth; m.style.animation = ''; }
function drillJudge(n, res) {
  n.res = res; DR.n[res]++; n.el.classList.add(res === 'miss' ? 'gone' : 'hit');
  const pts = {perfect: 1, good: .7, late: .35, miss: 0}[res]; DR.score += pts;
  if (res === 'miss') DR.combo = 0; else { DR.combo++; DR.best = Math.max(DR.best, DR.combo); const st = KINDS[n.kind].stat, b = n.kind === DR.act.focus ? DRILL.focusBonus : 1; for (const k in st) DR.w[k] = (DR.w[k] || 0) + st[k] * pts * b; }
  $('dCombo').textContent = DR.combo >= 2 ? 'ต่อเนื่อง ' + DR.combo : '';
}
function drillPress(kind) {
  if (!DR || !DR.ready) return;
  const now = (performance.now() - DR.t0) / 1000, list = API.TARGETS[DR.act.drill].moves[kind]; if (!list) return; // a key for a button this drill has not got
  const n = DR.notes.find(x => !x.res && Math.abs(x.t - now) <= DRILL.late);
  const i = DR.seq[kind] || 0; DR.seq[kind] = i + 1; // jump had no counter: the strike went out empty and he never left the ground
  if (kind === 'guard') API.drillGuard(); else API.drillStrike(list[i % list.length]);
  const b = document.querySelector('[data-drill="' + kind + '"]'); if (b) { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); }
  if (!n) return;                                       // a free strike between calls: no score either way
  if (n.kind !== kind) { drillJudge(n, 'miss'); drillMsg('ผิดท่า', 'bad'); return; }
  const d = Math.abs(n.t - now), res = d <= DRILL.perfect ? 'perfect' : d <= DRILL.good ? 'good' : 'late';
  drillJudge(n, res); drillMsg(res === 'perfect' ? 'เป๊ะ!' : res === 'good' ? 'ดี' : n.t > now ? 'เร็วไป' : 'ช้าไป', res);
}
function drillTick() {
  if (!DR) return;
  const now = (performance.now() - DR.t0) / 1000, track = $('dNotes'); if (!track) return;
  const W = track.clientWidth, x0 = W * .2, speed = W * .8 / DRILL.ahead;
  let left = 0;
  for (const n of DR.notes) {
    // the partner's strike leaves so that it arrives on the beat; whether it lands depends on the cover-up by then
    if (n.move && !n.sent) { const m = MOVES[n.move], go = n.t - (m.fr[0][1] + m.fr[1][1]) * .8; if (now >= go) { n.sent = true; API.drillIncoming(n.move, () => !!n.res && n.res !== 'miss'); } }
    if (!n.res && now > n.t + DRILL.late) { drillJudge(n, 'miss'); drillMsg(n.move ? 'โดนเข้าไป' : n.kind === 'jump' ? 'สะดุดเชือก' : 'พลาด', 'bad'); if (n.move) DR.hits = (DR.hits || 0) + 1; if (n.kind === 'jump') API.drillTrip(); }
    if (!n.res) left++;
    const x = x0 + (n.t - now) * speed;
    n.el.style.display = x > W + 40 || x < -60 ? 'none' : ''; n.el.style.transform = 'translate(' + x.toFixed(1) + 'px,-50%) translateX(-50%)';
  }
  if (now < DRILL.lead - .6) { const c = Math.ceil(DRILL.lead - .6 - now); if ($('dMsg').textContent !== String(c)) drillMsg(String(c), ''); } else if ($('dMsg').textContent === '1') drillMsg('เริ่ม!', 'perfect');
  $('dLeft').textContent = 'เหลือ ' + left + ' ท่า';
  if (now > DR.notes[DR.notes.length - 1].t + .9) { drillEnd(false); return; }
  DR.raf = requestAnimationFrame(drillTick);
}
// abort = left the screen: nothing is spent
function drillEnd(abort) {
  const d = DR; if (!d) return;
  cancelAnimationFrame(d.raf); DR = null; const ui = $('drillUi'); if (ui) ui.remove(); API.drillStop(); tune();
  if (abort) return;
  const a = d.act, c = cap(), q = d.score / d.notes.length;
  const mul = q >= .85 ? 1.5 : q >= .6 ? 1.15 : q >= .3 ? .8 : .5, label = q >= .85 ? 'ยอดเยี่ยม' : q >= .6 ? 'ดี' : q >= .3 ? 'พอใช้' : 'ยังไม่เข้าจังหวะ';
  let sum = 0; for (const k in d.w) sum += d.w[k];
  if (!sum) { d.w = {}; a.stat.forEach(k => { d.w[k] = 1; }); sum = a.stat.length; }
  const parts = Object.keys(d.w).map(k => { const room = Math.max(.12, 1 - Math.pow(S.stats[k] / c, 2)), g = 2.4 * mul * (d.w[k] / sum) * room * (1 - S.fatigue / 160) * (1 + .1 * (S.gym - 1)) * boost(a), before = S.stats[k]; S.stats[k] = Math.min(c, S.stats[k] + Math.max(.02, g)); return [k, S.stats[k] - before]; })
    .filter(p => p[1] >= .05).sort((x, y) => y[1] - x[1]).map(p => STAT_TH[p[0]] + ' +' + p[1].toFixed(1));
  S.fatigue = clamp(S.fatigue + a.fat, 0, 100); S.slots--;
  let hurt = ''; if (a.id === 'spar' && Math.random() < .03 + (d.hits || 0) * .012 + S.fatigue / 500) { S.fatigue = clamp(S.fatigue + 18, 0, 100); hurt = ' · เจ็บเล็กน้อยจากการซ้อมคู่ ล้าเพิ่ม 18'; }
  const done = mission('train'), sour = S.fatigue >= 85 ? ' · ฝืนซ้อมตอนล้ามาก' + moodUp(-1) : '';
  view = {msg: a.th + ': ' + label + ' · เป๊ะ ' + d.n.perfect + ' ดี ' + d.n.good + ' คลาด ' + d.n.late + ' พลาด ' + d.n.miss + ' · ต่อเนื่องสูงสุด ' + d.best + ' · ' + parts.join(' · ') + (d.act.id === 'spar' ? ' · โดนเต็ม ๆ ' + (d.hits || 0) + ' ครั้ง' : '') + sour + hurt + (done ? ' · ' + done : '')};
  save(); setMode(false); render(); showMe();
}
function drillHtml() {
  const keys = Object.keys(KINDS).filter(k => API.TARGETS[DR.act.drill].moves[k]).sort((a, b) => (b === DR.act.focus && DR.act.drill === 'skip') - (a === DR.act.focus && DR.act.drill === 'skip')); // the jump button first
  return '<section class="gcard drillpad"><div class="dbtns' + (keys.length > 3 ? ' four' : '') + '">' + keys.map(k => '<button class="dbtn k-' + k + '" data-drill="' + k + '"><b>' + KINDS[k].th + '</b></button>').join('') + '</div>' +
    '<p class="hint">' + DR.act.th + ': กดปุ่มให้ตรงกับท่าที่ครูเรียก ตอนป้ายท่าเลื่อนมาถึงวงกลม · คีย์บอร์ด ' + keys.map(k => KINDS[k].key[0] === ' ' ? 'Space' : KINDS[k].key[0].toUpperCase()).join(' ') + (S.gym > 1 ? ' · ค่ายระดับ ' + S.gym + ' ครูเรียกเร็วขึ้น' : '') + '</p><button class="link" data-act="drillquit">เลิกซ้อมรอบนี้ (ไม่เสียแรงซ้อม)</button></section>';
}

function trainFail(a) {
  S.slots--; S.fatigue = clamp(S.fatigue + FAIL.fatigue, 0, 100);
  let msg = a.th + ': ซ้อมพลาด ร่างกายล้าเกินไป ไม่ได้ค่าพลัง' + moodUp(-1);
  if (Math.random() < FAIL.hurt) { const k = a.stat[0]; S.stats[k] = Math.max(20, S.stats[k] - .5); msg += ' และเจ็บเล็กน้อย ' + STAT_TH[k] + ' −0.5'; }
  mini = null; view = {msg, bad: true}; save(); render(); showMe();
}
// try on a look; anything not owned yet waits for a purchase
function setLook(field, value) {
  const look = Object.assign({}, pending ? pending.look : S.look); look[field] = value;
  const items = [], MAPS = {pattern: API.PATTERNS, head: API.HEADGEAR, hair: API.HAIR};
  Object.keys(LOOK_KIND).forEach(f => { const kind = LOOK_KIND[f], k = look[f]; if (k === 'none') return; if (!S.own[kind].includes(k) && !items.some(i => i.kind === kind && i.k === k)) { const map = MAPS[f] || API.COLORS; items.push({kind, k, price: PRICE[kind][k] || 0, th: Array.isArray(map[k]) ? map[k][0] : map[k]}); } });
  if (items.length) pending = {look, items}; else { pending = null; S.look = look; save(); }
  render(); showMe(...faceView(field));
}
// ---------- actions ----------
function trainResult(q) {
  const a = mini.act, c = cap(); let msg;
  if (a.id === 'rest') { S.fatigue = clamp(S.fatigue + a.fat - (S.staff.includes('massage') ? 10 : 0), 0, 100); msg = 'พักแล้ว ความล้าลดลง' + (Math.random() < .4 ? moodUp(1) : ''); }
  else if (a.id === 'fun') { S.fatigue = clamp(S.fatigue + a.fat, 0, 100); msg = 'ได้พักผ่อนหย่อนใจ' + moodUp(Math.random() < .33 ? 2 : 1); }
  else {
    const mul = q > .93 ? 1.5 : q > .6 ? 1.15 : .8, label = q > .93 ? 'ยอดเยี่ยม' : q > .6 ? 'ดี' : 'พอใช้';
    const parts = a.stat.map(k => { const room = Math.max(.12, 1 - Math.pow(S.stats[k] / c, 2)), g = 2.4 * mul * room * (1 - S.fatigue / 160) * (1 + .1 * (S.gym - 1)) * boost(a) * (a.stat.length > 1 ? .65 : 1); const before = S.stats[k]; S.stats[k] = Math.min(c, S.stats[k] + Math.max(.05, g)); return STAT_TH[k] + ' +' + (S.stats[k] - before).toFixed(1); });
    S.fatigue = clamp(S.fatigue + a.fat, 0, 100); msg = a.th + ': ' + label + ' · ' + parts.join(' · ') + (S.fatigue >= 85 ? ' · ฝืนซ้อมตอนล้ามาก' + moodUp(-1) : '');
    if (a.id === 'spar' && Math.random() < .06 + S.fatigue / 400) { S.fatigue = clamp(S.fatigue + 18, 0, 100); msg += ' · เจ็บเล็กน้อยจากการซ้อมคู่ ล้าเพิ่ม 18'; }
  }
  S.slots--; mini = null; const done = mission('train'); view = {msg: msg + (done ? ' · ' + done : '')}; save(); render();
}
const USE_BY_V = {tab: 1, train: 1, pick: 1, quick: 1, body: 1, style: 1, shop: 1, title: 1, fans: 1}; // counted per choice, not just per press
// an opponent chosen (v: l0-l2 the temple fair, r ranked, c rope-fist, t title, v rival, d defence, u tournament): the plan screen
function pickOpp(v, firstLoad) { const o = v === 'r' ? rankedOpp() : v === 'c' ? chuekOpp() : v === 't' ? titleOpp() : v === 'v' ? rivalOpp() : v === 'd' ? defenseOpp() : v === 'u' ? tourOpp() : localOpps().find(x => x.id === v); if (!o) return false; if (firstLoad && API.modelHere && !API.modelHere(o.body)) o.body = ['d', 'c', 'g'].find(b => b !== S.body && API.modelHere(b)) || o.body; /* the website brings most bodies in after the first load (build.mjs CORE_MODELS): a new player's first opponent is one already here */ F = {opp: o, seed: (S.seed + S.day * 101 + S.rec.w * 7 + S.rec.l * 13 + (v === 'r' ? 5 : v === 'c' ? 9 : v === 't' ? 11 : v === 'v' ? 15 : v === 'd' ? 17 : v === 'u' ? 19 + (S.tour ? S.tour.res.length * 3 : 0) : +v.slice(1))) >>> 0, plan: Object.assign({}, S.plan || PLAN_DEFAULT), phase: 'plan'}; setMode(false); render(); API.preview(Object.assign({fighter: o.body}, o.look), 'guard', o.venue); $('gBody').scrollIntoView({block: 'nearest'}); return true; }
// The fighter from the creation screen: the name in the box (filled in with a made-up one to begin with), the body, look
// and style chosen there (the defaults if nothing was touched). False, with the reason under the box, when the name will not do.
function createFighter() {
  const raw = $('gName') ? $('gName').value : draft.name, name = API.cleanName(raw);
  if (name.length < 2) { const m = $('gCreateMsg'), n = $('gName'); if (!m || !n) return false; m.textContent = hasBad(raw) ? 'ชื่อนี้มีคำไม่สุภาพ ตั้งชื่ออื่นนะครับ' : 'ใส่ชื่อนักมวยก่อน (อย่างน้อย 2 ตัวอักษร) ที่ช่องด้านบน'; m.className = 'bad'; n.classList.add('bad'); n.scrollIntoView({block: 'center', behavior: 'smooth'}); n.focus({preventScroll: true}); n.addEventListener('input', () => { n.classList.remove('bad'); m.textContent = ''; }, {once: true}); return false; }
  S = fix(newSave(name, draft.body, draft.style, draft.look)); useOpen(); save(); go('home'); vipSync(); newsPost([{k: 'new'}]); return true;
}
function onClick(e) {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const act = el.dataset.act, v = el.dataset.v;
  useCount('a', USE_BY_V[act] ? act + ':' + v : act === 'plan' ? 'plan:' + el.dataset.g + '=' + v : act === 'look' || act === 'dlook' ? act + ':' + el.dataset.f : act);
  if (act === 'tourjoin') { const t = +v, T = TOURS[t]; if (!tourOpen(t) || (S.tour && S.tour.champ == null && !S.tour.out)) return; if (S.money < T.fee) { view = {msg: 'ค่าสมัครไม่พอ ต้องมี ฿ ' + baht(T.fee)}; render(); return; } S.money -= T.fee; S.tour = tourMake(t); save(); render(); return; }
  if (act === 'tourclose') { S.tour = null; save(); render(); return; }
  if (act === 'tourwatch') { const [r, k] = v.split(':').map(Number), tr = S.tour, x = tr && tr.res[r] && tr.res[r][k]; if (!x) return; const A = tr.ents[x.a], B = tr.ents[x.b], T = TOURS[tr.t];
    const side = e => ({spec: {style: e.style, stats: e.stats, sp: (STYLES.find(s => s.id === e.style) || STYLES[0]).sp, spLv: oppSpLv(e.style, Math.min(4, tr.t), false)}, plan: OPP_PLAN[e.style] || PLAN_DEFAULT, look: e.look, body: e.body});
    watchMatch(null, {key: 'tour:' + x.seed, from: 'x', to: 'y', exh: true, e: Object.assign(side(A), {seed: x.seed, venue: T.venue}), a: Object.assign(side(B), {accept: true}), start: 0, fromName: A.name, toName: B.name, venue: T.venue, noDraw: true}); return; }
  if (act === 'autotrain') { const a = ACTS.find(x => x.id === v); if (!a || S.slots < 1) return; const r = autoTrain(a, coachFree(a) ? 'coach' : 'paid'); view = {msg: r, bad: /ไม่พอ|พลาด/.test(r)}; save(); render(); return; }
  if (act === 'autoday') { if (S.slots < 1) return; const r = autoDay(); view = {msg: r, bad: /ไม่พอ/.test(r) && !/: ดี/.test(r)}; save(); render(); return; }
  if (act === 'watch') { if (view && view.watch) view = null; else { if (DR) drillEnd(true); view = {watch: true}; } render(); window.scrollTo({top: 0, behavior: 'smooth'}); return; }
  if (act === 'exh') { watchMatch(null, exhibition()); return; }
  if (act === 'watchmore') { F = null; API.stop(); view = {watch: true}; setMode(false); render(); showMe(); if (CLOUD) loadBoard(); return; }
  if (act.startsWith('chat') && chatAct(act, v)) return;
  if (act === 'lang') { if (v !== getLang()) chooseLang(v); return; }
  if (act === 'news') { if (view && view.news) view = null; else { if (DR) drillEnd(true); view = {news: true}; } render(); $('gBody').scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
  if (act === 'hall') { view = view && view.hall ? null : {hall: true}; render(); window.scrollTo({top: 0, behavior: 'smooth'}); return; }
  if (act === 'settings') { if (view && view.settings) view = null; else { if (DR) drillEnd(true); view = {settings: true}; } render(); window.scrollTo({top: 0, behavior: 'smooth'}); return; }
  if (act === 'soundon') { API.sound.set(!API.sound.on); API.sound.test(); render(); return; }
  if (act === 'soundtest') { API.sound.test(); return; }
  if (act === 'setback') { view = null; render(); return; }
  if (act === 'body') { draft.body = v; if (noBeard(v)) draft.look.beard = 'none'; draft.name = $('gName').value; renderCreate(); previewDraft(); }
  else if (act === 'dlook') { if (!own(LOOK0, el.dataset.f) || (el.dataset.f === 'pattern' && !own(FREE_PATTERNS(), v))) return; draft.look[el.dataset.f] = v; draft.name = $('gName').value; renderCreate(); previewDraft(...faceView(el.dataset.f)); }
  else if (act === 'style') { draft.style = v; draft.name = $('gName').value; renderCreate(); }
  else if (act === 'create' || act === 'quickstart') { if (!createFighter()) return; useCount('a', act); /* counted now: before it there was no save to count in */ if (act === 'quickstart' && firstFightDue() && pickOpp('l0', true)) startFight(); }
  else if (act === 'tab') go(v);
  else if (act === 'daily') { const n = dailyDue(); if (!n) return; const p = dailyPrize(n); S.money += p[0]; S.fame += p[1]; S.daily = {last: realDay(), streak: n}; const u = unlockSpecials(); view = {note: 'รับรางวัลรายวัน วันที่ ' + n + ': ' + dailyWords(p) + (u ? ' · ' + u : '') + ' · ' + dailyTomorrow()}; save(); topBar(); render(); }
  else if (act === 'nextfight') { if (!ONBOARD.next || !F || F.live || S.fatigue >= 90) return; F = null; API.stop(); CH.seenAt = 0; if (!pickOpp('l' + nextLocal(), true)) { go('fight'); return; } startFight(); }
  else if (act === 'home') { const live = F && F.live; F = null; API.stop(); CH.seenAt = 0; go('home'); if (CLOUD) loadBoard(); if (!live && !S.vip && ++S.adFights % 3 === 0) MON.interstitial(); } // an advert between screens every third fight of his own, back at the camp (never around a match between players)
  else if (act === 'adr') adReward(v, el);
  else if (act === 'xfer') { if (!CLOUD || !CLOUD.acct) return; el.disabled = true; save(); pushCloud().then(() => CLOUD.acct.transferCode()).then(c => { view = Object.assign({settings: true}, c && c.code ? {code: c} : {acctNote: 'ขอรหัสไม่ได้ ลองใหม่อีกครั้ง'}); render(); }, () => { view = {settings: true, acctNote: 'ขอรหัสไม่ได้ ลองใหม่อีกครั้ง'}; render(); }); }
  else if (act === 'claim') { // a code from the old device: this browser becomes that player, and the page starts again with his fighter
    const inp = $('gCode'), code = inp ? inp.value.trim() : '', say = t => { const m = $('gClaimMsg'); if (m) { m.textContent = t; m.className = 'warn'; } else { view = Object.assign(view || {}, {acctNote: t}); render(); } };
    if (!CLOUD || !CLOUD.acct || code.length < 6) { say('ใส่รหัส 8 ตัวจากเครื่องเดิมก่อน'); return; }
    el.disabled = true; CLOUD.acct.claim(code).then(okc => { if (!okc) { el.disabled = false; say('รหัสไม่ถูกต้องหรือหมดอายุ ขอรหัสใหม่ที่เครื่องเดิม'); return; } try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* fine */ } location.reload(); }, () => { el.disabled = false; say('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
  }
  else if (act === 'feedback') {
    const box = $('gFb'), note = $('gFbNote'), text = box ? box.value.trim() : '', say = (t, bad) => { if (note) { note.textContent = t; note.className = bad ? 'warn' : 'hint'; } };
    if (text.length < 3) { say('เขียนสักหน่อยก่อนส่ง', 1); return; }
    el.disabled = true; say('กำลังส่ง…');
    fetch(API_BASE + '/log', {method: 'POST', body: JSON.stringify({ver: VER, msg: 'FEEDBACK ' + JSON.stringify({from: S ? S.name : '', day: S ? S.day : 0, rp: S ? S.rp : 0, id: CLOUD ? CLOUD.uid : '', scr: innerWidth + 'x' + innerHeight}) + ' ' + text.slice(0, 500)})})
      .then(r => { el.disabled = false; if (r.ok) { box.value = ''; say('ส่งแล้ว ขอบคุณครับ'); } else say('ส่งไม่ได้ ลองใหม่อีกครั้ง', 1); }, () => { el.disabled = false; say('ส่งไม่ได้ ลองใหม่อีกครั้ง', 1); });
  }
  else if (act === 'fresh') { try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* fine */ } if (CLOUD && CLOUD.acct) CLOUD.acct.forget(); location.reload(); }
  else if (act === 'delacct') {
    if (!CLOUD || !CLOUD.acct) return; if (!(view && view.delSure)) { view = Object.assign(view || {}, {settings: true, delSure: true}); render(); return; }
    el.disabled = true; CLOUD.acct.remove().then(okd => { if (!okd) { view = {settings: true, acctNote: 'ลบไม่ได้ ลองใหม่อีกครั้ง'}; render(); return; } try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* fine */ } location.reload(); }, () => { view = {settings: true, acctNote: 'ลบไม่ได้ ลองใหม่อีกครั้ง'}; render(); });
  }
  else if (act === 'vipbuy') { if (monBusy) return; monBusy = true; el.disabled = true; MON.purchase().then(ok => { monBusy = false; if (ok) vipOn(); view = Object.assign(view || {}, {vipNote: ok ? 'ซื้อแล้ว ขอบคุณที่สนับสนุนเกม' : 'ยังไม่ได้ซื้อ'}); render(); }); }
  else if (act === 'viprestore') vipSync(true);
  else if (act === 'vipsoon') { if (!S.vipAsk) { S.vipAsk = true; save(); siteLog('offer: camp owner pack pressed'); } render(); }
  else if (act === 'sleep') {
    const wage = S.staff.reduce((a, id) => a + STAFF.find(x => x.id === id).wage, 0), income = 40 + S.fame * 3; let note = 'เช้าวันใหม่ ได้ค่าสปอนเซอร์ ฿ ' + baht(income);
    S.day++; S.slots = slotsMax(); S.ranked = 2; S.chuek = 1; S.title = 1; S.rematch = 1;
    const walk = tourNewDay();
    if (S.belts.length && S.day > S.defendDue + DEFEND.grace) { const b = Math.max(...S.belts); S.belts = S.belts.filter(x => x !== b); S.defendDue = S.day + DEFEND.every; note = 'ไม่ได้ป้องกันแชมป์ตามกำหนด ถูกปลดจาก' + BELTS[b] + ' · ' + note; }
    S.fatigue = clamp(S.fatigue - NIGHT - (S.staff.includes('massage') ? 12 : 0) - (built('sauna') ? shopOf('sauna').night : 0), 0, 100); S.money += income; // a night's sleep and the day's sponsor money
    if (wage) { if (S.money >= wage) { S.money -= wage; note += ' · จ่ายค่าจ้างทีมงาน ฿ ' + baht(wage); } else { S.staff = []; note += ' · เงินไม่พอจ่ายค่าจ้าง ทีมงานลาออกทั้งหมด'; } } // sentences joined by ' · ': each is translated on its own (i18n.js)
    if (S.fatigue < 30 && S.mood < 2) note += ' · พักเต็มที่' + moodUp(1);
    if (built('shrine') && S.mood < 3) note += ' · ไหว้ศาลพ่อครู' + moodUp(1);
    if (walk) note += walk;
    save(); view = {note}; render(); topBar();
  }
  else if (act === 'staff') { const st = STAFF.find(x => x.id === v); if (S.staff.includes(v)) S.staff = S.staff.filter(k => k !== v); else { if (S.money < st.hire) { el.textContent = 'เงินไม่พอ ต้องมี ฿ ' + baht(st.hire); return; } S.money -= st.hire; S.staff.push(v); } save(); render(); }
  else if (act === 'look') setLook(el.dataset.f, v);
  else if (act === 'fans') { if (v === '' || fansOf(v)) { S.fans = v; save(); render(); } }
  else if (act === 'title') { const r = titlePick(v); if (r) { view = {shop: r.text, bad: !r.ok}; if (r.ok) { save(); if (CLOUD) presence(); } render(); topBar(); } }
  else if (act === 'shop') { const r = shopBuy(v); if (r) { view = {shop: r.text, bad: !r.ok}; if (r.ok) save(); render(); topBar(); } } // the note shows in the shop card, by the button pressed
  else if (act === 'gym') { const c = GYM_COST[S.gym]; if (S.money < c) { el.textContent = 'เงินไม่พอ ต้องมี ฿ ' + baht(c); return; } S.money -= c; S.gym++; save(); render(); }
  else if (act === 'reset') { if (resetArmed()) { resetAt = 0; try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* fine */ } if (CLOUD) { try { CLOUD.db.collection('data/users/' + CLOUD.uid).doc('save').delete().catch(() => {}); CLOUD.db.doc('board/' + CLOUD.uid).delete().catch(() => {}); } catch (err) { /* the next save overwrites it */ } } S = null; view = 'create'; setMode(false); render(); previewDraft(); } /* (the stored copy goes too, or the old fighter would come back on the next visit) */ else { resetAt = Date.now(); el.textContent = RESET_SURE; } }
  else if (act === 'train') { if (S.slots < 1) return; const a = ACTS.find(x => x.id === v); if (Math.random() * 100 < failPct(a)) { trainFail(a); return; } mini = {act: a, t0: performance.now()}; if ((a.id === 'run' || a.id === 'rest' || a.id === 'fun') && sceneStart(a)) return; if (a.id === 'rest' || a.id === 'fun') trainResult(1); else if (a.drill) drillStart(a); else render(); }
  else if (act === 'hit') { const ph = ((performance.now() - mini.t0) / 1100) % 2, x = ph < 1 ? ph : 2 - ph; trainResult(1 - Math.abs(x - .5) * 2); }
  else if (act === 'buy') { const cost = pending.items.reduce((a, i) => a + i.price, 0); if (S.money < cost) return; S.money -= cost; pending.items.forEach(i => { if (!S.own[i.kind].includes(i.k)) S.own[i.kind].push(i.k); }); S.look = pending.look; pending = null; save(); render(); showMe(); }
  else if (act === 'cancelbuy') { pending = null; render(); showMe(); }
  else if (act === 'pick') pickOpp(v);
  else if (act === 'firstfight') { if (!firstFightDue() || !pickOpp('l0', true)) return; startFight(); } // the new player's first bout: no plan screen, his corner's plan
  else if (act === 'backout') { F = null; go('fight'); }
  else if (act === 'chsend') { const b = board.find(x => x.id === v) || (el.dataset.n ? {name: API.cleanName(el.dataset.n)} : null), w = el.dataset.w || ($('chWhen') || {}).value || 'n30'; if (!b || !CLOUD) return; el.disabled = true; el.textContent = 'กำลังส่ง…'; sendChallenge(v, b.name, w).then(() => { view = {note: 'ส่งคำท้าถึง ' + b.name + ' แล้ว ' + (w === 'now' ? 'รอคำตอบ ' + QUICK_WAIT / 1000 + ' วินาที รับแล้วขึ้นเวทีใน ' + READY / 1000 + ' วินาที' : 'นัดขึ้นเวที ' + hm(whenTime(w) - CH.skew))}; topBar(); render(); }).catch(() => { el.textContent = 'ส่งไม่ได้ ลองใหม่'; el.disabled = false; }); }
  else if (act === 'chyes' || act === 'chno') { if (!CLOUD) return; el.disabled = true; answerChallenge(v, act === 'chyes').then(() => { topBar(); if (idle()) { view = {note: act === 'chyes' ? 'รับคำท้าแล้ว' : 'ปฏิเสธคำท้าแล้ว'}; render(); } }).catch(() => { el.disabled = false; }); }
  else if (act === 'chcancel') { if (!CLOUD) return; el.disabled = true; cancelChallenge(v).then(() => { topBar(); if (idle()) render(); }).catch(() => { el.disabled = false; }); }
  else if (act === 'chquit') quitMatch(v, el);
  else if (act === 'chquitno') { CH.quitAsk = null; topBar(); if (idle()) render(); }
  else if (act === 'chshare') { // a link that takes whoever opens it to this match (live when it is on, the replay after)
    const url = WEB + '/?watch=' + encodeURIComponent(v), done = () => { CH.shared = v; topBar(); if (idle()) render(); };
    if (navigator.share && !window.MuayDesktop) navigator.share({title: 'Muay Manager', text: inLang('มาดูมวยคู่นี้สดด้วยกัน'), url}).then(done, () => {}); else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => {});
  }
  else if (act === 'chwatch') watchMatch(v);
  else if (act === 'quick') { if (!F || !QUICK[v] || (F.live && !(F.rest && !F.rest.locked))) return; F.plan = Object.assign({}, F.plan, QUICK[v][1]); if (F.live) sendRoundPlan(); render(); } // a quick order leaves the follow-up order as it was
  else if (act === 'splearn') { const cost = SP_LEARN[Math.min(SP_LEARN.length - 1, Math.max(0, S.spOwn.length - 2))]; if (S.spOwn.includes(v) || !SPECIALS.includes(v) || S.money < cost) return; S.money -= cost; S.spOwn.push(v); view = {note: 'เรียนท่าไม้ตาย ' + MOVES[v].th + ' จากครูแล้ว'}; save(); topBar(); render(); }
  else if (act === 'spup') { const lv = spLv(v); if (!S.spOwn.includes(v) || lv >= SP_MAX || S.money < SP_UP[lv] || S.slots < 1) return; S.money -= SP_UP[lv]; S.slots--; S.spLv[v] = lv + 1; S.fatigue = clamp(S.fatigue + SP_UP_FAT, 0, 100); view = {note: 'ฝึก' + MOVES[v].th + 'ได้ขั้น ' + (lv + 1) + ' แล้ว'}; save(); topBar(); render(); }
  else if (act === 'sp') { if (!S.spOwn.includes(v)) return; if (S.sp.includes(v)) { if (S.sp.length > 1) S.sp = S.sp.filter(k => k !== v); } else { S.sp.push(v); if (S.sp.length > 2) S.sp.shift(); } save(); render(); }
  else if (act === 'plan') { if (F.live && !(F.rest && !F.rest.locked)) return; F.plan[el.dataset.g] = v; if (F.live) sendRoundPlan(); render(); }
  else if (act === 'startfight') startFight();
  else if (act === 'nobreak') { S.noBreak = !S.noBreak; save(); render(); }
  else if (act === 'resume') restGo();
  else if (act === 'resthold') { if (F && F.phase === 'break' && !F.live) { F.restHold = true; restStop(); render(); } }
  else if (act === 'speed2') { const b = document.getElementById('btnSpeed'); if (b) b.click(); } // the card redraws from that button's click (bootGame)
  else if (act === 'skip') { if (skipWait()) return; if (F && !F.live) { if (!skipLeft()) return; S.skip.n++; save(); } if (F) F.skipped = true; API.skip(); } // his own fights count against the day's skips (SKIP)
  else if (act === 'cupin' || act === 'cupout') {
    if (!CLOUD || !CLOUD.call) return; el.disabled = true;
    (act === 'cupin' ? CLOUD.call('/cup', 'POST', {name: S.name, body: S.body, look: S.look, spec: cupSpec(), plan: cleanPlan(S.plan), rp: S.rp}) : CLOUD.call('/cup', 'DELETE'))
      .then(j => { PC.note = !j ? 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง' : j.status === 409 ? 'ปิดรับสมัครแล้ว' : j.status !== 200 ? 'ทำรายการไม่ได้ ลองใหม่อีกครั้ง' : act === 'cupin' ? 'ลงชื่อแล้ว นักมวยชุดนี้จะขึ้นชกถ้าไม่ส่งใหม่' : 'ถอนชื่อแล้ว'; PC.at = 0; return cupLoad(); }).then(() => { if (tab === 'fight' && idle()) render(); });
  }
  else if (act === 'cupwatch') cupWatch(v);
  else if (act === 'cupclaim') cupClaim(v);
  else if (act === 'cheer') { if (sendCheer(v)) { document.querySelectorAll('.cheerb').forEach(b => { b.disabled = true; }); setTimeout(() => document.querySelectorAll('.cheerb').forEach(b => { b.disabled = false; }), CHEER_GAP); } }
  else if (act === 'sceneskip') { if (!SC) return; if (SC.a.id === 'run') { SC.ticks = Math.max(1, SC.ticks); SC.inZone = SC.ticks * .5; } sceneEnd(false); }
  else if (act === 'drillquit') { drillEnd(true); setMode(false); render(); showMe(); }
}
function onInput(e) {
  const el = e.target; if (!el.dataset || !(el.dataset.vol || el.dataset.bright)) return;
  if (el.dataset.bright) API.bright.set(el.value / 100); else API.sound.vol(el.dataset.vol, el.value / 100); const o = el.parentNode.querySelector('output'); if (o) o.textContent = el.value + '%';
}
function onChange(e) {
  const el = e.target;
  if (el.id === 'gdname') { const n = API.cleanName(el.value); if (n.length >= 2) { S.name = n; save(); topBar(); } else if (hasBad(el.value)) { el.classList.add('bad'); el.title = 'ชื่อนี้มีคำไม่สุภาพ'; el.addEventListener('input', () => { el.classList.remove('bad'); el.title = ''; }, {once: true}); } el.value = S.name; }
}

export function bootGame(api) {
  API = api; API.HOOK.onRoundBreak = onRoundBreak; API.HOOK.onOver = onOver;
  API.HOOK.onCeremony = w => { if (!F) return; const me = F.live ? F.me : 0; F.cer = w < 0 ? 'calm' : me >= 0 && w !== me ? 'lose' : 'win'; tune(); }; // the hand goes up: the winner's fanfare, or the long walk back
  window.addEventListener('keydown', e => { if (SC && !e.repeat) { const k = e.key === 'ArrowLeft' ? 'L' : e.key === 'ArrowRight' ? 'R' : e.key === ' ' ? 'pull' : ''; if (k) { e.preventDefault(); scenePress(k); } return; } if (!DR || e.repeat) return; const k = Object.keys(KINDS).find(x => KINDS[x].key.includes(e.key.toLowerCase())); if (k) { e.preventDefault(); drillPress(k); } });
  $('gBody').addEventListener('pointerdown', e => { const sc = e.target.closest('[data-scene]'); if (sc && SC) { e.preventDefault(); scenePress(sc.dataset.scene); return; } const el = e.target.closest('[data-drill]'); if (el && DR) { e.preventDefault(); drillPress(el.dataset.drill); } });
  const g = $('game'); g.addEventListener('click', onClick); $('gMatch').addEventListener('click', onClick); $('gBody').addEventListener('click', onClick);
  { const nw = $('gNews'); if (nw) { nw.addEventListener('click', onClick); $('gNewsRun').addEventListener('animationiteration', () => { if (NW.next != null) newsSet(NW.next); }); } } // a changed line waits for the run on screen to end
  $('gNav').addEventListener('click', onClick); $('gBody').addEventListener('change', onChange); $('gBody').addEventListener('input', onInput);
  chatBuild();
  { const sp = $('btnSpeed'); if (sp) sp.addEventListener('click', () => { if (F && !F.live && skipLocked()) render(); }); } // the card's own ×2 (skipLocked) follows the one under the picture
  const h = document.querySelector('.app h1'); if (h) { h.firstChild.textContent = 'MUAY '; h.querySelector('span').textContent = 'MANAGER'; h.insertAdjacentHTML('afterbegin', '<i class="ui logo" data-ui="logo" role="img" aria-label="MUAY MANAGER"></i>'); h.classList.add('glogo'); $('ver').textContent = PORTAL ? 'v' + VER : 'ต้นแบบ ' + VER; }
  window.GAME = {fightOpp: () => (F ? F.opp : null), skipLeft: () => (S ? skipLeft() : 0), chat: () => ({open: CT.open, on: CT.on, unread: chatUnread(), polled: CT.polled, items: chatShown().map(x => x.name + ': ' + x.msg)}), news: () => newsAll().map(x => x.tag + ': ' + x.html.replace(/<[^>]+>/g, '')), newsLoad, drill: () => DR, press: drillPress, save: () => S, scene: () => SC, scenePress, uid: () => (CLOUD ? CLOUD.uid : null), match: applyMatch, fight: () => F, cup: () => { const d = PC.data, c = d && d.next; return !c ? null : {k: c.k, phase: cupPhase(now()), age: Date.now() - PC.at, busy: PC.busy, entries: c.entries.length, cup: now() >= c.close ? cupOf(c) : null, prev: d.prev && d.prev.entries.length >= CUP_MIN ? cupOf(d.prev) : null}; }, rest: sec => { if (F && F.phase === 'break') F.restEnd = now() + sec * 1000; }, redraw: () => render()}; // for automated checks
  MON.price().then(pr => { monPrice = pr; if (pr && S && !F && !DR && !SC && tab === 'home' && view !== 'create') render(); }); if (S) vipSync(); // the store's price, and what it says is owned
  S = loadLocal(); setMode(false);
  if (S) { useOpen(); go('home'); } else { view = 'create'; render(); previewDraft(); }
  cloudInit();
}

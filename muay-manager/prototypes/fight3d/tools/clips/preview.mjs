// The short silent preview a games portal plays when a player hovers over the game's cover (CrazyGames: 15–20 s, no
// sound, no text of ours, no black bars; one in landscape 1920×1080 and one upright 1080×1620; docs/CRAZYGAMES.md).
// From the real game in English, the ring full screen: the busiest nine seconds of a fight, then the knockdown that
// ends it. The fight is the game's own ranked fight at the standard stadium; only its seed is chosen before it starts
// (the best knockout win out of a few thousand), as in gameplay.mjs. Drawn frame by frame on the virtual clock of clip-kit.mjs.
// needs:  server/server.mjs on --site with a throw-away database, and a current dist/site
// usage:  node tools/clips/preview.mjs --size 1920x1080 [--name preview-landscape] [--fps 30] [--tries 4000] [--site http://127.0.0.1:8788/]
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { clockScript, ROOT } from './clip-kit.mjs';
import { simulate } from '../../src/sim.js';
import { rate } from './find-fights.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const [PW, PH] = arg('size', '1920x1080').split('x').map(Number), W = PW / 2, H = PH / 2;
const NAME = arg('name', 'preview-' + PW + 'x' + PH), FPS = +arg('fps', 30), TRIES = +arg('tries', 4000), SITE = arg('site', 'http://127.0.0.1:8788/'), FIGHTER = arg('fighter', 'Red Tiger');
const A_SEC = 9, B_BEFORE = 5, B_AFTER = 4;
const OUT = ROOT + 'dist/clips/', FR = OUT + NAME + '-frames/'; rmSync(FR, {recursive: true, force: true}); mkdirSync(FR, {recursive: true});
const dt = 1000 / FPS, pad = i => String(i).padStart(5, '0'), t1 = Date.now(), say = (...a) => console.log(((Date.now() - t1) / 1000).toFixed(0).padStart(5) + 's', ...a);

let FIGHT = null;
function pickFight(cfg) {
  const plans = [[0, 1, 2].map(() => cfg.plans[0][0]), cfg.plans[1]]; let best = null;
  for (let s = 1; s <= TRIES; s++) {
    const f = simulate({seed: s, specs: JSON.parse(JSON.stringify(cfg.specs)), plans, rules: cfg.rules}); f.seed = s;
    const r = rate(f); if (!r || f.result.w !== 0) continue; // the player's fighter wins it by knockout
    if (!best || r.score > best.r.score) best = {r, f};
  }
  if (!best) throw new Error('no knockout win in ' + TRIES + ' fights');
  const ev = best.f.events, ko = ev.find(e => e.type === 'ko'), kd = ev.filter(e => e.type === 'kd' && e.on !== ko.by && e.t <= ko.t && e.t >= ko.t - 15).pop(), blowT = kd ? kd.t : ko.t;
  // the busiest stretch inside one round, well before the finish
  let a0 = null, top = -1; const cuts = ev.filter(e => e.type === 'phase' || e.type === 'kd').map(e => e.t);
  for (let a = 4; a + A_SEC <= blowT - B_BEFORE - 2; a += .5) {
    if (cuts.some(t => t >= a - 1 && t <= a + A_SEC + 1)) continue;
    const k = ev.filter(e => e.type === 'hit' && e.res === 'hit' && e.t >= a && e.t < a + A_SEC).reduce((s, e) => s + 1 + (e.sev || 0), 0);
    if (k > top) { top = k; a0 = a; }
  }
  FIGHT = {seed: best.f.seed, blowT, a0, how: best.f.result.how, round: best.f.result.round, move: best.r.moveTh};
  say(`fight: seed ${FIGHT.seed}, ${FIGHT.how} round ${FIGHT.round} by ${FIGHT.move}; the blow at ${blowT.toFixed(1)} s, the busy stretch from ${a0}`);
  return best.f.seed;
}

const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const context = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, locale: 'en-US'});
const page = await context.newPage(); const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.addInitScript(clockScript({len: 60, t0: Date.now()}));
await page.exposeFunction('__pickFight', cfg => pickFight(cfg));
const ev = js => page.evaluate(js), step = ms => ev(`__clip.step(${ms})`);
const until = async (js, sec) => { for (let t = 0; t < sec * 1000; t += 50) { if (await ev(js)) return true; await step(50); await page.waitForTimeout(15); } return false; };
const idle = async sec => { for (let t = 0; t < sec * 1000; t += 50) await step(50); };
const click = async sel => { const ok = await ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`); if (!ok) say('could not press', sel); return ok; };
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setDeviceMetricsOverride', {width: W, height: H, deviceScaleFactor: 2, mobile: false});
const grab = async () => Buffer.from((await cdp.send('Page.captureScreenshot', {format: 'jpeg', quality: 93, captureBeyondViewport: false})).data, 'base64');
let n = 0; const rec = async sec => { for (let i = 0, k = Math.round(sec * FPS); i < k; i++) { await step(dt); writeFileSync(FR + pad(n++) + '.jpg', await grab()); if (n % FPS === 0) process.stdout.write(`\r${(n / FPS).toFixed(0)} s recorded, ${((Date.now() - t1) / n).toFixed(0)} ms a frame   `); } };

await page.goto(SITE + (SITE.includes('?') ? '&' : '?') + 'lang=en', {timeout: 120000});
if (!await until("!!(window.MUAY && document.getElementById('gName') && document.fonts.status === 'loaded')", 120)) throw new Error('the game did not come up');
await idle(2);
await ev(`(() => { const api = window.MUAY, go = api.startFight; api.startFight = async function (cfg) { cfg.seed = await window.__pickFight({specs: cfg.specs, plans: cfg.plans, rules: cfg.rules || null}); return go.call(this, cfg); }; })()`);
await ev(`document.getElementById('gName').value = ${JSON.stringify(FIGHTER)}`); await click('[data-act=create]'); await idle(2.5);
if (!await ev('!!GAME.save()')) throw new Error('the fighter was not created');
// a fighter of the stadium league, who does not stop at the round breaks
await ev("(() => { const S = GAME.save(); S.rp = 1420; for (const k in S.stats) S.stats[k] = 62; S.fatigue = 0; S.noBreak = true; S.rec = {w: 14, l: 3, ko: 8}; })()");
await click('[data-act=tab][data-v=home]'); await idle(1); await click('[data-act=tab][data-v=fight]'); await idle(1.5); await click('[data-act=pick][data-v=r]'); await idle(2);
await click('.plan [data-act=plan][data-g=ag][data-v=attack]'); await idle(.5); await click('[data-act=startfight]');
for (let i = 0; i < 400 && !(FIGHT && await ev(`!!(window.LAB && LAB.fight && LAB.cfg.seed === ${FIGHT ? FIGHT.seed : -1})`)); i++) { await step(50); await page.waitForTimeout(150); }
if (!FIGHT || !await ev(`LAB.cfg.seed === ${FIGHT.seed}`)) throw new Error('the chosen fight is not the one playing');
if (!await ev("document.getElementById('arena').classList.contains('full')")) await ev("document.getElementById('btnFull').click()");
await ev("(() => { const st = document.createElement('style'); st.textContent = '#btnFull,#fps{opacity:0!important}'; document.head.appendChild(st); })()");
await idle(.5); say('fight on at', await ev('MUAY.venueNow()'));
if (FIGHT.a0 != null) { await ev(`LAB.seek(${FIGHT.a0})`); await idle(.2); await rec(A_SEC); }
await ev(`LAB.seek(${FIGHT.blowT - B_BEFORE})`); await idle(.2); await rec(B_BEFORE + B_AFTER);
console.log('');
await browser.close();
if (errs.length) say('page errors:', errs.slice(0, 3).join(' | '));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', FR + '%05d.jpg', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT + NAME + '.mp4']);
say(`${OUT}${NAME}.mp4 · ${(n / FPS).toFixed(1)} s · ${PW}×${PH} · no sound`);

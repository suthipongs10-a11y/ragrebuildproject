// The store edition (node tools/portal-pack.mjs --portal app --paid) the way the app shell runs it: the files served
// locally, a phone screen, and the game's server out of reach (no network). Checks: it comes up, a fighter is made and
// saved on the device, everything the camp owner pack gives is there (star, all colours), no advert button, nothing to
// buy, a fight starts, no page error.
// usage: node tools/portal-pack.mjs --portal app --paid && node tools/e2e/paid-app.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = new URL('../../', import.meta.url).pathname, DIR = ROOT + 'dist/app/', S = ROOT + 'dist/e2e/paid/'; mkdirSync(S, {recursive: true});
let bad = 0, n = 0; const ok = (c, what, got) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + what + (got !== undefined && got !== '' ? ' → ' + got : '')); return c; };
if (!readFileSync(DIR + 'index.html', 'utf8').includes('MUAY_PAID=1')) { console.log('dist/app is not the paid edition: pack it with --portal app --paid'); process.exit(1); }
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain'}, missing = [];
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = join(DIR, normalize(u === '/' ? 'index.html' : u.slice(1)));
  if (!f.startsWith(DIR) || !existsSync(f) || !statSync(f).isFile()) { missing.push(u); r.writeHead(404); r.end('no'); return; }
  r.writeHead(200, {'Content-Type': TYPES[extname(f)] || 'application/octet-stream'}); r.end(readFileSync(f));
});
await new Promise(res => srv.listen(8793, res));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const ctx = await browser.newContext({viewport: {width: 390, height: 760}, locale: 'th-TH'}), errs = [], outside = [];
await ctx.route(u => !u.href.startsWith('http://localhost:8793/'), r => { outside.push(r.request().url()); r.abort('internetdisconnected'); }); // no network
const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message));
const ev = js => page.evaluate(js), wait = ms => page.waitForTimeout(ms);
const click = async (sel, pause = 700) => { const r = await ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`); await wait(pause); return r; };
await page.goto('http://localhost:8793/');
ok(await page.waitForFunction("!!window.MUAY && !!document.getElementById('gName')", null, {timeout: 150000}).then(() => true, () => false), 'the game comes up with no network');
await ev(`document.getElementById('gName').value = 'ทดสอบแอป'`); await click('[data-act=create]', 3000);
ok(await ev('!!(GAME.save() && GAME.save().name)'), 'a fighter is made and kept on the device', await ev('GAME.save() && GAME.save().name'));
ok(await ev('GAME.save().vip === true'), 'the camp owner pack comes with the game');
ok(await ev('GAME.save().own.colors.length') >= 9, 'all colours unlocked', await ev('GAME.save().own.colors.length'));
await wait(1500); await page.screenshot({path: S + '1-camp.png'});
const txt = await ev("document.getElementById('gBody').innerText");
ok(!/ดูโฆษณา|แอปมือถือ|กู้คืนการซื้อ|แพ็กเจ้าของค่าย/.test(txt), 'no advert, nothing to buy, no word of the app pack');
ok(await ev('!!localStorage.getItem(Object.keys(localStorage).find(k => /muay/i.test(k)) || "x")'), 'the save is in local storage');
ok(await click('[data-act=firstfight]', 2000), 'the first fight button');
ok(await page.waitForFunction("!!document.querySelector('[data-act=skip]')", null, {timeout: 60000}).then(() => true, () => false), 'the fight starts in the ring');
await page.screenshot({path: S + '2-fight.png'});
await page.reload(); await page.waitForFunction("!!window.GAME && !!GAME.save()", null, {timeout: 150000}).catch(() => {});
ok(await ev('!!(GAME.save() && GAME.save().name === "ทดสอบแอป")'), 'the fighter is still there after the app is opened again');
ok(!missing.length, 'no file missing', missing.join(' '));
ok(!errs.length, 'no page error', errs.slice(0, 3).join(' | '));
console.log('requests that would go to the internet (blocked):', [...new Set(outside.map(u => new URL(u).host))].join(' ') || 'none');
console.log(bad ? `${bad} of ${n} FAILED` : `all ${n} ok`); await browser.close(); srv.close(); process.exit(bad ? 1 : 0);

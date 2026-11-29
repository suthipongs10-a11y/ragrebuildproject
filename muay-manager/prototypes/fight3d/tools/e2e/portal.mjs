// The portal build (tools/portal-pack.mjs, docs/CRAZYGAMES.md) the way a games portal shows it: the files served from a
// folder of the portal's own (so only relative paths work), inside a frame on another site, at the frame sizes
// CrazyGames lists (16:9 on a computer, upright on a phone). Checks what the portal asks for: it loads with no file
// missing, English by default, no full-screen button of its own, no chat, no invite link, no app pack, two columns with
// the whole ring in view on a computer, a fighter made and on the ranking, a fight that starts. Keeps a picture of each size.
// usage: node tools/portal-pack.mjs --web http://127.0.0.1:8788 && node tools/e2e/portal.mjs
//        (server/server.mjs on 8788 with a throw-away database; pack again with the real --web before uploading)
import { createRequire } from 'node:module';
import http from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = new URL('../../', import.meta.url).pathname, PORTAL = process.argv[2] || 'crazygames', DIR = ROOT + 'dist/' + PORTAL + '/', S = ROOT + 'dist/e2e/portal/'; mkdirSync(S, {recursive: true});
let bad = 0, n = 0; const ok = (c, what, got) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + what + (got !== undefined && got !== '' ? ' → ' + got : '')); return c; };
if (!readFileSync(DIR + 'index.html', 'utf8').includes('127.0.0.1:8788')) { console.log('this bundle talks to the real server: pack it with --web http://127.0.0.1:8788 for the test'); process.exit(1); }
// the portal's file server: the game lives under /games/muay/v1/, nothing at the root
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.txt': 'text/plain'}, BASE = '/games/muay/v1/', missing = [];
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/outer') { const p = new URLSearchParams(q.url.split('?')[1] || ''); r.writeHead(200, {'Content-Type': 'text/html'}); r.end(`<!doctype html><meta charset="utf-8"><body style="margin:0;background:#222"><iframe src="http://127.0.0.1:8792${BASE}index.html" width="${+p.get('w')}" height="${+p.get('h')}" allow="autoplay; fullscreen" frameborder="0"></iframe>`); return; }
  const f = u.startsWith(BASE) ? join(DIR, normalize(u.slice(BASE.length))) : null;
  if (!f || !f.startsWith(DIR) || !existsSync(f) || !statSync(f).isFile()) { missing.push(u); r.writeHead(404); r.end('no'); return; }
  r.writeHead(200, {'Content-Type': TYPES[extname(f)] || 'application/octet-stream'}); r.end(readFileSync(f));
});
await new Promise(res => srv.listen(8792, res));
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const SIZES = [[907, 510, 'wide'], [821, 462, 'wide'], [1216, 684, 'wide'], [1920, 1080, 'wide'], [390, 760, 'phone']];
const errs = []; let first = true;
for (const [w, h, kind] of SIZES) {
  const tag = w + '×' + h, page = await (await browser.newContext({viewport: {width: w, height: h}, locale: 'en-US'})).newPage();
  page.on('pageerror', e => errs.push(tag + ': ' + e.message));
  await page.goto(`http://localhost:8792/outer?w=${w}&h=${h}`);
  let game = null; for (let i = 0; i < 60 && !game; i++) { game = page.frames().find(f => f.url().includes(BASE)); if (!game) await page.waitForTimeout(250); }
  if (!ok(!!game && await game.waitForFunction("!!window.MUAY && !!document.getElementById('gName')", null, {timeout: 150000}).then(() => true, () => false), tag + ': the game comes up from the portal\'s folder')) { await page.context().close(); continue; }
  const ev = js => game.evaluate(js), wait = ms => page.waitForTimeout(ms), shot = name => page.screenshot({path: S + w + 'x' + h + '-' + name + '.png', timeout: 15000}).catch(() => {});
  const click = async (sel, pause = 700) => { const r = await ev(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (!b || b.disabled) return false; b.click(); return true; })()`); await wait(pause); return r; };
  await wait(1500); await shot('1-create');
  if (first) {
    ok(await ev('document.documentElement.lang') === 'en' && /Create your fighter/.test(await ev("document.getElementById('gBody').innerText")), 'English by default on a device that is not Thai', await ev('document.documentElement.lang'));
    ok(await ev("getComputedStyle(document.getElementById('btnFull')).display") === 'none', 'the game\'s own full-screen button is hidden');
  }
  await ev(`document.getElementById('gName').value = 'Portal ${w}'`); await click('[data-act=create]', 2500);
  await game.waitForFunction('!!(GAME.save() && GAME.uid())', null, {timeout: 60000}).catch(() => {});
  const BOX = `(() => { const r = document.getElementById('stage').getBoundingClientRect(), g = document.getElementById('gBody').getBoundingClientRect(); return {top: Math.round(r.top), bottom: Math.round(r.bottom), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), bodyLeft: Math.round(g.left), bodyW: Math.round(g.width), vh: innerHeight, sideways: document.documentElement.scrollWidth > innerWidth + 1}; })()`;
  let b = await ev(BOX); await shot('2-camp');
  if (kind === 'wide') ok(b.right <= b.bodyLeft && b.bottom <= b.vh && b.w >= 300 && b.bodyW >= 340, tag + ': two columns, the whole ring in view beside the menus', `ring ${b.w}×${b.h} to y ${b.bottom} of ${b.vh}, menus ${b.bodyW} wide`);
  else ok(b.w > w - 40, tag + ': one column on a phone', 'ring ' + b.w + ' wide');
  ok(!b.sideways, tag + ': nothing runs off the side');
  if (first) {
    const uid = await ev('GAME.uid()'); let line = null; for (let i = 0; i < 30 && !(line && line.data); i++) { line = await (await fetch('http://127.0.0.1:8788/api/db/board/' + uid)).json().catch(() => null); if (!(line && line.data)) await wait(500); }
    ok(!!(line && line.data), 'the fighter reaches the ranking on the game\'s server');
    ok(await ev('GAME.save().use.src') === PORTAL, 'the save says the player came from the portal', await ev('GAME.save().use.src'));
    await wait(3000);
    ok(await ev("document.getElementById('gChatBtn') ? document.getElementById('gChatBtn').hidden : true"), 'no chat button on a portal');
    ok(!/Camp Owner Pack|mobile app/.test(await ev("document.getElementById('gBody').innerText")), 'no word of the mobile app\'s pack');
    await click('[data-act=tab][data-v=fight]'); ok(!await ev("!!document.querySelector('[data-act=chshare]')"), 'no invite link');
    await click('[data-act=settings]'); const hrefs = await ev("[...document.querySelectorAll('#gBody a[href]')].map(a => a.href).join(' ')"); ok(/privacy-en\.html/.test(hrefs), 'the privacy policy opens the website\'s page', hrefs.slice(0, 120)); await click('[data-act=setback]');
  }
  // a fight: the plan screen, then the ring
  await click('[data-act=tab][data-v=train]'); await shot('3-train');
  await click('[data-act=tab][data-v=fight]'); await click('[data-act=pick][data-v=l0]', 1200); await shot('4-plan');
  await click('[data-act=startfight]', 0);
  const on = await game.waitForFunction("!!(window.LAB && LAB.fight && document.querySelector('.app.g-fight') && LAB.t > .2)", null, {timeout: 90000}).then(() => true, () => false);
  await wait(4000); b = await ev(BOX); await shot('5-fight');
  ok(on && (kind !== 'wide' || b.bottom <= b.vh), tag + ': a fight starts' + (kind === 'wide' ? ' and the whole ring is on screen' : ''), `ring ${b.w}×${b.h} to y ${b.bottom} of ${b.vh}`);
  first = false; await page.context().close();
}
ok(missing.length === 0, 'no file asked for that the portal does not have', missing.slice(0, 5).join(' '));
ok(errs.length === 0, 'no script errors', errs.slice(0, 3).join(' | '));
await browser.close(); srv.close();
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);

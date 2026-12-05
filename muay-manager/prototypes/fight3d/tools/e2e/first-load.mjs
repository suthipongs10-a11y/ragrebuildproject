// The website's first minute on a slow network (2.81; build.mjs, site/loader.html): the first load holds three bodies,
// the fight sounds, the menus and the level-1 camp; the rest comes in behind the game. Here the rest is held back for
// HOLD seconds, and a new player in English taps the quick start on the creation screen: he must be in a 3D fight with
// his own body and his opponent's before the rest has come. Then the rest comes, and a fighter of a body that was not in
// the first load (a returning player, an opponent) still loads. Also: the first load is under 8 MB, nothing fails.
// usage: node tools/e2e/first-load.mjs     (server/server.mjs on 8788 with a throw-away database, after node build.mjs)
import { createRequire } from 'node:module';
import { readFileSync, statSync, mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = new URL('../../', import.meta.url).pathname, SITE = 'http://127.0.0.1:8788/', HOLD = 25, S = ROOT + 'dist/e2e/'; mkdirSync(S, {recursive: true});
let bad = 0, n = 0; const ok = (c, what, got) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + what + (got !== undefined && got !== '' ? ' → ' + got : '')); return c; };
const page0 = readFileSync(ROOT + 'dist/site/index.html', 'utf8');
const A = JSON.parse(/"assets":"[^"]+"[^}]*}/.exec(page0) ? '{' + /("assets":"[^"]+"[^}]*)}/.exec(page0)[1] + '}' : '{}');
ok(!!A.more, 'the page names a second asset file', A.more);
const first = statSync(ROOT + 'dist/site' + A.assets).size + statSync(ROOT + 'dist/site' + A.app).size + statSync(ROOT + 'dist/site' + A.three).size;
ok(first < 8 * 1048576, 'the first load (assets, game, three.js) is under 8 MB', (first / 1048576).toFixed(1) + ' MB; the rest ' + (statSync(ROOT + 'dist/site' + A.more).size / 1048576).toFixed(1) + ' MB');
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await (await browser.newContext({viewport: {width: 390, height: 844}, locale: 'en-US'})).newPage(), errs = []; await page.addInitScript(() => { window.MUAY_SKIP_ANY = 1; });
page.on('pageerror', e => errs.push(e.message));
let moreAt = 0; const t0 = Date.now();
await page.route('**' + A.more, async r => { await new Promise(ok => setTimeout(ok, HOLD * 1000)); moreAt = Date.now(); await r.continue(); });
await page.goto(SITE + '?lang=en'); const ev = js => page.evaluate(js);
ok(await page.waitForFunction("!!window.MUAY && !!document.querySelector('[data-act=quickstart]')", null, {timeout: 120000}).then(() => true, () => false), 'the creation screen comes up with the quick start', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
ok(await ev("!!document.getElementById('model-c') && !!document.getElementById('model-d') && !document.getElementById('model-a') && !document.getElementById('voice-pack')"), 'only the first load is in the page yet (bodies c, d; no a, no commentator)');
const nm = await ev("document.getElementById('gName').value");
ok(nm.length >= 2 && !/[ก-๙]/.test(nm), 'the name box has a made-up name, in English letters', nm);
await page.screenshot({path: S + 'first-load-1-create.png'});
await ev("document.querySelector('[data-act=quickstart]').click()");
const on = await page.waitForFunction("!!(window.LAB && LAB.fight && LAB.t > .2 && document.querySelector('.app.g-fight'))", null, {timeout: 60000}).then(() => true, () => false);
ok(on && !moreAt, 'one tap: the first fight is on before the rest has come', ((Date.now() - t0) / 1000).toFixed(1) + ' s after opening');
await page.waitForTimeout(2500);
ok(await ev('LAB.modelOn'), 'with the 3D bodies, not the stand-in', await ev("GAME.save().body + ' v ' + (document.querySelector('.app') ? '' : '')"));
ok(await ev("GAME.save().rec.w + GAME.save().rec.l === 0 && !!GAME.save().name"), 'the fighter is made and saved', await ev('GAME.save().name'));
await page.screenshot({path: S + 'first-load-2-fight.png'});
ok(await page.waitForFunction("!!document.getElementById('model-a') && !!document.getElementById('voice-pack') && !!document.getElementById('act-art')", null, {timeout: (HOLD + 60) * 1000}).then(() => true, () => false), 'then the rest comes in behind (other bodies, commentator, pictures)', moreAt ? ((moreAt - t0) / 1000).toFixed(1) + ' s' : '');
// a body that was not in the first load: after the first fight, the next bout against a fighter of body 'h'
await ev("GAME.save().skip = null; (() => { const b = document.querySelector('#gBody [data-act=skip]'); if (b) b.click(); })()");
await page.waitForFunction("!!document.querySelector('#gBody [data-act=home]')", null, {timeout: 120000}).catch(() => {});
await ev("document.querySelector('#gBody [data-act=home]').click()"); await page.waitForTimeout(1200);
await ev("document.querySelector('[data-act=tab][data-v=fight]').click()"); await page.waitForTimeout(1000);
await ev("document.querySelector('[data-act=pick][data-v=l1]').click()"); await page.waitForTimeout(800);
await ev("GAME.fightOpp && (GAME.fightOpp().body = 'h')");
const seen = await ev('LAB.cfg ? LAB.cfg.seed : null'); await ev("document.querySelector('[data-act=startfight]').click()");
const on2 = await page.waitForFunction(`!!(window.LAB && LAB.fight && LAB.cfg.seed !== ${seen} && LAB.t > .2)`, null, {timeout: 60000}).then(() => true, () => false);
await page.waitForTimeout(2500);
ok(on2 && await ev('LAB.modelOn'), 'a bout against a body from the rest is in 3D too', await ev("GAME.fightOpp ? GAME.fightOpp().body : '?'"));
ok(!errs.length, 'no script errors', errs.slice(0, 3).join(' | '));
await browser.close();
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);

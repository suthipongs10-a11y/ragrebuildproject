// A new player's first minute (30 Nov 2026: half the new players left before their first fight, and every one who stayed
// had fought): on a phone and on a computer, in English, the camp right after creation offers the first fight at the top,
// in view without scrolling; one tap starts it with no plan screen; after it the card is gone and the guide is back.
// usage: node tools/e2e/first-fight.mjs      (build first; no server needed)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = new URL('../../', import.meta.url).pathname, S = ROOT + 'dist/e2e/', THREE = ROOT + 'node_modules/three/build/three.min.js'; mkdirSync(S, {recursive: true});
writeFileSync(S + 'page.html', '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}[hidden]{display:none!important}</style></head><body>' + readFileSync(ROOT + 'dist/muay-manager.html', 'utf8') + '</body></html>');
let bad = 0, n = 0; const ok = (c, what, got) => { n++; if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + what + (got !== undefined && got !== '' ? ' → ' + got : '')); return c; };
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
for (const [w, h, kind] of [[390, 844, 'phone'], [1280, 720, 'computer']]) {
  const page = await (await browser.newContext({viewport: {width: w, height: h}, locale: 'en-US'})).newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { window.__skipLockCheck = 1; }); // the first fights cannot be skipped (2.83): checked below
  await page.addInitScript({path: ROOT + 'tools/e2e/mockdb.js'});
  await page.addInitScript(() => { delete window.__mock.store['challenges/other1']; });
  await page.route('**/three.min.js', r => r.fulfill({path: THREE, contentType: 'application/javascript'}));
  await page.route('**/fonts.googleapis.com/**', r => r.abort());
  await page.route('http://lab.test/**', r => r.fulfill({path: S + 'page.html', contentType: 'text/html'}));
  await page.goto('http://lab.test/?lang=en'); await page.waitForFunction("!!window.MUAY && !!document.getElementById('gName')", null, {timeout: 60000}); await page.waitForTimeout(1500);
  const ev = js => page.evaluate(js);
  await ev("document.getElementById('gName').value = 'New Kid'; document.querySelector('[data-act=create]').click()"); await page.waitForTimeout(2500);
  const card = await ev("(() => { const b = document.querySelector('[data-act=firstfight]'); if (!b) return null; const r = b.getBoundingClientRect(), sec = b.closest('section'); return {inView: r.top >= 0 && r.bottom <= innerHeight, top: Math.round(r.top), first: sec === document.querySelector('#gBody section'), text: sec.innerText.replace(/\\s+/g, ' ').slice(0, 200)}; })()");
  ok(!!card, kind + ': the camp offers the first fight', card && card.text);
  ok(card && card.first, kind + ': it is the first card on the screen');
  ok(card && card.inView, kind + ': its button is in view without scrolling', card && 'top ' + card.top + ' of ' + h);
  ok(card && !/[\u0e01-\u0e3a\u0e40-\u0e5b]/.test(card.text), kind + ': in English');
  await page.screenshot({path: S + 'first-fight-' + kind + '-1-camp.png'});
  await ev("document.querySelector('[data-act=firstfight]').click()");
  const on = await page.waitForFunction("!!(window.LAB && LAB.fight && document.querySelector('.app.g-fight') && LAB.t > .2)", null, {timeout: 60000}).then(() => true, () => false);
  ok(on, kind + ': one tap and the fight is on (no plan screen)');
  ok(await ev("GAME.save().plan && GAME.save().plan.ag") === 'balanced', kind + ': with the corner\'s balanced plan');
  await page.waitForTimeout(2500); await page.screenshot({path: S + 'first-fight-' + kind + '-2-fight.png'});
  // 2.85: as in 2.81 the skip is open from the first bout, no countdown (SKIP.learn 0)
  const sk = await ev("(() => { const b = document.getElementById('gBody'), k = b.querySelector('[data-act=skip]'); return {open: !!k && !k.disabled, cd: !!b.querySelector('[data-skipcd]'), text: k ? k.innerText : ''}; })()");
  ok(sk.open && !sk.cd && /left today/.test(sk.text), kind + ': first fight: the skip is open at once, no countdown', JSON.stringify(sk));
  await ev("document.querySelector('#gBody [data-act=skip]').click()");
  await page.waitForFunction("!!document.querySelector('#gBody [data-act=home]')", null, {timeout: 120000}).catch(() => {});
  const rec = await ev("(() => { const r = GAME.save().rec; return r.w + r.l + (r.d || 0); })()");
  ok(rec === 1, kind + ': the fight is on his record', rec);
  ok(await ev("(GAME.save().use.a || {}).firstfight === 1"), kind + ': the first-fight tap is counted in the save');
  // the next-fight card and the daily reward (2.82) are off (ONBOARD in src/data.js)
  ok(!await ev("!!document.querySelector('#gBody [data-act=nextfight]')"), kind + ': the result has no next-fight card');
  await page.screenshot({path: S + 'first-fight-' + kind + '-3-result.png'});
  await ev("document.querySelector('#gBody [data-act=home]').click()"); await page.waitForTimeout(1500);
  ok(!await ev("!!document.querySelector('[data-act=daily]')") && !/Daily reward/.test(await ev("document.getElementById('gBody').innerText")), kind + ': the camp has no daily reward card');
  // play time reaches the save while he plays (USE_SAVE), not only when something else saves
  const s0 = await ev('GAME.save().use.secs'); await page.waitForTimeout(36000);
  const s1 = await ev('GAME.save().use.secs'); ok(s1 - s0 >= 30, kind + ': half a minute at the camp is half a minute more in the save', s0 + ' -> ' + s1);
  ok(!await ev("!!document.querySelector('[data-act=firstfight]')"), kind + ': after it the first-fight card is gone');
  ok(await ev("!!document.querySelector('[data-act=tab][data-v=train]')"), kind + ': the camp is back with its tabs');
  ok(!errs.length, kind + ': no script errors', errs.slice(0, 2).join(' | '));
  await page.context().close();
}
await browser.close();
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);

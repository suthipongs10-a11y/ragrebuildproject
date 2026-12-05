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
  // 2.84: in a new fighter's first three bouts the skip opens after 18 s of the fight's clock, counted down on the button;
  // a ×2 speed button stands beside it
  const lock = await ev("(() => { const b = document.getElementById('gBody'), k = b.querySelector('[data-act=skip]'), c = b.querySelector('[data-skipcd]'); return {skip: !!k, shut: !!k && k.disabled, cd: c ? +c.textContent : -1, fast: !!b.querySelector('[data-act=speed2]'), text: b.innerText.replace(/\\s+/g, ' ')}; })()");
  ok(lock.skip && lock.shut && lock.cd > 0 && lock.cd <= 18 && lock.fast, kind + ': first fight: the skip is shut with a countdown, a ×2 speed button beside it', JSON.stringify(lock).slice(0, 200));
  ok(/Skip to the result in \d+ seconds/.test(lock.text) && /Watch your fighter go to work/.test(lock.text), kind + ': and it says so in English');
  await ev("document.querySelector('#gBody [data-act=skip]').click()"); await page.waitForTimeout(400);
  ok(await ev("GAME.fight() && GAME.fight().phase === 'live' && !GAME.fight().skipped"), kind + ': pressing it early does nothing');
  await ev("document.querySelector('#gBody [data-act=speed2]').click()"); await page.waitForTimeout(300);
  ok(await ev("document.getElementById('btnSpeed').getAttribute('aria-pressed') === 'true' && /Speed ×2 · tap for normal/.test(document.querySelector('#gBody [data-act=speed2]').innerText)"), kind + ': the card\'s ×2 runs the fight fast and says so');
  await ev("document.getElementById('btnSpeed').click()"); await page.waitForTimeout(300);
  ok(await ev("document.getElementById('btnSpeed').getAttribute('aria-pressed') === 'false' && !/✓/.test(document.querySelector('#gBody [data-act=speed2]').innerText)"), kind + ': the ×2 under the picture and the card\'s agree');
  await ev("document.querySelector('#gBody [data-act=speed2]').click()");
  const open = await page.waitForFunction("(b => !!b && !b.disabled)(document.querySelector('#gBody [data-act=skip]'))", null, {timeout: 120000}).then(() => true, () => false); // the headless screen draws a few frames a second
  const at = await ev('LAB.t');
  ok(open && at >= 18 && at < 26, kind + ': the skip opens once 18 s of the fight have been seen', at);
  ok(await ev("/left today/.test(document.querySelector('#gBody [data-act=skip]').innerText) && !!document.querySelector('#gBody [data-act=speed2]')"), kind + ': as the usual skip button, the ×2 still beside it');
  await ev("GAME.save().skip = null"); await ev("(() => { const b = document.querySelector('#gBody [data-act=skip]'); if (b) b.click(); })()");
  await page.waitForFunction("!!document.querySelector('#gBody [data-act=home]')", null, {timeout: 120000}).catch(() => {});
  const rec = await ev("(() => { const r = GAME.save().rec; return r.w + r.l + (r.d || 0); })()");
  ok(rec === 1, kind + ': the fight is on his record', rec);
  const use = await ev('GAME.save().use'); ok(use.fps > 0 && use.secs >= 5, kind + ': how fast the fight ran here and the seconds played are in the save', use.fps + ' pictures a second, ' + use.secs + ' s');
  ok(await ev("(GAME.save().use.a || {}).firstfight === 1"), kind + ': the first-fight tap is counted in the save');
  // the result offers the next bout, one tap away (2.82)
  const nx = await ev("(() => { const b = document.querySelector('#gBody [data-act=nextfight]'); return b ? b.closest('section').innerText.replace(/\\s+/g, ' ').slice(0, 220) : null; })()");
  ok(!!nx && !/[\u0e01-\u0e3a\u0e40-\u0e5b]/.test(nx), kind + ': the result offers the next fight, in English', nx);
  ok(/Next signature move/.test(nx || ''), kind + ': with how far fame is from the next signature move');
  await page.screenshot({path: S + 'first-fight-' + kind + '-3-result.png'});
  await ev('window.MUAY_SKIP_ANY = 1'); // the rest of this check skips at once, as the other checks do
  const seen2 = await ev('LAB.cfg.seed'); await ev("document.querySelector('#gBody [data-act=nextfight]').click()");
  ok(await page.waitForFunction(`!!(window.LAB && LAB.fight && LAB.cfg.seed !== ${seen2} && LAB.t > .2 && document.querySelector('.app.g-fight'))`, null, {timeout: 60000}).then(() => true, () => false), kind + ': one tap and the second fight is on');
  await ev("GAME.save().skip = null"); await ev("(() => { const b = document.querySelector('#gBody [data-act=skip]'); if (b) b.click(); })()");
  await page.waitForFunction("!!document.querySelector('#gBody [data-act=home]')", null, {timeout: 120000}).catch(() => {});
  ok(await ev("(() => { const r = GAME.save().rec; return r.w + r.l + (r.d || 0); })()") === 2, kind + ': two fights on his record');
  await ev("document.querySelector('#gBody [data-act=home]').click()"); await page.waitForTimeout(1500);
  // the daily reward: today's at the camp, then tomorrow's promised; a day later the ladder's second step
  const dcard = await ev("(() => { const b = document.querySelector('[data-act=daily]'); return b ? b.closest('section').innerText.replace(/\\s+/g, ' ').slice(0, 200) : null; })()");
  ok(!!dcard && !/[\u0e01-\u0e3a\u0e40-\u0e5b]/.test(dcard), kind + ': the camp has today\'s daily reward, in English', dcard);
  const m0 = await ev('GAME.save().money'); await ev("document.querySelector('[data-act=daily]').click()"); await page.waitForTimeout(800);
  ok(await ev('GAME.save().money') - m0 === 300, kind + ': taking it pays day one\'s ฿ 300', await ev('GAME.save().money') - m0);
  const note = await ev("document.getElementById('gBody').innerText");
  ok(!await ev("!!document.querySelector('[data-act=daily]')") && /Come back tomorrow for ฿ 400 \(day 2\)/.test(note), kind + ': taken once a day, and tomorrow\'s is promised', (note.match(/Come back tomorrow[^\n]*/) || [''])[0]);
  await page.screenshot({path: S + 'first-fight-' + kind + '-4-daily.png'});
  await ev("(() => { const S = GAME.save(), t = new Date(); t.setDate(t.getDate() - 1); S.daily.last = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); })()");
  await ev("document.querySelector('[data-act=tab][data-v=train]').click()"); await page.waitForTimeout(400); await ev("document.querySelector('[data-act=tab][data-v=home]').click()"); await page.waitForTimeout(800);
  ok(/Take ฿ 400/.test(await ev("(document.querySelector('[data-act=daily]') || {}).textContent || ''")), kind + ': came back the next day: day two\'s ฿ 400');
  ok(!await ev("!!document.querySelector('[data-act=firstfight]')"), kind + ': after it the first-fight card is gone');
  ok(await ev("!!document.querySelector('[data-act=tab][data-v=train]')"), kind + ': the camp is back with its tabs');
  ok(!errs.length, kind + ': no script errors', errs.slice(0, 2).join(' | '));
  await page.context().close();
}
await browser.close();
console.log(bad ? `${bad} of ${n} checks FAILED` : `all ${n} checks passed`); process.exit(bad ? 1 : 0);

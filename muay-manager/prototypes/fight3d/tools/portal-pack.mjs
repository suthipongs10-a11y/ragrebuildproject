// The game as a guest on a games portal that hosts the files itself (CrazyGames: docs/CRAZYGAMES.md). Made from the
// website build (dist/site, node build.mjs), with what a portal asks for:
//  • every file referred to by a relative path (the portal serves the game from a folder of its own)
//  • the page says it is on a portal (MUAY_PORTAL: src/game.js PORTAL and src/i18n.js act on it: no invite link, no
//    chat, no app pack, no self-update, English unless the device is Thai or Chinese) and where the game's server is
//  • the portal's own full-screen button only (the game's is hidden), no text selection on a long press
//  • two columns (ring left, menus right) from 780 px wide: a portal's frame on a computer is 16:9 and about 820–1220 px
//  • the two recorded ring tracks (assets/music) taken out: no known source or licence (STATUS.md round 34), and a
//    portal earns from adverts; the game then plays its own pipe and drums
//  • nothing the portal has no use for (the site's version.json, manifest, icons, policy pages: the links go to the website)
// --paid: the store edition sold once (Google Play / App Store through the app shell in app/): MUAY_PAID, everything
//   unlocked, no adverts, nothing to buy (src/game.js PAID)
// usage: node tools/portal-pack.mjs [--portal crazygames] [--web https://muay.eggpact.com] [--paid]   → dist/<portal>/, dist/MuayManager-<portal>.zip
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const PAID = process.argv.includes('--paid');
const PORTAL = arg('portal', 'crazygames'), WEB = arg('web', 'https://muay.eggpact.com').replace(/\/$/, '');
if (!/^[a-z0-9]{2,24}$/.test(PORTAL)) throw new Error('--portal: lower-case letters and digits');
const SITE = ROOT + 'dist/site/', OUT = ROOT + 'dist/' + PORTAL + '/', ZIP = ROOT + 'dist/MuayManager-' + PORTAL + '.zip';
if (!existsSync(SITE + 'index.html')) throw new Error('no dist/site: run node build.mjs');
rmSync(OUT, {recursive: true, force: true}); mkdirSync(OUT + 'a', {recursive: true});
const must = (s, re, what) => { if (!re.test(s)) throw new Error('portal-pack: ' + what + ' not found in the page (did the site build change?)'); return s; };

let page = readFileSync(SITE + 'index.html', 'utf8');
// the files the page uses, and no others
const used = new Set([...page.matchAll(/\/a\/([0-9a-f]{16}\.[a-z0-9]+)/g)].map(m => m[1]));
// the assets file without the recorded ring music
// two of them since 2.81: the first load and the rest behind it (build.mjs); the music may be in either
const assetsName = (/"assets":"\/a\/([0-9a-f]{16}\.html)"/.exec(page) || [])[1]; if (!assetsName) throw new Error('portal-pack: no assets file named in the page');
const moreName = (/"more":"\/a\/([0-9a-f]{16}\.html)"/.exec(page) || [])[1];
const MUSIC_PACK = /<script type="application\/json" id="music-pack">[\s\S]*?<\/script>/;
let assets = readFileSync(SITE + 'a/' + assetsName, 'utf8'), more = moreName ? readFileSync(SITE + 'a/' + moreName, 'utf8') : '';
const had = MUSIC_PACK.test(assets) || MUSIC_PACK.test(more); assets = assets.replace(MUSIC_PACK, ''); more = more.replace(MUSIC_PACK, '');
for (const f of used) { if (f === assetsName) writeFileSync(OUT + 'a/' + f, assets); else if (f === moreName) writeFileSync(OUT + 'a/' + f, more); else cpSync(SITE + 'a/' + f, OUT + 'a/' + f); }
for (const f of readdirSync(SITE).filter(f => /^OFL-.*\.txt$/.test(f))) cpSync(SITE + f, OUT + f); // the typefaces' licences go with them

// relative paths
page = page.replace(/(["'(])\/a\/([0-9a-f]{16}\.[a-z0-9]+)/g, '$1a/$2');
page = page.replace(/"assetsSize":\d+/, '"assetsSize":' + Buffer.byteLength(assets)).replace(/"moreSize":\d+/, '"moreSize":' + Buffer.byteLength(more));
// the website's own head lines: its manifest, icons and preview picture
page = page.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '').replace(/<meta (property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\n?/g, '');
// English for the page's description; the portal shows its own
page = page.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Muay Manager: manage a Muay Thai fighter. Train, plan, and watch the fight in 3D.">');
// two columns from 780 px
page = must(page, /@media \(min-width:1000px\) and \(min-aspect-ratio:5\/4\)\{/, 'the two-column rule').replace(/@media \(min-width:1000px\) and \(min-aspect-ratio:5\/4\)\{/g, '@media (min-width:780px) and (min-aspect-ratio:5/4){');
// what the page is told before anything else runs
const boot = `<script>window.MUAY_PORTAL=${JSON.stringify(PORTAL)};window.MUAY_API=${JSON.stringify(WEB + '/api')};window.MUAY_WEB=${JSON.stringify(WEB)};${PAID ? 'window.MUAY_PAID=1;' : ''}document.documentElement.classList.add('portal');</script>
<style>.portal #btnFull{display:none!important}.portal body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.portal input,.portal textarea{-webkit-user-select:text;user-select:text}</style>
`;
page = must(page, /<meta charset="utf-8">\n/, 'the charset line').replace(/<meta charset="utf-8">\n/, m => m + boot);
if (/["'(]\/(a\/|[a-z-]+\.(json|png|jpg|webmanifest|html))/.test(page)) throw new Error('portal-pack: the page still has a path from the site root: ' + /["'(]\/(a\/|[a-z-]+\.(json|png|jpg|webmanifest|html))[^"')]*/.exec(page)[0]);
writeFileSync(OUT + 'index.html', page);

// sizes, as the portal counts them
const files = []; const walk = d => { for (const f of readdirSync(d)) { const p = d + f; if (statSync(p).isDirectory()) walk(p + '/'); else files.push([p.slice(OUT.length), statSync(p).size]); } }; walk(OUT);
const total = files.reduce((a, f) => a + f[1], 0), mb = n => (n / 1048576).toFixed(1) + ' MB';
rmSync(ZIP, {force: true}); execFileSync('zip', ['-q', '-r', '-9', ZIP, '.'], {cwd: OUT});
console.log(`${PORTAL}${PAID ? ' (paid)' : ''}: ${files.length} files, ${mb(total)} (limit without the portal's SDK 50 MB; 20 MB for its mobile home page) · zip ${mb(statSync(ZIP).size)}`);
console.log('  first load: page ' + mb(Buffer.byteLength(page)) + ' + assets ' + mb(Buffer.byteLength(assets)) + (more ? ' (the rest, ' + mb(Buffer.byteLength(more)) + ', behind it)' : '') + ' + game and three.js ' + mb(files.filter(f => f[0].endsWith('.js')).reduce((a, f) => a + f[1], 0)) + (had ? ' · recorded ring music taken out' : ''));
console.log('  →', OUT, '·', ZIP);

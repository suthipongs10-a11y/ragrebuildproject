// Bundles src/ into one self-contained page: dist/muay-fight-lab.html
// three.js itself is loaded from the CDN by the page and used as a global.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { FALLBACK, PRI } from './src/commentary.js';

const bundle = async entry => (await build({entryPoints: [entry], bundle: true, format: 'iife', minify: process.argv.includes('--min'), minifyWhitespace: true, minifySyntax: true, write: false, // spaces out, names kept: the claude.ai page has a 16 MB limit, and error reports still name the function target: 'es2019', legalComments: 'none',
  // loaders from the three package import 'three'; point that at the page's global THREE instead of a second copy
  plugins: [{name: 'three-global', setup(b) { b.onResolve({filter: /^three$/}, () => ({path: resolve('src/three-shim.cjs')})); }}]})).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const js = await bundle('src/main.js'), jsGame = await bundle('src/entry-game.js');
const html = readFileSync('src/page.html', 'utf8').replace('/*__APP__*/', () => js);
mkdirSync('dist', {recursive: true});
writeFileSync('dist/muay-fight-lab.html', html);
// Models are embedded in the page itself: the mobile app refuses requests for files published beside an artifact (403).
// Per model: glTF structure, gzip-compressed geometry (tangents dropped, weights, normals and texture coordinates
// quantised) and a 1280px texture: about 1.1 MB each, so twelve bodies fit under the page limit.
const models = [];
// the fighters (model-a … model-l), and the ring-card girl (model-girl)
const modelId = name => (name === 'cardgirl' ? 'girl' : name.slice(-1));
for (const name of readdirSync('assets').filter(f => /^(fighter-[a-z]|cardgirl)\.glb$/.test(f)).map(f => f.slice(0, -4)).sort()) {
  if (!existsSync(`assets/${name}-1k.jpg`)) continue;
  const glb = readFileSync(`assets/${name}.glb`), jsonLen = glb.readUInt32LE(12);
  const g = JSON.parse(glb.subarray(20, 20 + jsonLen).toString('utf8')), bin = glb.subarray(20 + jsonLen + 8);
  // the page supplies the texture itself, so the glTF carries geometry and skeleton only
  delete g.images; delete g.textures; delete g.samplers; delete g.animations;
  (g.materials || []).forEach(m => { if (m.pbrMetallicRoughness) delete m.pbrMetallicRoughness.baseColorTexture; delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; });
  // Smaller numbers for what does not need 32-bit floats: skin weights and texture coordinates as normalised integers,
  // normals as signed bytes (KHR_mesh_quantization). Positions stay as floats. Cuts the geometry by about 40%.
  const floats = acc => { const a = g.accessors[acc], v = g.bufferViews[a.bufferView], n = {VEC2: 2, VEC3: 3, VEC4: 4}[a.type], stride = v.byteStride || n * 4, base = (v.byteOffset || 0) + (a.byteOffset || 0), out = new Float32Array(a.count * n);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = bin.readFloatLE(base + i * stride + k * 4); return {a, n, out}; };
  const requant = (acc, type, Ctor, scale, pad) => { const {a, n, out} = floats(acc), w = n + (pad || 0), q = new Ctor(a.count * w);
    for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) q[i * w + k] = Math.round(Math.max(-1, Math.min(1, out[i * n + k])) * scale);
    g.bufferViews.push({buffer: 0, byteOffset: 0, byteLength: q.byteLength, _data: Buffer.from(q.buffer), ...(pad ? {byteStride: w * q.BYTES_PER_ELEMENT} : {})});
    a.bufferView = g.bufferViews.length - 1; a.byteOffset = 0; a.componentType = type; a.normalized = true; delete a.min; delete a.max; };
  g.meshes.forEach(m => m.primitives.forEach(p => {
    delete p.attributes.TANGENT;
    if (g.accessors[p.attributes.WEIGHTS_0].componentType === 5126) {
      const {a, out} = floats(p.attributes.WEIGHTS_0), q = new Uint8Array(a.count * 4);
      for (let i = 0; i < a.count; i++) { // bytes that still add up to 255, so the weights still add up to one
        let sum = 0, big = 0; for (let k = 0; k < 4; k++) sum += out[i * 4 + k];
        let used = 0; for (let k = 0; k < 4; k++) { const b = Math.round(out[i * 4 + k] / (sum || 1) * 255); q[i * 4 + k] = b; used += b; if (q[i * 4 + k] > q[i * 4 + big]) big = k; }
        q[i * 4 + big] += 255 - used;
      }
      g.bufferViews.push({buffer: 0, byteOffset: 0, byteLength: q.byteLength, _data: Buffer.from(q.buffer)});
      a.bufferView = g.bufferViews.length - 1; a.byteOffset = 0; a.componentType = 5121; a.normalized = true; delete a.min; delete a.max;
    }
    if (g.accessors[p.attributes.NORMAL].componentType === 5126) requant(p.attributes.NORMAL, 5120, Int8Array, 127, 1);
    const uv = floats(p.attributes.TEXCOORD_0).out; let inside = true; for (const x of uv) if (x < 0 || x > 1) { inside = false; break; }
    if (inside && g.accessors[p.attributes.TEXCOORD_0].componentType === 5126) requant(p.attributes.TEXCOORD_0, 5123, Uint16Array, 65535);
  }));
  g.extensionsUsed = [...new Set([...(g.extensionsUsed || []), 'KHR_mesh_quantization'])]; g.extensionsRequired = [...new Set([...(g.extensionsRequired || []), 'KHR_mesh_quantization'])];
  const usedAcc = new Set();
  g.meshes.forEach(m => m.primitives.forEach(p => { Object.values(p.attributes).forEach(a => usedAcc.add(a)); if (p.indices != null) usedAcc.add(p.indices); }));
  (g.skins || []).forEach(sk => { if (sk.inverseBindMatrices != null) usedAcc.add(sk.inverseBindMatrices); });
  const usedViews = new Set([...usedAcc].map(a => g.accessors[a].bufferView));
  const parts = []; let off = 0;
  g.bufferViews.forEach((v, i) => {
    if (!usedViews.has(i)) { v.byteOffset = 0; v.byteLength = 0; return; }
    const chunk = v._data || bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength), pad = (4 - (off % 4)) % 4; delete v._data;
    if (pad) { parts.push(Buffer.alloc(pad)); off += pad; }
    v.byteOffset = off; parts.push(chunk); off += chunk.length;
  });
  const packed = Buffer.concat(parts);
  g.buffers = [{byteLength: packed.length}];
  const data = {gltf: g, gz: gzipSync(packed, {level: 9}).toString('base64'), texture: 'data:image/jpeg;base64,' + readFileSync(`assets/${name}-1k.jpg`).toString('base64')};
  const text = JSON.stringify(data).replace(/<\//g, '<\\/');
  models.push(`<script type="application/json" id="model-${modelId(name)}">${text}</script>`);
  console.log(name, (text.length / 1024 / 1024).toFixed(2) + ' MB');
}
// Commentary, referee's count and crowd shouts (tools/tts-commentary.mjs): base64 MP3, grouped by line, in order
// and the fight sounds from free CC0 packs (tools/sfx-import.py), grouped by use
// and the background music (tools/music-import.sh)
// The commentary comes in two sizes: all of it for the website, and for the claude.ai page (which has a size limit) the
// count and the shouts whole plus the first lines of every call, round and round, until VOICE_LITE characters are spent.
// The calls that matter most (knockouts, knockdowns, the result) go in first; a call whose first line no longer fits is
// simply not spoken on that page (the commentary skips a line it has no recording of).
const VOICE_LITE = 480000, tag = (id, pack) => `<script type="application/json" id="${id}">${JSON.stringify(pack)}</script>`;
let voiceFull = '', voiceLite = '';
for (const [dir, id] of [['assets/voice', 'voice-pack'], ['assets/sfx', 'sfx-pack'], ['assets/music', 'music-pack']]) {
  if (!existsSync(dir)) continue;
  const pack = {};
  for (const f of readdirSync(dir).filter(f => f.endsWith('.mp3')).sort((a, b) => a.localeCompare(b, 'en', {numeric: true}))) {
    const [key] = f.slice(0, -4).split('-'); (pack[key] = pack[key] || []).push(readFileSync(dir + '/' + f).toString('base64'));
  }
  const text = tag(id, pack);
  console.log(id, Object.keys(pack).length, 'groups', (text.length / 1024 / 1024).toFixed(2) + ' MB');
  if (id !== 'voice-pack') { models.push(text); continue; }
  const lite = {}, whole = k => k === 'count' || k.startsWith('shout'); let used = 0, lines = 0, all = 0;
  for (const k of Object.keys(pack)) { all += pack[k].length; if (whole(k)) { lite[k] = pack[k]; used += pack[k].join('').length; } }
  // first the lines the game cannot do without (a key with nothing to borrow from), then the keys that could borrow, then second lines, ...
  const order = Object.keys(pack).filter(k => !whole(k)).sort((a, b) => (PRI[b] || 1) - (PRI[a] || 1)), plain = order.filter(k => !FALLBACK[k]), borrow = order.filter(k => FALLBACK[k]), left = [];
  for (let i = 0, any = true; any; i++) {
    any = false;
    for (const k of plain.concat(borrow)) if (pack[k][i]) { any = true; if (used + pack[k][i].length <= VOICE_LITE) { (lite[k] = lite[k] || []).push(pack[k][i]); used += pack[k][i].length; lines++; } else if (i === 0 && !FALLBACK[k]) left.push(k); }
  }
  voiceFull = text; voiceLite = tag(id, lite);
  if (left.length) console.log('not on the claude.ai page (no room):', left.join(', '));
  console.log('voice-pack for the claude.ai page:', lines, 'of', all - Object.keys(pack).filter(whole).reduce((n, k) => n + pack[k].length, 0), 'commentary lines,', (voiceLite.length / 1024 / 1024).toFixed(2) + ' MB');
}
// Drawn UI art for the game page (tools/ui-art-import.py): each image as a CSS variable and a [data-ui] rule, plus the
// layout that shows them (src/ui-art.css). The app icon is kept for the stores, not the page.
let uiStyle = '', uiImages = '', uiCss = ''; // images (big, rarely change) and their layout (small, often tweaked)
if (existsSync('assets/ui')) {
  const files = readdirSync('assets/ui').filter(f => f.endsWith('.webp') && f !== 'app-icon.webp').sort();
  const vars = files.map(f => `--ui-${f.slice(0, -5)}:url(data:image/webp;base64,${readFileSync('assets/ui/' + f).toString('base64')})`).join(';');
  const rules = files.map(f => `[data-ui="${f.slice(0, -5)}"]{background-image:var(--ui-${f.slice(0, -5)})}`).join('')
    // art marked .opt (drawn later than the rest) takes no room until its image is here
    + '.ui.opt{display:none}' + files.map(f => `.ui.opt[data-ui="${f.slice(0, -5)}"]{display:inline-block}`).join('');
  uiImages = `<style id="ui-art">:root{${vars}}${rules}</style>`; uiCss = `<style id="ui-art-layout">${readFileSync('src/ui-art.css', 'utf8')}</style>`;
  uiStyle = uiImages + uiCss;
  console.log('ui art', files.length, 'images', (uiStyle.length / 1024 / 1024).toFixed(2) + ' MB');
}
const withModels = readFileSync('dist/muay-fight-lab.html', 'utf8').replace('<!--__MODELS__-->', () => models.join('\n') + voiceLite);
// two pages from one source: the presentation lab, and the game (same viewer plus the game screens)
const page = withModels.replace('<!--G:top-->', '').replace('<!--G:body-->', '').replace('<!--G:end-->', '');
writeFileSync('dist/muay-fight-lab.html', page);
const gameBase = readFileSync('src/page.html', 'utf8').replace('<title>Muay Fight Lab 3D</title>', '<title>Muay Manager</title>')
  // the news ticker sits above everything else on the menu screens (game.js fills it and shows it)
  .replace('<div class="app">', '<div class="app"><button type="button" id="gNews" data-act="news" hidden aria-label="ข่าวจากทุกเวที เปิดอ่านเป็นรายการ"><span class="nw-h">ข่าว</span><span class="nw-win"><span id="gNewsRun"></span></span></button>')
  // two columns on a wide screen (page.html: .gcols): the ring and its buttons on the left, the rest on the right
  .replace('<!--G:top-->', '<div class="gcols"><div class="gleft">')
  .replace('<!--G:body-->', '</div><div class="gright"><div id="gMatch"></div><div id="game"><div class="gbar" id="gTop"></div></div><nav class="gnav" id="gNav" aria-label="เมนูเกม"></nav><div class="gbody" id="gBody"></div>')
  .replace('<!--G:end-->', '</div></div>');
const game = gameBase.replace('/*__APP__*/', () => jsGame).replace('<!--__MODELS__-->', () => models.join('\n') + voiceLite + uiStyle);
writeFileSync('dist/muay-manager.html', game);
// claude.ai refuses a page over 16 MiB
console.log('claude.ai page', (Buffer.byteLength(game) / 1048576).toFixed(2) + ' MB,', ((16 * 1048576 - Buffer.byteLength(game)) / 1024).toFixed(0) + ' KB under the limit');
// The single-file page is no longer published on claude.ai (the owner plays on the game's website, 18 Nov 2026): it is
// kept as the page the automated checks run on, so its size is only reported.
if (Buffer.byteLength(game) > 16 * 1048576 - 20000) console.log('note: dist/muay-manager.html is over the 16 MiB a claude.ai page may be (it is not published there any more)');
// the game as its own website (Cloudflare Pages, see docs/DEPLOY_CLOUDFLARE.md): a full document around the same page,
// plus the phone home-screen files from site/. The store behind it is functions/api.
const OG_IMAGE = 'https://muay-manager.pages.dev/og.jpg'; // an address that always answers (the project's own); a custom domain serves the same file
const head = '<!doctype html>\n<html lang="th">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
  + '<meta name="theme-color" content="#0E0F14">\n<meta name="description" content="Muay Manager เกมผู้จัดการค่ายมวยไทย ซ้อม แต่งตัว วางแผน แล้วดูนักมวยชกเองแบบ 3D ท้าชกเพื่อนได้">\n'
  // the card a chat or a feed shows for the link (site/og.jpg, made by tools/og-image.mjs); the picture's address must be a full one
  + '<meta property="og:type" content="website">\n<meta property="og:site_name" content="Muay Manager">\n<meta property="og:title" content="Muay Manager เกมผู้จัดการค่ายมวยไทย">\n'
  + '<meta property="og:description" content="ซ้อม แต่งตัว วางแผน แล้วดูนักมวยชกเองแบบ 3D ท้าชกเพื่อนได้ เล่นบนเบราว์เซอร์ได้เลย">\n'
  + '<meta property="og:image" content="' + OG_IMAGE + '">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n'
  + '<link rel="manifest" href="/manifest.webmanifest">\n<link rel="icon" href="/icon-192.png">\n<link rel="apple-touch-icon" href="/icon-192.png">\n<style>html,body{margin:0;background:#0e0f14}</style>\n';
// The site's page is small: the models, sounds and art (a/<hash>.html) and the game code (a/<hash>.js) are files of their
// own named by content, which the loading screen (site/loader.html) fetches and browsers keep, so an update costs
// only what changed.
rmSync('dist/site', {recursive: true, force: true}); mkdirSync('dist/site/a', {recursive: true});
const hash = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
// painted camps (tools/camp-art-import.py) only on the website: the claude.ai page has no room left under its size limit
let campArt = '', campArtMore = '';
if (existsSync('assets/camp')) {
  const pack = {}; for (const f of readdirSync('assets/camp').filter(f => /^camp-\d\.webp$/.test(f))) pack[f[5]] = 'data:image/webp;base64,' + readFileSync('assets/camp/' + f).toString('base64');
  if (Object.keys(pack).length) {
    // a new player's camp (level 1) comes with the first load; the camps he builds later come with the rest (camp-art-more)
    const first = {}, later = {}; for (const k in pack) (k === '1' ? first : later)[k] = pack[k];
    campArt = `<script type="application/json" id="camp-art">${JSON.stringify(first)}</script>`;
    campArtMore = Object.keys(later).length ? `<script type="application/json" id="camp-art-more">${JSON.stringify(later)}</script>` : '';
    console.log('camp art', Object.keys(pack).join(','), ((campArt.length + campArtMore.length) / 1048576).toFixed(2) + ' MB (website only)');
  }
}
// activity scenes (run, leisure, rest; docs/ACTIVITY_ART_BRIEF.md), website only as well
let actArt = '';
if (existsSync('assets/acts')) {
  const pack = {}; for (const f of readdirSync('assets/acts').filter(f => f.endsWith('.webp'))) pack[f.slice(0, -5)] = 'data:image/webp;base64,' + readFileSync('assets/acts/' + f).toString('base64');
  if (Object.keys(pack).length) { actArt = `<script type="application/json" id="act-art">${JSON.stringify(pack)}</script>`; console.log('activity art', Object.keys(pack).length, (actArt.length / 1048576).toFixed(2) + ' MB (website only)'); }
}
// The typefaces (tools/fonts-local.mjs, SIL Open Font License: the licences go along) and three.js are the site's own
// files: the website asks nothing of Google or a CDN, and the computer app (desktop/) works with no network.
let fontCss = '';
if (existsSync('assets/fonts/fonts.json')) {
  for (const f of JSON.parse(readFileSync('assets/fonts/fonts.json', 'utf8'))) {
    const b = readFileSync('assets/fonts/' + f.file), name = 'a/' + hash(b) + '.woff2'; writeFileSync('dist/site/' + name, b);
    fontCss += `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:${f.weight};font-display:swap;src:url(/${name}) format('woff2');unicode-range:${f.range}}\n`;
  }
  for (const f of readdirSync('assets/fonts').filter(f => f.endsWith('.txt'))) writeFileSync('dist/site/' + f, readFileSync('assets/fonts/' + f));
}
const FONT_LINK = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/[^"]*">\n?/;
const fontTag = fontCss ? '<style>\n' + fontCss + '</style>\n' : null;
// Two asset files (1 Dec 2026: of a day's CrazyGames visitors three in four left before their fighter was made, most on
// phones and slow networks, with 23 MB to load first). The first load holds what a new player sees in his first minute:
// the bodies of the creation screen and of his first fight and its referee (CORE_MODELS; src/game.js keeps the first
// opponent to them), the fight sounds, the drawn menus and the level-1 camp. The rest (the other bodies, the ring-card
// girl, the commentator, the ring music, the other camps, the activity pictures) comes in behind it while he plays
// (site/loader.html sets window.MUAY_MORE; whatever reads one of them waits for it or picks it up on 'muay-more').
const CORE_MODELS = ['c', 'd', 'g'];
const firstLoad = t => { const m = /id="model-([a-z]+)"/.exec(t); return m ? CORE_MODELS.includes(m[1]) : /id="sfx-pack"/.test(t); };
const assetsHtml = models.filter(firstLoad).join('\n') + uiImages + campArt, moreHtml = models.filter(t => !firstLoad(t)).join('\n') + voiceFull + campArtMore + actArt;
const assetsName = 'a/' + hash(assetsHtml) + '.html', moreName = 'a/' + hash(moreHtml) + '.html', appName = 'a/' + hash(jsGame) + '.js';
writeFileSync('dist/site/' + assetsName, assetsHtml); writeFileSync('dist/site/' + moreName, moreHtml); writeFileSync('dist/site/' + appName, jsGame);
const THREE_TAG = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js"></script>';
const threeVer = THREE_TAG.match(/three\.js\/([\d.]+)\//)[1], threeJs = readFileSync('node_modules/three/build/three.min.js'), threeName = 'a/' + hash(threeJs) + '.js';
if (JSON.parse(readFileSync('node_modules/three/package.json', 'utf8')).version !== threeVer) throw new Error('node_modules/three is not ' + threeVer + ' (the version the game is written for): npm ci');
writeFileSync('dist/site/' + threeName, threeJs);
const siteAssets = {assets: '/' + assetsName, more: '/' + moreName, app: '/' + appName, three: '/' + threeName,
  assetsSize: Buffer.byteLength(assetsHtml), moreSize: Buffer.byteLength(moreHtml), appSize: Buffer.byteLength(jsGame), assetsGz: gzipSync(assetsHtml + jsGame + threeJs).length};
const appBlock = THREE_TAG + '\n<script>\n/*__APP__*/\n</script>';
if (!gameBase.includes(appBlock)) throw new Error('page.html: three.js tag and app script block not found');
const loader = readFileSync('site/loader.html', 'utf8').replace('/*__SITE_ASSETS__*/null', () => JSON.stringify(siteAssets));
// scene music (tools/scene-music-import.mjs), website only: each piece is a file of its own named by content, listed in
// the page and fetched the first time its scene comes up, so the game opens no slower for it
let sceneTag = '';
if (existsSync('assets/scene-music/tracks.json')) {
  const list = JSON.parse(readFileSync('assets/scene-music/tracks.json', 'utf8')); let bytes = 0;
  for (const k of Object.keys(list)) { const b = readFileSync(`assets/scene-music/${k}.mp3`), name = 'a/' + createHash('sha256').update(b).digest('hex').slice(0, 16) + '.mp3'; writeFileSync('dist/site/' + name, b); list[k].url = '/' + name; bytes += b.length; }
  sceneTag = `<script type="application/json" id="scene-music">${JSON.stringify(list)}</script>`;
  console.log('scene music', Object.keys(list).join(','), (bytes / 1048576).toFixed(2) + ' MB (website only, fetched when needed)');
}
// the commentator in another language (tools/tts-commentary.mjs --lang en|zh), website only: one file per language, named
// by content and fetched only by a game shown in that language (src/audio.js loadVoice); the referee's count and the
// crowd stay the Thai ones in the page
{ const langs = {};
  for (const l of ['en', 'zh']) {
    const dir = 'assets/voice-' + l; if (!existsSync(dir)) continue; const pack = {};
    for (const f of readdirSync(dir).filter(f => f.endsWith('.mp3')).sort((a, b) => a.localeCompare(b, 'en', {numeric: true}))) { const [key] = f.slice(0, -4).split('-'); (pack[key] = pack[key] || []).push(readFileSync(dir + '/' + f).toString('base64')); }
    const b = Buffer.from(JSON.stringify(pack)), name = 'a/' + createHash('sha256').update(b).digest('hex').slice(0, 16) + '.json'; writeFileSync('dist/site/' + name, b); langs[l] = '/' + name;
    console.log('voice', l, Object.keys(pack).length, 'keys', (b.length / 1048576).toFixed(2) + ' MB (website only, fetched in that language)');
  }
  if (Object.keys(langs).length) sceneTag += `<script type="application/json" id="voice-langs">${JSON.stringify(langs)}</script>`;
}
const shell = gameBase.replace('<!--__MODELS__-->', () => uiCss + sceneTag).replace(appBlock, () => loader).replace(FONT_LINK, m => fontTag || m);
if (fontTag && FONT_LINK.test(shell)) throw new Error('the site page still asks Google Fonts');
writeFileSync('dist/site/index.html', head + shell + '\n</html>\n');
// the build now on the server: an open game asks for this and loads the new page when its own number is lower
{ const v = /const VER = '([^']+)', BUILD = (\d+);/.exec(readFileSync('src/game.js', 'utf8')); if (!v) throw new Error('src/game.js has no VER / BUILD line'); writeFileSync('dist/site/version.json', JSON.stringify({build: +v[2], ver: v[1]}) + '\n'); }
for (const f of readdirSync('site')) if (f !== 'loader.html') {
  const b = readFileSync('site/' + f); // the policy pages in the game's typefaces too
  writeFileSync('dist/site/' + f, fontTag && f.endsWith('.html') ? b.toString('utf8').replace('</head>', () => fontTag + '</head>') : b);
}
console.log('site: first load', assetsName, (siteAssets.assetsSize / 1048576).toFixed(2) + ' MB, then', moreName, (siteAssets.moreSize / 1048576).toFixed(2) + ' MB behind it');
console.log('site: index.html', (shell.length / 1024).toFixed(0) + ' KB,', assetsName, (siteAssets.assetsSize / 1048576).toFixed(2) + ' MB,', appName, (siteAssets.appSize / 1024).toFixed(0) + ' KB, download ~' + (siteAssets.assetsGz / 1048576).toFixed(1) + ' MB gzip');
console.log('dist/muay-fight-lab.html with models', (page.length / 1024 / 1024).toFixed(2) + ' MB, dist/muay-manager.html', (game.length / 1024 / 1024).toFixed(2) + ' MB (limit 16)');

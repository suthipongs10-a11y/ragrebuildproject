// The catalogs against the texts the game really showed (dist/e2e/corpus-*.json, gathered by the play-through tests run
// with UI_LANG=en; tools/e2e/corpus.mjs): a text with no line, and a line that still shows Thai (a slot kept as it is).
// A player's own name in Thai is the one fair case of the second kind. No browser: run it after every catalog edit.
// usage: node tools/i18n-corpus.mjs [en|zh] [--all]      (exit 1 when a text has no line)
import { readdirSync, readFileSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url).pathname, E = ROOT + 'dist/e2e/', lang = process.argv.slice(2).find(a => !a.startsWith('--')) || 'en';
const { useCatalog, tr } = await import(ROOT + 'src/i18n.js'), { NAMES } = await import(ROOT + 'src/lang/en-names.js');
useCatalog(lang, JSON.parse(readFileSync(ROOT + 'src/lang/' + lang + '.json', 'utf8')), NAMES);
const TH = /[ก-ฺเ-๛]/, texts = new Map();
for (const f of readdirSync(E).filter(f => /^corpus-.*\.json$/.test(f))) for (const t of JSON.parse(readFileSync(E + f, 'utf8'))) if (!texts.has(t)) texts.set(t, f.slice(7, -5));
let miss = 0, left = 0;
for (const [t, run] of texts) { const out = tr(t); if (out == null) { miss++; console.log('MISS ' + run.padEnd(10) + t); } else if (TH.test(out)) { left++; console.log('LEFT ' + run.padEnd(10) + t + '  =>  ' + out); } }
console.log(`${lang}: ${texts.size} texts seen · ${miss} without a line · ${left} still showing Thai`);
process.exit(miss ? 1 : 0);

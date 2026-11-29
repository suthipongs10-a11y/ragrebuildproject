// Every Thai text the game put on screen during a test run in another language (UI_LANG=en), kept as it was written:
// src/i18n.js tells window.__i18nSeen each one it meets. The texts of a run land in dist/e2e/corpus-<run>.json, and
// tools/i18n-corpus.mjs then checks any language's catalog against them without playing again.
// usage in a test:  await hear(page);  …play…  keepCorpus('cup');
import { mkdirSync, writeFileSync } from 'node:fs';
const DIR = new URL('../../dist/e2e/', import.meta.url).pathname, seen = new Set();
export async function hear(page) { await page.exposeFunction('__i18nSeen', t => { seen.add(t); }); }
export function keepCorpus(name) { mkdirSync(DIR, {recursive: true}); writeFileSync(DIR + 'corpus-' + name + '.json', JSON.stringify([...seen])); console.log(seen.size + ' Thai texts seen, kept in dist/e2e/corpus-' + name + '.json'); }

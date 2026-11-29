// Translator hand-off. `npm run i18n:export` writes one CSV with every string;
// `npm run i18n:import <file.csv>` reads translated columns back into the locale files.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LOCALE, LOCALES } from '../src/data/locales';

const csvPath = fileURLToPath(new URL('../docs/i18n/strings.csv', import.meta.url));
const localeFile = (id: string): string => fileURLToPath(new URL(`../src/data/locales/${id}.json`, import.meta.url));
const quote = (cell: string): string => `"${cell.replace(/"/g, '""').replace(/\n/g, '\\n')}"`;

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch !== '\r') cell += ch;
  }
  if (cell !== '' || row.length > 0) rows.push([...row, cell]);
  return rows;
}

const [, , command, file] = process.argv;
const reference = LOCALES.find((l) => l.id === DEFAULT_LOCALE);
if (!reference) throw new Error('no reference locale');

if (command === 'export') {
  const header = ['key', 'placeholders', ...LOCALES.map((l) => l.id)];
  const lines = [header.join(',')];
  for (const [key, english] of Object.entries(reference.table)) {
    // Listing the placeholders tells the translator what must be kept as-is.
    const placeholders = [...english.matchAll(/\{(\w+)\}/g)].map((m) => `{${m[1]}}`).join(' ');
    lines.push([quote(key), quote(placeholders), ...LOCALES.map((l) => quote(l.table[key] ?? ''))].join(','));
  }
  writeFileSync(csvPath, `${lines.join('\n')}\n`);
  console.log(`${Object.keys(reference.table).length} strings x ${LOCALES.length} languages -> docs/i18n/strings.csv`);
} else if (command === 'import' && file) {
  // Spreadsheet exports often start with a byte-order mark.
  const raw = readFileSync(file, 'utf8');
  const [header, ...rows] = parseCsv(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
  if (!header) throw new Error('empty CSV');
  for (const id of header.slice(2)) {
    if (id === DEFAULT_LOCALE) continue;
    const column = header.indexOf(id);
    const table: Record<string, string> = {};
    const problems: string[] = [];
    for (const row of rows) {
      const key = row[0] ?? '';
      const english = reference.table[key];
      const text = (row[column] ?? '').replace(/\\n/g, '\n');
      if (english === undefined || text === '') continue;
      const need = [...english.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
      const got = [...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
      if (need !== got) problems.push(`${key}: placeholders ${got || 'none'} should be ${need || 'none'}`);
      table[key] = text;
    }
    if (problems.length > 0) {
      console.error(`${id}: not imported, ${problems.length} placeholder problems:\n  ${problems.slice(0, 20).join('\n  ')}`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(localeFile(id), `${JSON.stringify(table, null, 2)}\n`);
    console.log(`${id}: ${Object.keys(table).length}/${Object.keys(reference.table).length} strings written`);
  }
} else {
  console.error('usage: tsx tools/i18n.ts export | import <file.csv>');
  process.exitCode = 1;
}

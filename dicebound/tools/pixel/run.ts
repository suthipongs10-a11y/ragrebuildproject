/**
 * `npm run pixel`: draws the pixel-art prototype (knight t1/t2 paper-doll layers, sand wolf) into assets/pixel/.
 * `npm run pixel -- --contact <dir>` also writes contact_sheet.png there for review.
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildPixelSet } from './build';
import { contactSheet } from './contact';

const OUT = path.join(import.meta.dirname, '../../assets/pixel');

async function main(): Promise<void> {
  const set = buildPixelSet();
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  for (const [file, canvas] of set.sheets) writeFileSync(path.join(OUT, file), await canvas.png());
  writeFileSync(path.join(OUT, 'pixel.json'), `${JSON.stringify(set.meta, null, 2)}\n`);
  console.log(`pixel: ${set.sheets.size} sheets -> assets/pixel/`);
  const at = process.argv.indexOf('--contact');
  const dir = at >= 0 ? process.argv[at + 1] : undefined;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'contact_sheet.png'), await contactSheet(set));
    console.log(`pixel: contact sheet -> ${dir}`);
  }
}

void main();

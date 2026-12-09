/**
 * Measures how tall the visible (opaque) part of every fighter's idle frame is, in frame pixels, and writes it to
 * `src/game/anim/spriteHeights.json`. The battle scales each fighter from this to a target on-screen height
 * (`anim/sizeTuning.ts`), because the art's cells (256 / 320 / 512) say little about how big the creature is drawn in them.
 * Run: npx tsx tools/assets/measure-heights.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

interface Frame {
  atlas: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Alpha above this counts as body; a row needs at least this many such pixels (drops stray specks). */
const ALPHA_MIN = 64;
const ROW_MIN = 3;
const PREFIXES = ['mon_', 'elite_', 'boss_', 'monster_', 'char_'];
const OUT = 'src/game/anim/spriteHeights.json';

const manifest = JSON.parse(readFileSync('assets/manifest.json', 'utf8')) as { frames: Record<string, Frame> };
const rasters = new Map<string, { data: Buffer; width: number }>();

async function raster(file: string): Promise<{ data: Buffer; width: number }> {
  let r = rasters.get(file);
  if (!r) {
    const { data, info } = await sharp(`assets/${file}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    r = { data, width: info.width };
    rasters.set(file, r);
  }
  return r;
}

const out: Record<string, number> = {};
for (const [id, f] of Object.entries(manifest.frames)) {
  const prefix = id.replace(/_(idle|intact)$/, '');
  // A pillar-like creature rests on `intact` and has no idle frame.
  if (prefix === id || !PREFIXES.some((p) => id.startsWith(p)) || (id.endsWith('_intact') && `${prefix}_idle` in manifest.frames)) continue;
  const { data, width } = await raster(f.atlas);
  let top = -1;
  let bottom = -1;
  for (let y = 0; y < f.h; y++) {
    let n = 0;
    for (let x = 0; x < f.w; x++) if ((data[((f.y + y) * width + f.x + x) * 4 + 3] ?? 0) > ALPHA_MIN) n++;
    if (n >= ROW_MIN) {
      if (top < 0) top = y;
      bottom = y;
    }
  }
  if (top >= 0) out[prefix] = bottom - top + 1;
}
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(OUT, `${JSON.stringify(sorted, null, 1)}\n`);
console.log(`${Object.keys(sorted).length} sprites -> ${OUT}`);

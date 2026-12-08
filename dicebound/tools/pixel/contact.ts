import sharp from 'sharp';
import { FRAME } from './frame';
import type { Grid } from './grid';
import type { PixelSet } from './build';
import { Canvas, toRgba } from './png';
import type { TierId } from './palette';

/** Contact sheet for the owner: every frame, x6, one labelled row per animation and look. */
const SCALE = 6;
const LABEL_W = 300;
const GAP = 8;
const BG: readonly [number, number, number, number] = [214, 196, 160, 255];
const CELL: readonly [number, number, number, number] = [226, 210, 178, 255];
const BASE_LINE: readonly [number, number, number, number] = [190, 150, 120, 255];

interface Row {
  label: string;
  char: 'knight' | 'wolf';
  tier: TierId;
  anim: string;
  weapon: string;
  shield: boolean;
}

function rows(set: PixelSet): Row[] {
  const out: Row[] = [];
  for (const anim of Object.keys(set.meta.knight.anims)) out.push({ label: `knight t1 · ${anim}`, char: 'knight', tier: 't1', anim, weapon: 'sword', shield: true });
  out.push({ label: 'knight t1 · attack · mace', char: 'knight', tier: 't1', anim: 'attack', weapon: 'mace', shield: true });
  out.push({ label: 'knight t1 · attack · axe, no shield', char: 'knight', tier: 't1', anim: 'attack', weapon: 'axe', shield: false });
  out.push({ label: 'knight t2 · idle', char: 'knight', tier: 't2', anim: 'idle', weapon: 'sword', shield: true });
  out.push({ label: 'knight t2 · run · mace', char: 'knight', tier: 't2', anim: 'run', weapon: 'mace', shield: true });
  out.push({ label: 'knight t2 · attack · axe', char: 'knight', tier: 't2', anim: 'attack', weapon: 'axe', shield: true });
  for (const anim of Object.keys(set.meta.wolf.anims)) out.push({ label: `sand_wolf · ${anim}`, char: 'wolf', tier: 't1', anim, weapon: '', shield: true });
  return out;
}

/** Stacks a character's layers for one frame into RGBA, the way the runtime does. */
export function composeFrame(set: PixelSet, char: 'knight' | 'wolf', tier: TierId, index: number, weapon: string, shield: boolean): Uint8Array {
  const meta = set.meta[char];
  const grids = set.grids[char]?.[tier] ?? set.grids[char]?.t1 ?? {};
  const S = FRAME.size;
  const c = new Canvas(S, S);
  const front = meta.weaponFront?.[index] ?? false;
  for (const layer of meta.order) {
    if (layer === 'shield' && !shield) continue;
    let row = layer;
    if (layer === 'weaponBack' || layer === 'weaponFront') {
      if ((layer === 'weaponFront') !== front) continue;
      row = weapon;
    }
    const g: Grid | undefined = grids[row]?.[index];
    if (g) c.paste(toRgba(g, tier), S, S, 0, 0);
  }
  return c.data;
}

function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

export async function contactSheet(set: PixelSet): Promise<Buffer> {
  const list = rows(set);
  const cell = FRAME.size * SCALE;
  const maxFrames = Math.max(...list.map((r) => set.meta[r.char].anims[r.anim]?.count ?? 0));
  const w = LABEL_W + maxFrames * (cell + GAP);
  const h = list.length * (cell + GAP) + GAP;
  const c = new Canvas(w, h);
  c.fill(0, 0, w, h, BG);
  list.forEach((row, r) => {
    const anim = set.meta[row.char].anims[row.anim];
    if (!anim) return;
    const y = GAP + r * (cell + GAP);
    for (let i = 0; i < anim.count; i++) {
      const x = LABEL_W + i * (cell + GAP);
      c.fill(x, y, cell, cell, CELL);
      c.fill(x, y + (FRAME.baseline + 1) * SCALE, cell, 1, BASE_LINE);
      c.paste(composeFrame(set, row.char, row.tier, anim.start + i, row.weapon, row.shield), FRAME.size, FRAME.size, x, y, SCALE);
    }
  });
  const labels = list
    .map((row, r) => {
      const anim = set.meta[row.char].anims[row.anim];
      const y = GAP + r * (cell + GAP) + cell / 2;
      const ms = anim ? anim.ms.join('/') + ' ms' : '';
      return `<text x="16" y="${y}" font-size="26" font-weight="700" fill="#2b1530">${escape(row.label)}</text><text x="16" y="${y + 34}" font-size="18" fill="#5c3326">${escape(ms)}</text>`;
    })
    .join('');
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="DejaVu Sans, sans-serif">${labels}</svg>`);
  return sharp(await c.png()).composite([{ input: svg, top: 0, left: 0 }]).png().toBuffer();
}

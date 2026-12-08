import { FRAME } from './frame';
import type { Grid } from './grid';
import { KNIGHT_ANIMS, type Anim } from './knight/anims';
import { WEAPONS, type WeaponId } from './knight/parts';
import { drawKnight, KNIGHT_LAYERS, KNIGHT_SLOT, type KnightLook } from './knight/rig';
import { Canvas, toRgba } from './png';
import type { TierId } from './palette';
import { drawWolf } from './wolf/rig';
import { WOLF_ANIMS } from './wolf/anims';

/** Sheet rows of the knight: every drawn sub-layer except the two weapon slots, then one row per weapon. */
const KNIGHT_ROWS = [...KNIGHT_LAYERS.filter((l) => l !== 'weaponBack' && l !== 'weaponFront'), ...(Object.keys(WEAPONS) as WeaponId[])];

const LOOKS: Record<TierId, KnightLook> = {
  t1: { helmet: 't1', plumeScale: 1 },
  t2: { helmet: 't2', plumeScale: 1.1 },
};

export interface AnimMeta {
  start: number;
  count: number;
  ms: number[];
  loop: boolean;
  impact?: number;
  airborne?: number[];
}

export interface CharacterMeta {
  sheets: Partial<Record<TierId, string>>;
  /** Sheet row of each layer (and each weapon for the knight). */
  rows: Record<string, number>;
  /** Sprite stack back to front; `weaponBack`/`weaponFront` take the chosen weapon's row. */
  order: string[];
  /** Paper-doll slot each stacked layer belongs to. */
  slots: Record<string, string>;
  anims: Record<string, AnimMeta>;
  /** Per frame: the weapon is drawn in front of the body (swings) instead of behind it. */
  weaponFront?: boolean[];
}

export interface PixelMeta {
  frame: number;
  scale: number;
  baseline: number;
  knight: CharacterMeta;
  wolf: CharacterMeta;
}

export interface PixelSet {
  meta: PixelMeta;
  /** File name -> image, written under assets/pixel/. */
  sheets: Map<string, Canvas>;
  /** Raw layer grids for tests: character -> tier -> row -> frames. */
  grids: Record<string, Partial<Record<TierId, Record<string, Grid[]>>>>;
}

function animIndex<T>(anims: Record<string, Anim<T>>): { list: Array<[string, T]>; meta: Record<string, AnimMeta> } {
  const list: Array<[string, T]> = [];
  const meta: Record<string, AnimMeta> = {};
  for (const [name, anim] of Object.entries(anims)) {
    meta[name] = {
      start: list.length,
      count: anim.frames.length,
      ms: anim.ms,
      loop: anim.loop,
      ...(anim.impact !== undefined ? { impact: anim.impact } : {}),
      ...(anim.airborne ? { airborne: anim.airborne } : {}),
    };
    for (const f of anim.frames) list.push([name, f]);
  }
  return { list, meta };
}

function sheetOf(rows: string[], grids: Record<string, Grid[]>, count: number, tier: TierId): Canvas {
  const S = FRAME.size;
  const c = new Canvas(S * count, S * rows.length);
  rows.forEach((row, r) => (grids[row] ?? []).forEach((g, i) => c.paste(toRgba(g, tier), S, S, i * S, r * S)));
  return c;
}

/** Draws every frame of both characters (deterministic: no clock, no randomness). */
export function buildPixelSet(): PixelSet {
  const sheets = new Map<string, Canvas>();
  const grids: PixelSet['grids'] = { knight: {}, wolf: {} };

  const knight = animIndex(KNIGHT_ANIMS);
  const weaponFront = knight.list.map(([, p]) => p.weaponFront === true);
  for (const tier of ['t1', 't2'] as const) {
    const byRow: Record<string, Grid[]> = Object.fromEntries(KNIGHT_ROWS.map((r) => [r, [] as Grid[]]));
    for (const [, pose] of knight.list) {
      const f = drawKnight(pose, LOOKS[tier]);
      for (const row of KNIGHT_ROWS) {
        const g = row in f.weapons ? f.weapons[row as WeaponId] : f.layers[row as keyof typeof f.layers];
        byRow[row]?.push(g);
      }
    }
    grids.knight![tier] = byRow;
    sheets.set(`knight_${tier}.png`, sheetOf(KNIGHT_ROWS, byRow, knight.list.length, tier));
  }

  const wolf = animIndex(WOLF_ANIMS);
  const wolfFrames = wolf.list.map(([, p]) => drawWolf(p));
  grids.wolf!.t1 = { body: wolfFrames };
  sheets.set('wolf.png', sheetOf(['body'], { body: wolfFrames }, wolfFrames.length, 't1'));

  const meta: PixelMeta = {
    frame: FRAME.size,
    scale: FRAME.scale,
    baseline: FRAME.baseline,
    knight: {
      sheets: { t1: 'knight_t1.png', t2: 'knight_t2.png' },
      rows: Object.fromEntries(KNIGHT_ROWS.map((r, i) => [r, i])),
      order: [...KNIGHT_LAYERS],
      slots: { ...KNIGHT_SLOT },
      anims: knight.meta,
      weaponFront,
    },
    wolf: {
      sheets: { t1: 'wolf.png' },
      rows: { body: 0 },
      order: ['body'],
      slots: { body: 'body' },
      anims: wolf.meta,
    },
  };
  return { meta, sheets, grids };
}

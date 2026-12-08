import { fromRows, type Grid } from '../grid';
import type { Material } from '../palette';

/**
 * Hand-drawn knight parts, authored upright and facing right, lit from the top left. Outlines are added when a part
 * is stamped, so these hold fill only. Letters: a-d steel (dark..shine), t/u/v trim, R/S/s shield face,
 * e/E emblem, J/H/G/Y gold, l/m/n leather, o outline-dark (visor slit).
 */
const L: Readonly<Record<string, readonly [Material, number]>> = {
  a: ['steel', 0],
  b: ['steel', 1],
  c: ['steel', 2],
  d: ['steel', 3],
  t: ['trim', 0],
  u: ['trim', 1],
  v: ['trim', 2],
  s: ['shield', 0],
  S: ['shield', 1],
  R: ['shield', 2],
  e: ['emblem', 0],
  E: ['emblem', 1],
  F: ['emblem', 2],
  K: ['gold', 0],
  J: ['gold', 1],
  H: ['gold', 2],
  G: ['gold', 3],
  l: ['leather', 0],
  m: ['leather', 1],
  n: ['leather', 2],
  o: ['outline', 0],
};

export interface Part {
  grid: Grid;
  /** Point that is pinned to the rig (part pixels). */
  pivot: readonly [number, number];
}

function part(rows: readonly string[], pivot: readonly [number, number]): Part {
  return { grid: fromRows(rows, L), pivot };
}

/** Rounded great helm: lit dome, hinged visor plate to the front (slit + breaths); pivot = bottom of the neck opening. */
export const HELMET = part(
  [
    '....bccbb....',
    '..bcdddccbb..',
    '.bcddcccccba.',
    '.cdcccccccbba',
    'bcdccccccbbba',
    'bccccccadddda',
    'tuvvvvvaooooo',
    'bccccccabbbba',
    'bcccccbaobobo',
    '.bcccbbabbbba',
    '.abbbbbbbbaa.',
    '..aaaaaaaaa..',
  ],
  [6, 13.5],
);

/** Tier 2 helm: the same shape with a raised crest ridge and a gold brow (a part swap on top of the palette swap). */
export const HELMET_T2 = part(
  [
    '.....tvt.....',
    '....tuvut....',
    '..bcdtvucbb..',
    '.bcddtvucba..',
    '.cdccuvucbba.',
    'bcdccccccbbba',
    'tuvvvvvvdddda',
    'tuvvvvvaooooo',
    'bccccccabbbba',
    'bcccccbaobobo',
    '.bcccbbabbbba',
    '.abbbbbbbbaa.',
    '..tuuuuuuut..',
  ],
  [6, 14.5],
);

/** Breastplate with gorget and belt; pivot = middle of the belt (the hip joint of the rig). */
export const BREASTPLATE = part(
  [
    '...bcccb...',
    '..tuvvvut..',
    '.bcddcccba.',
    'bcddcccbbba',
    'bcdccccbbba',
    'bccccccbbba',
    '.bcccccbba.',
    '.bbcccbbba.',
    '.lmmmHGmml.',
  ],
  [5, 8],
);

/** Round shoulder plate in two lames; pivot = the shoulder joint. */
export const PAULDRON = part(
  [
    '...bccbb..',
    '.bcddccbba',
    'bcddcccbba',
    'bcdccccbba',
    'tuvvvvvvut',
    '.bcccccba.',
    '.tuuuuuut.',
  ],
  [5, 2.5],
);

/** Heater shield, red face, gold rim and cross; pivot = the grip behind it. */
export const SHIELD = part(
  [
    'JHHHHHHHHHJ',
    'HRRRRFRSSSK',
    'HRRRSFSSSsK',
    'HRFFFFFFFsK',
    'HRSSSFSSssK',
    'HRSSSFSSssK',
    'JSSSSFSSssK',
    '.JSSSFSssK.',
    '.JSSSESssK.',
    '..JSSSssK..',
    '...JSssK...',
    '....JKK....',
  ],
  [5, 5],
);

/** Arming sword pointing up; pivot = the middle of the grip. */
export const SWORD = part(
  [
    '..d..',
    '.ddb.',
    '.dcb.',
    '.dcb.',
    '.dcb.',
    '.dcb.',
    '.dcb.',
    '.dcb.',
    '.dcb.',
    '.dcb.',
    '.dca.',
    '.dca.',
    'JHGHK',
    'KJHJK',
    '..n..',
    '..m..',
    '..l..',
    '.JHK.',
  ],
  [2.5, 15.5],
);

/** Flanged mace pointing up; pivot = the grip. */
export const MACE = part(
  [
    '.b.b.',
    'bdcbb',
    '.dcb.',
    'bccba',
    '.b.a.',
    '..H..',
    '..m..',
    '..n..',
    '..m..',
    '..m..',
    '..m..',
    '..n..',
    '..m..',
    '..l..',
    '..H..',
  ],
  [2.5, 12.5],
);

/** Bearded axe pointing up, blade to the front; pivot = the grip. */
export const AXE = part(
  [
    '..H....',
    '.amcdd.',
    'aamcccd',
    '..mbccd',
    '..mbbcd',
    '..mabd.',
    '..ma...',
    '..n....',
    '..m....',
    '..m....',
    '..m....',
    '..n....',
    '..m....',
    '..l....',
    '..H....',
  ],
  [2.5, 12.5],
);

/** Plated boot (sabaton), toe to the front; pivot = the ankle. */
export const BOOT = part(
  [
    '.bcb..',
    'bcdcb.',
    'bccbbb',
    'llmmml',
  ],
  [2, 0.5],
);

export type WeaponId = 'sword' | 'mace' | 'axe';
export const WEAPONS: Record<WeaponId, Part> = { sword: SWORD, mace: MACE, axe: AXE };

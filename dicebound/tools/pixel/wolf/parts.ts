import { fromRows } from '../grid';
import type { Material } from '../palette';
import type { Part } from '../knight/parts';

/**
 * Sand wolf head, authored facing RIGHT and lit from the top right: the whole wolf is mirrored at the end so it faces
 * left (toward the team) with the scene's top-left light. Letters: a-d fur (dark..cream), D/E dark saddle fur,
 * r eye, w teeth, o mouth/nose dark.
 */
const L: Readonly<Record<string, readonly [Material, number]>> = {
  a: ['fur', 0],
  b: ['fur', 1],
  c: ['fur', 2],
  d: ['fur', 3],
  D: ['furDark', 0],
  E: ['furDark', 1],
  r: ['eye', 0],
  w: ['white', 0],
  o: ['outline', 0],
};

function part(rows: readonly string[], pivot: readonly [number, number]): Part {
  return { grid: fromRows(rows, L), pivot };
}

/** Pivot = the back of the skull, where the neck meets it. */
const PIVOT: readonly [number, number] = [3.5, 7.5];

const BROW = [
  '..D....D........',
  '..DE...DE.......',
  '..DcE..DcE......',
  '..DccbbDccb.....',
  '.abcccccccc.....',
  'abbccccaaacc....',
];

export const HEAD_CALM = part(
  [
    ...BROW,
    'abcccccarDccccc.',
    'abbcccccccccccdo',
    '.abbccdddddddoo.',
    '..abbdoooooooo..',
    '...abbdddddd....',
    '....aab.........',
  ],
  PIVOT,
);

export const HEAD_SNARL = part(
  [
    ...BROW,
    'abcccccaDrcccccc',
    'abbccccccccdddoo',
    '.abbccdwowowowo.',
    '..abbdoooooooo..',
    '..abbdooooooo...',
    '...abdwowowo....',
    '...abbdddddd....',
    '....aab.........',
  ],
  PIVOT,
);

/** Ears pinned back and the eye squeezed shut. */
export const HEAD_HURT = part(
  [
    '................',
    'DDE.............',
    '.DDcEDE.........',
    '..DccDcEb.......',
    '.abcccccccc.....',
    'abbcccccccccc...',
    'abccccaaaDccccc.',
    'abbcccccccccccdo',
    '.abbccddddddooo.',
    '..abbdoooooo....',
    '...abbdwowd.....',
    '....aabdd.......',
  ],
  PIVOT,
);

export type WolfHead = 'calm' | 'snarl' | 'hurt';
export const WOLF_HEADS: Record<WolfHead, Part> = { calm: HEAD_CALM, snarl: HEAD_SNARL, hurt: HEAD_HURT };

import { code, materialOf, OUTLINE, type Material } from './palette';

/** A small image of pixel codes (see palette.ts); 0 is empty. */
export class Grid {
  readonly data: Uint8Array;

  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint8Array(w * h);
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  get(x: number, y: number): number {
    return this.inside(x, y) ? (this.data[y * this.w + x] ?? 0) : 0;
  }

  set(x: number, y: number, c: number): void {
    if (this.inside(x, y)) this.data[y * this.w + x] = c;
  }

  /** Sets only where the grid is still empty (paints "behind" what is there). */
  under(x: number, y: number, c: number): void {
    if (this.get(x, y) === 0) this.set(x, y, c);
  }

  clone(): Grid {
    const g = new Grid(this.w, this.h);
    g.data.set(this.data);
    return g;
  }

  isEmpty(): boolean {
    return this.data.every((c) => c === 0);
  }

  /** Copies the non-empty pixels of `src` with its (0,0) at (dx, dy). */
  blit(src: Grid, dx: number, dy: number): void {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const c = src.get(x, y);
      if (c) this.set(x + dx, y + dy, c);
    }
  }

  flipX(): Grid {
    const g = new Grid(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) g.set(this.w - 1 - x, y, this.get(x, y));
    return g;
  }

  /** Lowest row holding a pixel, or -1. */
  bottom(): number {
    for (let y = this.h - 1; y >= 0; y--) for (let x = 0; x < this.w; x++) if (this.get(x, y)) return y;
    return -1;
  }
}

/** How a piece's outline meets what is already drawn: `plum` everywhere, or its own darkest shade over other art. */
export type InnerLine = 'self' | 'plum';

const NEIGHBOURS: ReadonlyArray<readonly [number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/**
 * Lays `piece` onto `layer` with a one-pixel outline. Where the outline falls on empty canvas it is the plum
 * silhouette line; where it falls on art already in the layer (or in `below`, the layers under this one) it becomes
 * the piece's darkest shade, so overlaps inside the figure read softer than its silhouette (selective outline).
 */
export function stamp(layer: Grid, piece: Grid, inner: InnerLine = 'self', below?: Grid): void {
  const darkest = darkestOf(piece);
  for (let y = 0; y < piece.h; y++) for (let x = 0; x < piece.w; x++) {
    if (piece.get(x, y)) continue;
    const touching = NEIGHBOURS.some(([dx, dy]) => piece.get(x + dx, y + dy) !== 0);
    if (!touching) continue;
    const covered = layer.get(x, y) !== 0 || (below?.get(x, y) ?? 0) !== 0;
    layer.set(x, y, covered && inner === 'self' ? darkest : OUTLINE);
  }
  layer.blit(piece, 0, 0);
}

/** Most common material of a piece, at shade 0: its own inner-line colour. */
function darkestOf(piece: Grid): number {
  const counts = new Map<Material, number>();
  for (const c of piece.data) {
    const m = materialOf(c);
    if (m && m.mat !== 'outline') counts.set(m.mat, (counts.get(m.mat) ?? 0) + 1);
  }
  let best: Material = 'outline';
  let most = 0;
  for (const [mat, n] of counts) if (n > most) [best, most] = [mat, n];
  return code(best, 0);
}

/**
 * Hand-drawn part from text rows. `legend` maps a character to [material, shade]; '.' and ' ' are empty.
 * Outline pixels are not drawn by hand: stamp() adds them, so parts stay clean to rotate.
 */
export function fromRows(rows: readonly string[], legend: Readonly<Record<string, readonly [Material, number]>>): Grid {
  const w = Math.max(...rows.map((r) => r.length));
  const g = new Grid(w, rows.length);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const entry = legend[row[x] ?? '.'];
      if (entry) g.set(x, y, code(entry[0], entry[1]));
    }
  });
  return g;
}

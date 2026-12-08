import { Grid } from './grid';

/** Scale2x (EPX): doubles a pixel-art grid, keeping diagonal edges as edges instead of stairs of blocks. */
export function scale2x(src: Grid): Grid {
  const out = new Grid(src.w * 2, src.h * 2);
  for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
    const p = src.get(x, y);
    const a = src.get(x, y - 1);
    const b = src.get(x + 1, y);
    const c = src.get(x - 1, y);
    const d = src.get(x, y + 1);
    let e0 = p;
    let e1 = p;
    let e2 = p;
    let e3 = p;
    if (c === a && c !== d && a !== b) e0 = a;
    if (a === b && a !== c && b !== d) e1 = b;
    if (d === c && d !== b && c !== a) e2 = c;
    if (b === d && b !== a && d !== c) e3 = d;
    out.set(2 * x, 2 * y, e0);
    out.set(2 * x + 1, 2 * y, e1);
    out.set(2 * x, 2 * y + 1, e2);
    out.set(2 * x + 1, 2 * y + 1, e3);
  }
  return out;
}

const UPSCALE_STEPS = 3;
const UP = 2 ** UPSCALE_STEPS;
const cache = new WeakMap<Grid, Grid>();

function upscaled(part: Grid): Grid {
  let big = cache.get(part);
  if (!big) {
    big = part;
    for (let i = 0; i < UPSCALE_STEPS; i++) big = scale2x(big);
    cache.set(part, big);
  }
  return big;
}

export interface Placement {
  /** Point of the part (part pixels, may be fractional) that lands on `at`. */
  pivot: readonly [number, number];
  at: readonly [number, number];
  /** Clockwise, degrees. */
  deg?: number;
  flipX?: boolean;
}

/**
 * Draws a hand-drawn part rotated about its pivot (RotSprite-style: Scale2x three times, rotate, sample one pixel per
 * cell), so a pre-drawn sword or helmet keeps clean lines at any angle instead of the noise of a plain rotation.
 */
export function placePart(target: Grid, part: Grid, p: Placement): void {
  const big = upscaled(part);
  const rad = ((p.deg ?? 0) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const reach = Math.ceil(Math.hypot(part.w, part.h)) + 1;
  const [ax, ay] = p.at;
  for (let y = Math.floor(ay - reach); y <= Math.ceil(ay + reach); y++) {
    for (let x = Math.floor(ax - reach); x <= Math.ceil(ax + reach); x++) {
      if (!target.inside(x, y)) continue;
      const rx = x + 0.5 - ax;
      const ry = y + 0.5 - ay;
      // Inverse rotation back into the part's space.
      let lx = rx * cos + ry * sin;
      const ly = -rx * sin + ry * cos;
      if (p.flipX) lx = -lx;
      const sx = Math.floor((lx + p.pivot[0]) * UP);
      const sy = Math.floor((ly + p.pivot[1]) * UP);
      const c = big.get(sx, sy);
      if (c) target.set(x, y, c);
    }
  }
}

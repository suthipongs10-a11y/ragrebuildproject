import { Grid } from './grid';
import { code, MATERIALS, type Material } from './palette';

/** Direction the light comes from, toward the viewer: top left for the scene. */
export interface Light {
  x: number;
  y: number;
  z: number;
}

export const TOP_LEFT: Light = norm({ x: -0.55, y: -0.7, z: 0.5 });
/** For art authored facing right and mirrored at the end (the wolf): the mirror puts this light on the top left. */
export const TOP_RIGHT: Light = norm({ x: 0.55, y: -0.7, z: 0.5 });

function norm(l: Light): Light {
  const n = Math.hypot(l.x, l.y, l.z);
  return { x: l.x / n, y: l.y / n, z: l.z / n };
}

/**
 * Light (-1..1) to a shade of a ramp. Bands are wide in the middle and the top shade is kept for a thin glint,
 * the way hand shading reserves its brightest colour.
 */
const BANDS: Record<number, readonly number[]> = {
  1: [],
  2: [0.25],
  3: [0.1, 0.62],
  4: [0.05, 0.48, 0.86],
};

export function shadeOf(light: number, mat: Material): number {
  const bands = BANDS[MATERIALS[mat]] ?? [];
  let shade = 0;
  for (const edge of bands) if (light >= edge) shade++;
  return shade;
}

export interface ShadeOptions {
  light?: Light;
  /** Added to the light before banding: negative darkens a far limb. */
  bias?: number;
  /** Highest shade allowed (keeps glints off small or far parts). */
  max?: number;
}

/** Tapered capsule from a (radius ra) to b (radius rb), shaded as a lit cylinder with round ends. */
export function capsule(g: Grid, ax: number, ay: number, bx: number, by: number, ra: number, rb: number, mat: Material, opt: ShadeOptions = {}): void {
  const L = opt.light ?? TOP_LEFT;
  const r = Math.max(ra, rb) + 1;
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
    for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
      const qx = ax + dx * t;
      const qy = ay + dy * t;
      const rad = ra + (rb - ra) * t;
      const nx = (px - qx) / rad;
      const ny = (py - qy) / rad;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1) continue;
      const lit = nx * L.x + ny * L.y + Math.sqrt(1 - d2) * L.z + (opt.bias ?? 0);
      g.set(x, y, code(mat, Math.min(opt.max ?? 9, shadeOf(lit, mat))));
    }
  }
}

export function disc(g: Grid, cx: number, cy: number, r: number, mat: Material, opt: ShadeOptions = {}): void {
  capsule(g, cx, cy, cx, cy, r, r, mat, opt);
}

/** Even-odd scanline fill of a polygon; `shade(x, y)` picks each pixel's shade. */
export function polygon(g: Grid, pts: ReadonlyArray<readonly [number, number]>, mat: Material, shade: (x: number, y: number) => number): void {
  const ys = pts.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
    const cy = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i] as readonly [number, number];
      const b = pts[(i + 1) % pts.length] as readonly [number, number];
      if ((a[1] <= cy && b[1] > cy) || (b[1] <= cy && a[1] > cy)) xs.push(a[0] + ((cy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.round(xs[i] as number); x < Math.round(xs[i + 1] as number); x++) g.set(x, y, code(mat, shade(x, y)));
    }
  }
}

/** One-pixel line (Bresenham). */
export function line(g: Grid, x0: number, y0: number, x1: number, y1: number, c: number): void {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const dx = Math.abs(tx - x);
  const dy = -Math.abs(ty - y);
  const sx = x < tx ? 1 : -1;
  const sy = y < ty ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    g.set(x, y, c);
    if (x === tx && y === ty) return;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

/** Point on a quadratic Bezier. */
export function bezier(a: readonly [number, number], c: readonly [number, number], b: readonly [number, number], t: number): [number, number] {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}

/**
 * Elbow/knee of a two-bone limb from `root` to `end` with bone lengths l1, l2. `bend` +1 / -1 picks the side the joint
 * pops out to; an end out of reach straightens the limb toward it.
 */
export function ik(root: readonly [number, number], end: readonly [number, number], l1: number, l2: number, bend: 1 | -1): [number, number] {
  const dx = end[0] - root[0];
  const dy = end[1] - root[1];
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.01) || 0.01;
  const a = Math.atan2(dy, dx);
  const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const off = Math.acos(Math.max(-1, Math.min(1, cos)));
  return [root[0] + Math.cos(a + bend * off) * l1, root[1] + Math.sin(a + bend * off) * l1];
}

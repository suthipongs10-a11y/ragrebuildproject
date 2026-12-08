import { polygon } from '../draw';
import { Grid } from '../grid';
import { code } from '../palette';
import { FRAME } from '../frame';
import type { KnightPose, P, Smear } from './pose';

/** Cloth geometry (art pixels / degrees). */
const CLOTH = {
  cape: { length: 14, topWidth: 6, hemWidth: 12, restAngle: 16, streamAngle: 62, leanShare: 0.4, flutter: 1.1, folds: 3 },
  tabard: { back: -3, front: 3.5, length: 5.5, swingAngle: 35, leanShare: 0.5, flutter: 0.7 },
  smear: { taper: 0.7, rim: 1.3 },
} as const;

function rot(v: P, deg: number): [number, number] {
  const r = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)];
}

/**
 * The cape hangs from the back of the neck and trails behind by `pose.cape` (lagging motion); its hem ripples with
 * `pose.wave`. Shaded in vertical folds, lit on the outer (back) edge.
 */
export function drawCape(neck: P, pose: KnightPose): Grid {
  const c = CLOTH.cape;
  const g = new Grid(FRAME.size, FRAME.size);
  const angle = c.restAngle + pose.cape * c.streamAngle + pose.lean * c.leanShare;
  const d = rot([0, 1], angle);
  const across = rot([1, 0], angle);
  const topMid: P = [neck[0] - 1.5 + across[0] * 0, neck[1] + 1];
  const top = (s: number): [number, number] => [topMid[0] + across[0] * s, topMid[1] + across[1] * s];
  const hem: Array<[number, number]> = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const s = -c.hemWidth / 2 + (c.hemWidth * i) / steps;
    // The back edge of the hem flies out further than the front.
    const len = c.length + Math.sin(pose.wave + i * 1.3) * c.flutter - (i / steps) * 1.5;
    hem.push([topMid[0] + d[0] * len + across[0] * s, topMid[1] + d[1] * len + across[1] * s]);
  }
  const pts: Array<[number, number]> = [top(c.topWidth / 2), top(-c.topWidth / 2), ...hem];
  polygon(g, pts, 'cloth', (x, y) => {
    const rx = x + 0.5 - topMid[0];
    const ry = y + 0.5 - topMid[1];
    const along = (rx * d[0] + ry * d[1]) / c.length;
    const side = (rx * across[0] + ry * across[1]) / c.hemWidth + 0.5;
    const fold = Math.sin(side * Math.PI * c.folds + pose.wave * 0.5 + along * 1.5);
    let shade = fold > 0.3 ? 2 : fold < -0.55 ? 0 : 1;
    if (side < 0.12 && along < 0.5) shade = 3;
    if (side > 0.8) shade = Math.min(shade, 1);
    return shade;
  });
  return g;
}

/** Front panel of the tabard below the belt; swings back with the cape and has a trim hem. */
export function drawTabard(hip: P, pose: KnightPose): Grid {
  const t = CLOTH.tabard;
  const g = new Grid(FRAME.size, FRAME.size);
  const lean = rot([1, 0], pose.lean);
  const belt = (s: number): [number, number] => [hip[0] + lean[0] * s, hip[1] + 0.5 + lean[1] * s];
  const d = rot([0, 1], pose.cape * t.swingAngle + pose.lean * t.leanShare);
  const flap = Math.sin(pose.wave) * t.flutter;
  const a = belt(t.back);
  const b = belt(t.front);
  const pts: Array<[number, number]> = [
    a,
    b,
    [b[0] + d[0] * (t.length - 1) + flap, b[1] + d[1] * (t.length - 1)],
    [(a[0] + b[0]) / 2 + d[0] * t.length + flap, (a[1] + b[1]) / 2 + d[1] * t.length],
    [a[0] + d[0] * t.length, a[1] + d[1] * t.length],
  ];
  polygon(g, pts, 'cloth', (x) => (x - hip[0] < -1.5 ? 2 : x - hip[0] > 1.5 ? 1 : 2));
  // Trim along the hem: the lowest pixel of every column.
  for (let x = 0; x < g.w; x++) {
    for (let y = g.h - 1; y >= 0; y--) {
      if (g.get(x, y)) {
        g.set(x, y, code('trim', 1));
        break;
      }
    }
  }
  return g;
}

/** The blade's sweep: a crescent around the shoulder, thin where the swing started, full and pale at the leading edge. */
export function drawSmear(g: Grid, hand: P, s: Smear): void {
  const { taper, rim } = CLOTH.smear;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (g.get(x, y)) continue;
    const dx = x + 0.5 - hand[0];
    const dy = y + 0.5 - hand[1];
    const dist = Math.hypot(dx, dy);
    if (dist > s.outer) continue;
    let ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
    while (ang < s.from) ang += 360;
    if (ang > s.to) continue;
    const f = (ang - s.from) / (s.to - s.from);
    const innerAt = s.outer - (s.outer - s.inner) * f ** taper;
    if (dist < innerAt) continue;
    g.set(x, y, code('smear', dist > s.outer - rim ? 1 : 0));
  }
}

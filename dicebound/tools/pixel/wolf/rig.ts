import { bezier, capsule, ik, shadeOf, TOP_RIGHT } from '../draw';
import { FRAME } from '../frame';
import { Grid, stamp } from '../grid';
import { code } from '../palette';
import { placePart } from '../rotate';
import type { P } from '../knight/pose';
import { WOLF_HEADS, type WolfHead } from './parts';

/**
 * One key pose of the sand wolf, authored facing right (it is mirrored to face left at the end). Torso is a tapered
 * capsule from hip to chest; legs come from IK between the joints and the keyed paws.
 */
export interface WolfPose {
  hip: P;
  chest: P;
  /** Where the back of the skull sits, and the head's turn (degrees clockwise: + noses down). */
  head: P;
  headDeg: number;
  face: WolfHead;
  /** Paws: front near / front far / back near / back far. */
  pawFN: P;
  pawFF: P;
  pawBN: P;
  pawBF: P;
  /** 0 hangs low, 1 streams out level behind. Negative tucks it. */
  tail: number;
  /** Flutter phase of tail tip and fur. */
  wave: number;
}

export const WOLF_RIG = {
  upperFront: 5,
  lowerFront: 5.2,
  thigh: 5.4,
  shank: 4.6,
  /** Hock sits this far behind/above the back paw. */
  hock: [-2, -4.2] as P,
  chestR: 5.8,
  hipR: 4.8,
  neckR: 3.6,
  farBias: -0.35,
  tail: { length: 10.5, rootR: 3, tipR: 1.3, lift: 9 },
  /** Where the spine tufts sit along the torso (0 hip .. 1 chest). */
  spine: [0.12, 0.3, 0.48, 0.66, 0.84],
} as const;

function fresh(): Grid {
  return new Grid(FRAME.size, FRAME.size);
}

function add(a: P, b: P): P {
  return [a[0] + b[0], a[1] + b[1]];
}

const L = { light: TOP_RIGHT };

function paw(g: Grid, p: P, bias: number): void {
  capsule(g, p[0] - 0.4, p[1] - 0.2, p[0] + 1.6, p[1] + 0.1, 1.2, 1.1, 'fur', { ...L, bias, max: 2 });
}

function frontLeg(shoulder: P, p: P, bias: number): Grid {
  const R = WOLF_RIG;
  const g = fresh();
  const elbow = ik(shoulder, p, R.upperFront, R.lowerFront, 1);
  capsule(g, shoulder[0], shoulder[1], elbow[0], elbow[1], 2.4, 1.6, 'fur', { ...L, bias, max: 2 });
  capsule(g, elbow[0], elbow[1], p[0], p[1], 1.5, 1.2, 'fur', { ...L, bias, max: 2 });
  paw(g, p, bias);
  return g;
}

function backLeg(hipJ: P, p: P, bias: number): Grid {
  const R = WOLF_RIG;
  const g = fresh();
  const hock = add(p, R.hock);
  const knee = ik(hipJ, hock, R.thigh, R.shank, -1);
  capsule(g, hipJ[0], hipJ[1], knee[0], knee[1], 3.4, 1.9, 'fur', { ...L, bias, max: 2 });
  capsule(g, knee[0], knee[1], hock[0], hock[1], 1.7, 1.3, 'fur', { ...L, bias, max: 2 });
  capsule(g, hock[0], hock[1], p[0], p[1], 1.3, 1.1, 'fur', { ...L, bias, max: 2 });
  paw(g, p, bias);
  return g;
}

/** Torso with the dark saddle along the back that marks the desert wolf. */
function torso(pose: WolfPose): Grid {
  const R = WOLF_RIG;
  const g = fresh();
  capsule(g, pose.hip[0], pose.hip[1], pose.chest[0], pose.chest[1], R.hipR, R.chestR, 'fur', { ...L, max: 2 });
  const dx = pose.chest[0] - pose.hip[0];
  const dy = pose.chest[1] - pose.hip[1];
  const len = Math.hypot(dx, dy) || 1;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (!g.get(x, y)) continue;
    const t = ((x + 0.5 - pose.hip[0]) * dx + (y + 0.5 - pose.hip[1]) * dy) / (len * len);
    const axisY = pose.hip[1] + dy * t;
    const r = R.hipR + (R.chestR - R.hipR) * Math.max(0, Math.min(1, t));
    const up = (axisY - (y + 0.5)) / r;
    if (up > 0.5 && t < 0.85) g.set(x, y, code('furDark', up > 0.8 ? 0 : 1));
    else if (up < -0.62) g.set(x, y, code('fur', 3));
  }
  // Shaggy back: tufts along the spine, leaning back like wind-blown fur.
  const nx = dy / len;
  const ny = -dx / len;
  for (const t of WOLF_RIG.spine) {
    const r = R.hipR + (R.chestR - R.hipR) * t;
    const bx = pose.hip[0] + dx * t + nx * (r - 0.8);
    const by = pose.hip[1] + dy * t + ny * (r - 0.8);
    capsule(g, bx, by, bx - 1.8, by - 1.6, 1.1, 0.35, 'furDark', { ...L, max: 1 });
  }
  return g;
}

function neck(pose: WolfPose): Grid {
  const g = fresh();
  const base = add(pose.chest, [1, -2]);
  capsule(g, base[0], base[1], pose.head[0], pose.head[1], WOLF_RIG.chestR - 1, WOLF_RIG.neckR, 'fur', { ...L, max: 2 });
  // Ruff: spiky tufts down the throat and over the nape.
  const tufts: ReadonlyArray<readonly [number, number, number, number]> = [
    [-1, -3.5, -2.2, -1.4],
    [-3, -2.5, -2.4, -0.6],
    [2.5, 3.5, 0.6, 2.4],
    [0, 4.5, -0.6, 2.6],
  ];
  for (const [ox, oy, tx, ty] of tufts) {
    const a = add(pose.head, [ox, oy]);
    capsule(g, a[0], a[1], a[0] + tx, a[1] + ty, 1.2, 0.45, 'fur', { ...L, bias: 0.1, max: 2 });
  }
  return g;
}

function tail(pose: WolfPose): Grid {
  const T = WOLF_RIG.tail;
  const g = fresh();
  const root = add(pose.hip, [-3.8, -2.2]);
  const lift = pose.tail * T.lift;
  const sway = Math.sin(pose.wave) * 1.2;
  const ctrl = add(root, [-T.length * 0.55, -1.5 - lift * 0.4]);
  const tip = add(root, [-T.length + Math.max(0, -pose.tail) * 4, 5.5 - lift + sway]);
  const steps = 12;
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const [x, y] = bezier(root, ctrl, tip, t);
    const r = T.rootR + (T.tipR - T.rootR) * t + Math.sin(t * Math.PI) * 1.1;
    for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
      const nx = (xx + 0.5 - x) / r;
      const ny = (yy + 0.5 - y) / r;
      if (nx * nx + ny * ny > 1) continue;
      const lit = nx * TOP_RIGHT.x + ny * TOP_RIGHT.y + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * TOP_RIGHT.z;
      g.set(xx, yy, t > 0.8 ? code('furDark', lit > 0.3 ? 1 : 0) : code('fur', Math.min(2, shadeOf(lit, 'fur'))));
    }
  }
  return g;
}

/** Draws one frame of the wolf, already mirrored to face left. */
export function drawWolf(pose: WolfPose): Grid {
  const R = WOLF_RIG;
  const shoulderN = add(pose.chest, [0.5, 1.5]);
  const shoulderF = add(pose.chest, [2, 1]);
  const hipN = add(pose.hip, [0.5, 1.5]);
  const hipF = add(pose.hip, [2, 1]);
  const head = fresh();
  const part = WOLF_HEADS[pose.face];
  placePart(head, part.grid, { pivot: part.pivot, at: pose.head, deg: pose.headDeg });
  const out = fresh();
  for (const p of [
    backLeg(hipF, pose.pawBF, R.farBias),
    frontLeg(shoulderF, pose.pawFF, R.farBias),
    tail(pose),
    torso(pose),
    neck(pose),
    backLeg(hipN, pose.pawBN, 0),
    frontLeg(shoulderN, pose.pawFN, 0),
    head,
  ]) stamp(out, p);
  return out.flipX();
}

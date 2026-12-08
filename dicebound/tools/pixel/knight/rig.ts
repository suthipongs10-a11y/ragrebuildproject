import { bezier, capsule, disc, ik } from '../draw';
import { Grid, stamp, type InnerLine } from '../grid';
import { placePart } from '../rotate';
import { code } from '../palette';
import { FRAME } from '../frame';
import { BOOT, BREASTPLATE, HELMET, HELMET_T2, PAULDRON, SHIELD, WEAPONS, type Part, type WeaponId } from './parts';
import type { KnightPose, P } from './pose';
import { drawCape, drawSmear, drawTabard } from './cloth';

/** Bone lengths and limb radii of the knight (art pixels). Chibi: big helm, short limbs. */
export const KNIGHT_RIG = {
  torso: 9,
  thigh: 4.2,
  shin: 4,
  upperArm: 4,
  forearm: 3.6,
  legR: 1.7,
  greaveR: 1.9,
  armR: 1.4,
  vambraceR: 1.7,
  fistR: 1.5,
  headR: 4.5,
  /** Far limbs sit in shade. */
  farBias: -0.3,
} as const;

/** Sub-layers back to front. Each belongs to one paper-doll slot; the weapon is drawn behind or in front per frame. */
export const KNIGHT_LAYERS = ['cape', 'weaponBack', 'body', 'armour', 'helmet', 'arm', 'armourArm', 'shield', 'weaponFront'] as const;
export type KnightLayer = (typeof KNIGHT_LAYERS)[number];
export const KNIGHT_SLOT: Record<KnightLayer, 'body' | 'armour' | 'helmet' | 'weapon' | 'shield'> = {
  cape: 'armour',
  weaponBack: 'weapon',
  body: 'body',
  armour: 'armour',
  helmet: 'helmet',
  arm: 'body',
  armourArm: 'armour',
  shield: 'shield',
  weaponFront: 'weapon',
};

export interface KnightLook {
  helmet: 't1' | 't2';
  /** Tier 2 wears a fuller plume. */
  plumeScale: number;
}

function rot(v: P, deg: number): P {
  const r = (deg * Math.PI) / 180;
  return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)];
}

function add(a: P, b: P): P {
  return [a[0] + b[0], a[1] + b[1]];
}

function fresh(): Grid {
  return new Grid(FRAME.size, FRAME.size);
}

/** Joint positions of a pose. */
export function skeleton(pose: KnightPose) {
  const R = KNIGHT_RIG;
  const neck = add(pose.hip, rot([0, -R.torso], pose.lean));
  const shoulderS = add(neck, rot([-2, 1.8], pose.lean));
  const shoulderW = add(neck, rot([1.5, 1.5], pose.lean));
  const hipN = add(pose.hip, rot([-0.5, 0], pose.lean));
  const hipF = add(pose.hip, rot([1, 0], pose.lean));
  return {
    neck,
    shoulderS,
    shoulderW,
    hipN,
    hipF,
    kneeN: ik(hipN, pose.footN, R.thigh, R.shin, pose.kneeN ?? -1),
    kneeF: ik(hipF, pose.footF, R.thigh, R.shin, pose.kneeF ?? -1),
    elbowS: ik(shoulderS, pose.handS, R.upperArm, R.forearm, pose.elbowS ?? 1),
    elbowW: ik(shoulderW, pose.handW, R.upperArm, R.forearm, pose.elbowW ?? 1),
  };
}

type Sk = ReturnType<typeof skeleton>;

function limb(a: P, b: P, c: P, r: number, mat: 'leather' | 'steel', bias = 0): Grid {
  const g = fresh();
  capsule(g, a[0], a[1], b[0], b[1], r, r * 0.92, mat, { bias, max: 2 });
  capsule(g, b[0], b[1], c[0], c[1], r * 0.92, r * 0.85, mat, { bias, max: 2 });
  return g;
}

function boot(foot: P, toe: number): Grid {
  return piece(BOOT, foot, toe);
}

function piece(part: Part, at: P, deg: number): Grid {
  const g = fresh();
  placePart(g, part.grid, { pivot: part.pivot, at, deg });
  return g;
}

function layerOf(pieces: ReadonlyArray<Grid | [Grid, InnerLine]>, below: Grid): Grid {
  const out = fresh();
  for (const p of pieces) {
    const [grid, inner] = Array.isArray(p) ? p : [p, 'self' as InnerLine];
    stamp(out, grid, inner, below);
  }
  return out;
}

function under(stack: Grid[]): Grid {
  const g = fresh();
  for (const s of stack) g.blit(s, 0, 0);
  return g;
}

/** Plume shape (art px at plume scale 1): sweep back, rise, thickness at root and tip, serrations along the tail. */
const PLUME = { back: 11, rise: 5.5, rootR: 3, tipR: 1.3, notchFrom: 0.55, notchEvery: 3 } as const;

/**
 * One sweeping plume: filled as a single mass, then shaded (lit top edge, dark underside) with a serrated underside on
 * its tail so it reads as feathers. The tip lags with `pose.wave` (secondary motion).
 */
function plume(sk: Sk, pose: KnightPose, look: KnightLook): Grid {
  const g = fresh();
  const head = pose.lean + (pose.tilt ?? 0);
  const root = add(sk.neck, rot([0, -13.5], head));
  const deg = head + (pose.plumeDroop ?? 0);
  const s = look.plumeScale;
  const sway = Math.sin(pose.wave) * 0.9;
  const ctrl = add(root, rot([-2.5 * s, (-PLUME.rise - pose.plume) * s], deg));
  const tip = add(root, rot([-PLUME.back * s - pose.plume * 3, -1 + pose.plume * 3 + sway], deg));
  const mid = code('plume', 1);
  const steps = 16;
  const tail: Array<[number, number]> = [];
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const [x, y] = bezier(root, ctrl, tip, t);
    const rad = Math.max(0.8, (PLUME.rootR + (PLUME.tipR - PLUME.rootR) * t) * Math.sqrt(s));
    for (let yy = Math.floor(y - rad); yy <= Math.ceil(y + rad); yy++) for (let xx = Math.floor(x - rad); xx <= Math.ceil(x + rad); xx++) {
      if (Math.hypot(xx + 0.5 - x, yy + 0.5 - y) <= rad) g.set(xx, yy, mid);
    }
    if (t >= PLUME.notchFrom) tail.push([Math.floor(x), Math.floor(y + rad)]);
  }
  // Feather notches: nick the underside of the tail every few pixels.
  tail.forEach(([x, y], i) => {
    if (i % PLUME.notchEvery === 0) for (let yy = y + 1; yy >= y - 1; yy--) if (g.get(x, yy)) {
      g.set(x, yy, 0);
      break;
    }
  });
  const out = fresh();
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (!g.get(x, y)) continue;
    const shade = !g.get(x, y - 1) ? (!g.get(x - 1, y) && x < root[0] ? 3 : 2) : !g.get(x, y + 1) ? 0 : 1;
    out.set(x, y, code('plume', shade));
  }
  disc(out, root[0], root[1] + 0.5, 1.3, 'trim', {});
  return out;
}

export interface KnightFrameLayers {
  layers: Record<KnightLayer, Grid>;
  /** Every weapon drawn for this pose (same frame, swappable). */
  weapons: Record<WeaponId, Grid>;
}

/** Draws every sub-layer of one frame of the knight. */
export function drawKnight(pose: KnightPose, look: KnightLook): KnightFrameLayers {
  const R = KNIGHT_RIG;
  const sk = skeleton(pose);
  const head = pose.lean + (pose.tilt ?? 0);

  const cape = layerOf([drawCape(sk.neck, pose)], fresh());
  const bodyPieces: Grid[] = [
    limb(sk.hipF, sk.kneeF, pose.footF, R.legR, 'leather', R.farBias),
    boot(pose.footF, pose.toeF ?? 0),
    limb(sk.shoulderW, sk.elbowW, pose.handW, R.armR, 'steel', R.farBias),
  ];
  const torso = fresh();
  capsule(torso, pose.hip[0], pose.hip[1] - 1, sk.neck[0], sk.neck[1] + 1, 3.6, 4.2, 'leather', { max: 2 });
  bodyPieces.push(torso, limb(sk.hipN, sk.kneeN, pose.footN, R.legR, 'leather'), boot(pose.footN, pose.toeN ?? 0));
  const face = fresh();
  const headAt = add(sk.neck, rot([0.5, -5], head));
  disc(face, headAt[0], headAt[1], R.headR, 'skin', {});
  bodyPieces.push(face);
  const body = layerOf(bodyPieces, cape);

  let stack = under([cape, body]);
  const greaveF = fresh();
  capsule(greaveF, sk.kneeF[0], sk.kneeF[1], pose.footF[0], pose.footF[1] - 0.5, R.greaveR, R.greaveR * 0.85, 'steel', { bias: R.farBias });
  const greaveN = fresh();
  capsule(greaveN, sk.kneeN[0], sk.kneeN[1], pose.footN[0], pose.footN[1] - 0.5, R.greaveR, R.greaveR * 0.85, 'steel');
  disc(greaveN, sk.kneeN[0], sk.kneeN[1], 1.6, 'trim', {});
  const armour = layerOf(
    [
      greaveF,
      greaveN,
      piece(PAULDRON, sk.shoulderW, pose.lean),
      piece(BREASTPLATE, pose.hip, pose.lean),
      drawTabard(pose.hip, pose),
    ],
    stack,
  );
  stack = under([stack, armour]);
  const helmet = layerOf([[piece(look.helmet === 't2' ? HELMET_T2 : HELMET, sk.neck, head), 'plum'], plume(sk, pose, look)], stack);
  stack = under([stack, helmet]);
  const arm = layerOf([limb(sk.shoulderS, sk.elbowS, pose.handS, R.armR, 'steel')], stack);
  stack = under([stack, arm]);
  const vambrace = fresh();
  capsule(vambrace, sk.elbowS[0], sk.elbowS[1], pose.handS[0], pose.handS[1], R.vambraceR, R.vambraceR * 0.9, 'steel');
  disc(vambrace, pose.handS[0], pose.handS[1], R.fistR, 'steel', { max: 2 });
  const armourArm = layerOf([vambrace, piece(PAULDRON, sk.shoulderS, pose.lean - 10)], stack);
  stack = under([stack, armourArm]);
  const shield = layerOf([[piece(SHIELD, pose.handS, pose.shieldDeg ?? 0), 'plum']], stack);

  const weapons = {} as Record<WeaponId, Grid>;
  for (const id of Object.keys(WEAPONS) as WeaponId[]) {
    const fist = fresh();
    disc(fist, pose.handW[0], pose.handW[1], R.fistR, 'steel', { max: 2 });
    const g = layerOf([[piece(WEAPONS[id], pose.handW, pose.weapon), 'plum'], fist], pose.weaponFront ? stack : under([cape]));
    if (pose.smear) drawSmear(g, sk.shoulderW, pose.smear);
    weapons[id] = g;
  }
  const empty = fresh();
  return {
    layers: { cape, weaponBack: empty, body, armour, helmet, arm, armourArm, shield, weaponFront: empty },
    weapons,
  };
}

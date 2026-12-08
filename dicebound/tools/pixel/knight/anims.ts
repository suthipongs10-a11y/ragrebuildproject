import type { KnightPose, P } from './pose';

/** Ankle row: the boot part hangs 3 px below its ankle pivot, so its sole lands on frame.baseline. */
const G = 43;

/** Rest stance everyone starts from: square shoulders, shield across the body, blade up and forward. */
const STAND: KnightPose = {
  hip: [21, 34],
  lean: 4,
  footN: [17, G],
  footF: [24.5, G],
  handW: [30, 29],
  handS: [27, 32],
  weapon: 40,
  cape: 0,
  wave: 0,
  plume: 0,
};

function pose(over: Partial<KnightPose>): KnightPose {
  return { ...STAND, ...over };
}

/** Leaning-back poses trail the plume off the back of the frame, falling ones throw the blade off the front: shift them. */
const ROOM = { back: 3, front: -2 } as const;

function shifted(p: KnightPose, dx: number): KnightPose {
  const m = (q: P): P => [q[0] + dx, q[1]];
  return { ...p, hip: m(p.hip), footN: m(p.footN), footF: m(p.footF), handW: m(p.handW), handS: m(p.handS) };
}

export interface Anim<T> {
  frames: T[];
  /** ms per frame. */
  ms: number[];
  loop: boolean;
  /** Frame on which the blow lands (attacks). */
  impact?: number;
  /** Frames allowed off the baseline (jumps, lying down). */
  airborne?: number[];
}

const RUN_WAVE = 1.05;

/** One run frame: hip height, both ankles (and toe tips), weapon hand swing (0 back .. 1 forward). */
function run(i: number, hipY: number, footN: P, footF: P, swing: number, toeN = 0, toeF = 0): KnightPose {
  return pose({
    hip: [21, hipY],
    lean: 12,
    footN,
    footF,
    toeN,
    toeF,
    handS: [28, hipY - 2.5],
    handW: [25 + swing * 4.5, hipY - 3 + (1 - swing) * 1.5],
    weapon: 30 + swing * 45,
    cape: 0.72 + Math.sin(i * RUN_WAVE * 2) * 0.08,
    wave: i * RUN_WAVE,
    plume: 0.85,
    kneeN: -1,
    kneeF: -1,
  });
}

export const KNIGHT_ANIMS: Record<string, Anim<KnightPose>> = {
  idle: {
    loop: true,
    ms: [220, 200, 220, 200],
    frames: [
      pose({}),
      pose({ hip: [21, 34.4], handW: [30, 29.4], handS: [27, 32.4], wave: 1.6, plume: 0.2, weapon: 42 }),
      pose({ hip: [21, 34.8], handW: [30, 29.8], handS: [27, 32.8], wave: 3.2, plume: 0.35, weapon: 43 }),
      pose({ hip: [21, 34.4], handW: [30, 29.4], handS: [27, 32.4], wave: 4.8, plume: 0.2, weapon: 42 }),
    ],
  },
  run: {
    loop: true,
    ms: [90, 90, 90, 90, 90, 90],
    frames: [
      run(0, 34.6, [15.5, 40.5], [27, G], 0.2, 30),
      run(1, 35.4, [17, 39], [24, G], 0.5, 10),
      run(2, 33.6, [24.5, 39.5], [19, G - 1], 0.9, 0, 25),
      run(3, 34.6, [27, G], [15.5, 40.5], 0.8, 0, 30),
      run(4, 35.4, [24, G], [17, 39], 0.5, 0, 10),
      run(5, 33.6, [19, G - 1], [24.5, 39.5], 0.1, 25),
    ],
  },
  attack: {
    loop: false,
    impact: 3,
    ms: [150, 100, 50, 90, 120, 150],
    frames: [
      // Anticipation: weight back, blade cocked over the shoulder.
      shifted(pose({ hip: [19.5, 35.2], lean: -8, tilt: -4, footN: [15.5, G], footF: [25.5, G], handW: [17.5, 25], weapon: -95, handS: [24.5, 32], cape: 0.1, plume: 0.35, wave: 0.5 }), ROOM.back),
      // Coil: the deepest crouch (squash) before the release.
      shifted(pose({ hip: [19, 36], lean: -13, tilt: -6, footN: [15.5, G], footF: [25.5, G], handW: [16.5, 25.5], weapon: -118, handS: [24, 32.5], cape: 0.05, plume: 0.25, wave: 1 }), ROOM.back),
      // Release: one smear frame, body stretched forward.
      pose({ hip: [23, 34.2], lean: 14, footN: [16.5, G], footF: [28, G], handW: [30.5, 26.5], weapon: 85, weaponFront: true, handS: [26, 33], cape: 0.45, plume: 0.9, wave: 1.6, smear: { from: -105, to: 82, inner: 9, outer: 17 } }),
      // Impact: blade through and down, last wisp of the smear.
      pose({ hip: [24, 35.2], lean: 20, tilt: 6, footN: [16.5, G], footF: [28.5, G], handW: [32, 33], weapon: 140, weaponFront: true, handS: [26.5, 34], cape: 0.6, plume: 1, wave: 2.2, smear: { from: 85, to: 140, inner: 12, outer: 16 } }),
      // Follow-through: the cape and plume catch up and overshoot.
      pose({ hip: [23.5, 35.6], lean: 16, tilt: 4, footN: [16.5, G], footF: [28.5, G], handW: [31, 33.5], weapon: 148, weaponFront: true, handS: [26.5, 33.5], cape: 0.35, plume: 0.6, wave: 3 }),
      // Recover toward guard.
      pose({ hip: [22, 34.6], lean: 8, footN: [16.5, G], footF: [26.5, G], handW: [30.5, 31], weapon: 75, handS: [27, 32.5], cape: 0.15, plume: 0.3, wave: 3.8 }),
    ],
  },
  hurt: {
    loop: false,
    ms: [120, 160],
    frames: [
      shifted(pose({ hip: [19.5, 34.6], lean: -14, tilt: -10, footN: [16, G], footF: [24, G], handW: [27, 30], weapon: 15, handS: [24.5, 31], cape: -0.2, plume: -0.4, wave: 2 }), ROOM.back),
      pose({ hip: [20, 35], lean: -6, tilt: -4, footN: [16.5, G], footF: [24, G], handW: [28.5, 30.5], weapon: 28, handS: [26, 32], cape: 0.15, plume: 0.4, wave: 3 }),
    ],
  },
  death: {
    loop: false,
    ms: [140, 160, 220, 140, 400],
    airborne: [3, 4],
    frames: [
      shifted(pose({ hip: [19.5, 34.8], lean: -16, tilt: -12, footN: [16, G], footF: [24, G], handW: [26.5, 31], weapon: 5, handS: [24, 31], cape: -0.2, plume: -0.5, wave: 2 }), ROOM.back),
      pose({ hip: [20.5, 37], lean: 8, tilt: 6, footN: [16.5, G], footF: [25, G], handW: [27.5, 36], weapon: 115, handS: [25, 35], cape: 0.1, plume: 0.4, wave: 3 }),
      pose({ hip: [20, 38.5], lean: 24, tilt: 14, footN: [13.5, G], footF: [25, G], kneeN: -1, handW: [28.5, 37], weapon: 118, handS: [25, 38], cape: 0.2, plume: 0.6, wave: 4 }),
      shifted(pose({ hip: [19, 39.5], lean: 58, tilt: 10, footN: [12, G], footF: [15.5, G], handW: [32, 39.5], weapon: 100, handS: [29, 40], shieldDeg: 40, cape: 0.5, plume: 0.9, plumeDroop: 25, wave: 5 }), ROOM.front),
      shifted(pose({ hip: [16, 38.2], lean: 86, tilt: 4, footN: [9.5, G - 1.5], footF: [11, 40.5], toeN: 60, toeF: 60, handW: [33, 41.5], weapon: 92, handS: [27, 39.5], shieldDeg: 85, cape: 0.95, plume: -1.3, plumeDroop: 70, wave: 5.5 }), ROOM.front - 1),
    ],
  },
  victory: {
    loop: true,
    ms: [260, 260],
    frames: [
      pose({ hip: [21, 34], lean: -2, tilt: -6, handW: [23.5, 18.5], weapon: -2, handS: [26, 32], cape: 0.2, plume: 0.4, wave: 1 }),
      pose({ hip: [21, 34.5], lean: -2, tilt: -5, handW: [23.5, 19], weapon: 2, handS: [26, 32.5], cape: 0.3, plume: 0.6, wave: 2.6 }),
    ],
  },
};

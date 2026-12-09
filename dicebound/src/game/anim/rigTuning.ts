/**
 * Cut-out rig animation (view only): key poses and loop settings for the knight rig. Angles are degrees clockwise
 * (a limb at 0 hangs straight down; `weapon` and `shield` are screen angles: 0 = blade up, 180 = blade down),
 * `x`/`y` move the whole body (ref px, see rig/knightParts.ts). Times are ms of game time.
 * A key pose lists only the channels it changes; the rest follow the idle/run loop underneath.
 */
import type { BoneId } from '../rig/knightParts';

export type PoseChannel = BoneId | 'x' | 'y';
export type KeyPose = Partial<Record<PoseChannel, number>>;
export type KeyEase = 'in' | 'out' | 'inOut';

export interface RigKey {
  pose: KeyPose;
  /** When the pose is reached: ms from the start, or a share of the move's length when `share` is set on the move. */
  at: number;
  ease: KeyEase;
}

/** Standing still: sword down along the leg, shield at the side (the reference pose). */
const REST: KeyPose = {
  pelvis: 0, torso: 0, head: 0, cape: 0,
  armB_up: 12, armB_lo: 8, fistB: 0, shield: 0,
  armF_up: -14, armF_lo: -36, fistF: -8, weapon: 180,
  legF_th: 0, legF_sh: 0, legB_th: 0, legB_sh: 0, x: 0, y: 0,
};

/**
 * Battle stance laid over REST, like the painted knight's idle: feet apart, a little crouched, sword held forward and up,
 * shield brought in front.
 */
const GUARD: KeyPose = {
  torso: 3, head: -2, armF_up: -48, armF_lo: -62, fistF: -4, weapon: 52,
  armB_up: 4, armB_lo: -4, shield: -4, legF_th: -14, legF_sh: 10, legB_th: 15, legB_sh: 4, y: 8,
};

/** Sword cocked back over the shoulder, weight on the back foot. */
const WINDUP: KeyPose = {
  torso: -9, head: -5, cape: 6, armF_up: 150, armF_lo: 28, fistF: 10, weapon: 255,
  armB_up: -14, armB_lo: 22, shield: -6, legF_th: -14, legF_sh: 12, legB_th: 10, legB_sh: 8, x: -8, y: 6,
};

/** The blow: arm thrown forward level, blade out front, lunging on the front leg. Angles keep winding up from WINDUP. */
const STRIKE: KeyPose = {
  torso: 14, head: 8, cape: 18, armF_up: 262, armF_lo: -6, fistF: -6, weapon: 455,
  armB_up: 26, armB_lo: 18, shield: 6, legF_th: -32, legF_sh: 24, legB_th: 26, legB_sh: 14, x: 16, y: 14,
};

/** Carried through, blade sweeping low. */
const FOLLOW: KeyPose = {
  torso: 18, head: 10, cape: 22, armF_up: 318, armF_lo: -16, fistF: -10, weapon: 520,
  armB_up: 30, armB_lo: 14, legF_th: -30, legF_sh: 22, legB_th: 26, legB_sh: 14, x: 18, y: 16,
};

const RECOIL: KeyPose = {
  torso: -16, head: -18, cape: -10, armF_up: 24, armF_lo: -22, weapon: 205, armB_up: -22, armB_lo: 26, shield: -10,
  legF_th: 8, legB_th: -6, legB_sh: 10, x: -10, y: 4,
};

const BUCKLE: KeyPose = {
  torso: 26, head: 24, cape: 10, armF_up: 18, armF_lo: 12, weapon: 120, armB_up: 22, armB_lo: 10, shield: 20,
  legF_th: -38, legF_sh: 72, legB_th: -22, legB_sh: 64, y: 52,
};

const FALLEN: KeyPose = {
  pelvis: -22, torso: 40, head: 34, cape: 24, armF_up: 40, armF_lo: 24, weapon: 95, armB_up: 34, shield: 40,
  legF_th: -48, legF_sh: 92, legB_th: -36, legB_sh: 84, y: 92,
};

/** Sword thrust to the sky, chin up. */
const RAISE: KeyPose = {
  torso: -6, head: -12, cape: 8, armF_up: 172, armF_lo: 6, fistF: 0, weapon: 0,
  armB_up: -16, armB_lo: 24, shield: -8, legF_th: -9, legB_th: 9,
};

export const RIG_TUNING = {
  rest: REST,
  stance: GUARD,
  /** Breathing: period, body rise (ref px) and the small sway of torso, head, arms and cape. */
  idle: { period: 1600, rise: 3, torso: 1.2, head: 1.8, headLag: 0.6, arm: 2, cape: 3, capePeriod: 2300 },
  /** Run loop: strides per second, leg swing, knee bend, arm swing, forward lean, bob height (ref px), cape trail. */
  run: { stridesPerSec: 3.2, thigh: 34, knee: 46, kneeBase: 8, arm: 22, lean: 9, headLean: -6, bob: 10, cape: 26, capeFlap: 6 },
  /** Cross-fade when the loop changes (idle <-> run) or a move ends and hands back to the loop. */
  blendMs: 120,
  /** Attack keys are placed on the actor's own swing beats: wind-up = crouch, strike = lunge, follow = hold; then `recover`. */
  attack: { windup: WINDUP, strike: STRIKE, follow: FOLLOW },
  /** Hurt: reach the recoil at this share of the knockback time, then settle back by its end. */
  hurt: { pose: RECOIL, peak: 0.3 },
  /** Death: buckle at the knees, then topple; the actor's squash and fade run on top, then the poof. */
  death: { keys: [{ pose: BUCKLE, at: 0.35, ease: 'out' }, { pose: FALLEN, at: 1, ease: 'in' }] as RigKey[] },
  victory: { pose: RAISE, ms: 320 },
  /** The far arm and leg are tinted this much darker (multiply). */
  backTint: 0xb4aac4,
  /** Tap area around the rig (actor-frame px, feet at the bottom middle). */
  hitBox: { width: 120, height: 196 },
} as const;

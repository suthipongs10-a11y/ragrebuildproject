import { RIG_TUNING, type KeyEase, type KeyPose, type PoseChannel, type RigKey } from '../anim/rigTuning';
import { easeIn, easeInOut, easeOut, type Ease } from '../anim/tween';
import { KNIGHT_BONES } from './knightParts';

/** One number per bone angle, then the body offset. */
export const CHANNELS: readonly PoseChannel[] = [...KNIGHT_BONES.map((b) => b.id), 'x', 'y'];
const INDEX = Object.fromEntries(CHANNELS.map((id, i) => [id, i])) as Record<PoseChannel, number>;
const ANGLES = KNIGHT_BONES.length;
const MAX_KEYS = 3;
const TAU = Math.PI * 2;
const EASES: Record<KeyEase, Ease> = { in: easeIn, out: easeOut, inOut: easeInOut };

export type RigMove = 'attack' | 'hurt' | 'death' | 'victory';

/** The actor's swing beats (same shape as Actor's AttackTiming). */
export interface SwingBeats {
  crouch: number;
  lunge: number;
  hold: number;
  recover: number;
}

function fill(out: Float64Array, pose: KeyPose): void {
  for (let i = 0; i < CHANNELS.length; i++) out[i] = pose[CHANNELS[i] as PoseChannel] ?? 0;
}

/** Angle channels take the short way round when blending between unrelated poses; key-to-key moves wind on as authored. */
function blend(a: number, b: number, t: number, channel: number): number {
  if (channel >= ANGLES) return a + (b - a) * t;
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
}

/**
 * Pose of the rig over time: a loop (idle breathing or the run cycle) with one move on top (attack, hurt, death,
 * victory) built from key poses. Every array is allocated once; `update` only writes numbers.
 */
export class RigMotion {
  /** The pose to draw, channel order = CHANNELS. */
  readonly out = new Float64Array(CHANNELS.length);
  private readonly rest = new Float64Array(CHANNELS.length);
  private readonly base = new Float64Array(CHANNELS.length);
  private readonly baseFrom = new Float64Array(CHANNELS.length);
  private readonly from = new Float64Array(CHANNELS.length);
  private readonly keyPose: KeyPose[] = [];
  private readonly keyAt = new Float64Array(MAX_KEYS);
  private readonly keyEase: Ease[] = [];
  private keys = 0;
  private move: RigMove | null = null;
  private moveStart = 0;
  /** Ms to blend back to the loop after the last key; negative holds the last pose. */
  private recover = 0;
  private running = false;
  private loopSince = -Infinity;
  /** -1 while running towards the left (the run back): the legs cycle the other way. */
  private dir = 1;
  private now = 0;

  constructor() {
    this.setStance(true);
  }

  /** On: the battle stance; off: the reference pose (the lab checks proportions with it). */
  setStance(on: boolean): void {
    fill(this.rest, RIG_TUNING.rest);
    if (on) for (const [id, value] of Object.entries(RIG_TUNING.stance)) this.rest[INDEX[id as PoseChannel]] = value;
    this.out.set(this.rest);
    this.base.set(this.rest);
  }

  get current(): RigMove | null {
    return this.move;
  }

  setRunning(on: boolean, dir: number): void {
    this.dir = dir < 0 ? -1 : 1;
    if (on === this.running) return;
    this.running = on;
    this.baseFrom.set(this.base);
    this.loopSince = this.now;
  }

  /** Starts a move now; `beats` places the attack keys, `ms` is the length of the others. */
  play(move: RigMove, ms: number, beats?: SwingBeats): void {
    this.from.set(this.out);
    this.move = move;
    this.moveStart = this.now;
    this.keys = 0;
    if (move === 'attack' && beats) {
      const { windup, strike, follow } = RIG_TUNING.attack;
      this.key(windup, beats.crouch, 'out');
      this.key(strike, beats.crouch + beats.lunge, 'in');
      this.key(follow, beats.crouch + beats.lunge + beats.hold, 'out');
      this.recover = beats.recover;
    } else if (move === 'hurt') {
      const { pose, peak } = RIG_TUNING.hurt;
      this.key(pose, ms * peak, 'out');
      this.recover = ms * (1 - peak);
    } else if (move === 'death') {
      for (const k of RIG_TUNING.death.keys as readonly RigKey[]) this.key(k.pose, k.at * ms, k.ease);
      this.recover = -1;
    } else {
      this.key(RIG_TUNING.victory.pose, RIG_TUNING.victory.ms, 'out');
      this.recover = -1;
    }
  }

  /** Lets go of a held pose (victory): eases back into the loop from wherever the rig is. */
  release(): void {
    if (!this.move || this.move === 'death') return;
    this.move = null;
    this.baseFrom.set(this.out);
    this.loopSince = this.now;
  }

  /** Back to the plain loop at once (a revive). */
  reset(): void {
    this.move = null;
    this.loopSince = -Infinity;
    this.from.set(this.rest);
    this.out.set(this.rest);
  }

  private key(pose: KeyPose, at: number, ease: KeyEase): void {
    this.keyPose[this.keys] = pose;
    this.keyAt[this.keys] = Math.max(1, at);
    this.keyEase[this.keys] = EASES[ease];
    this.keys++;
  }

  update(now: number): void {
    this.now = now;
    this.loopPose(now);
    const out = this.out;
    if (!this.move) {
      out.set(this.base);
      return;
    }
    const t = now - this.moveStart;
    const last = this.keys - 1;
    if (t >= (this.keyAt[last] as number)) {
      const lastPose = this.keyPose[last] as KeyPose;
      const u = this.recover < 0 ? 0 : (t - (this.keyAt[last] as number)) / Math.max(1, this.recover);
      if (u >= 1) {
        this.move = null;
        out.set(this.base);
        return;
      }
      const k = easeInOut(u);
      for (let c = 0; c < out.length; c++) out[c] = blend(lastPose[CHANNELS[c] as PoseChannel] ?? (this.base[c] as number), this.base[c] as number, k, c);
      return;
    }
    let i = 0;
    while (t >= (this.keyAt[i] as number)) i++;
    const startAt = i === 0 ? 0 : (this.keyAt[i - 1] as number);
    const k = (this.keyEase[i] as Ease)((t - startAt) / ((this.keyAt[i] as number) - startAt));
    const to = this.keyPose[i] as KeyPose;
    const prev = i === 0 ? null : (this.keyPose[i - 1] as KeyPose);
    for (let c = 0; c < out.length; c++) {
      const ch = CHANNELS[c] as PoseChannel;
      const b = to[ch] ?? (this.base[c] as number);
      if (prev) out[c] = (prev[ch] ?? (this.base[c] as number)) + (b - (prev[ch] ?? (this.base[c] as number))) * k;
      else out[c] = blend(this.from[c] as number, b, k, c);
    }
  }

  /** The loop under every move: breathing or the run cycle, cross-faded when it changes. */
  private loopPose(now: number): void {
    const base = this.base;
    base.set(this.rest);
    if (this.running) this.runPose(now);
    else this.idlePose(now);
    const fade = (now - this.loopSince) / RIG_TUNING.blendMs;
    if (fade < 1) {
      const k = easeInOut(Math.max(0, fade));
      for (let c = 0; c < base.length; c++) base[c] = blend(this.baseFrom[c] as number, base[c] as number, k, c);
    }
  }

  private add(id: PoseChannel, value: number): void {
    const c = INDEX[id];
    this.base[c] = (this.base[c] as number) + value;
  }

  private idlePose(now: number): void {
    const s = RIG_TUNING.idle;
    const ph = (now / s.period) * TAU;
    const b = Math.sin(ph);
    this.add('torso', s.torso * b);
    this.add('head', s.head * Math.sin(ph - s.headLag));
    this.add('armF_up', s.arm * b);
    this.add('armB_up', -s.arm * b);
    this.add('cape', s.cape * Math.sin((now / s.capePeriod) * TAU));
    this.add('y', -s.rise * (0.5 + 0.5 * b));
  }

  private runPose(now: number): void {
    const s = RIG_TUNING.run;
    const p = (now / 1000) * s.stridesPerSec * TAU * this.dir;
    const sin = Math.sin(p);
    const cos = Math.cos(p);
    this.add('legF_th', s.thigh * sin);
    this.add('legB_th', -s.thigh * sin);
    this.add('legF_sh', s.kneeBase + s.knee * Math.max(0, -cos * this.dir));
    this.add('legB_sh', s.kneeBase + s.knee * Math.max(0, cos * this.dir));
    this.add('armF_up', s.arm * sin);
    this.add('armB_up', -s.arm * sin);
    this.add('torso', s.lean * this.dir);
    this.add('head', s.headLean * this.dir);
    this.add('cape', s.cape * this.dir + s.capeFlap * Math.sin(p * 2));
    this.add('y', -s.bob * Math.abs(sin));
  }
}

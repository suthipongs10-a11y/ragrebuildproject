import { TITLE } from '../anim/titleTuning';
import { easeInOut } from '../anim/tween';

/** Where the tour is at a moment: which stop, and how far into its hold or glide. All pure, so it can be tested. */
export interface Beat {
  /** Absolute slot number (grows forever); one slot is a hold plus the glide that follows it. */
  slot: number;
  /** Index of the stop being held, or being left during a glide. */
  stop: number;
  /** The stop a glide heads to (equals `stop` during a hold). */
  next: number;
  /** Ms since the camera arrived at `stop` (past `holdMs` while gliding). */
  since: number;
  /** 0..1 progress of the glide, raw; 0 during a hold. */
  glide: number;
}

export function beatAt(timeMs: number, count: number, holdMs: number = TITLE.holdMs, moveMs: number = TITLE.moveMs): Beat {
  const slotMs = holdMs + moveMs;
  const t = Math.max(0, timeMs);
  const slot = Math.floor(t / slotMs);
  const within = t - slot * slotMs;
  const stop = slot % count;
  const gliding = within > holdMs;
  return { slot, stop, next: gliding ? (stop + 1) % count : stop, since: within, glide: gliding ? (within - holdMs) / moveMs : 0 };
}

/**
 * Alpha of stop `index`'s backdrop in the Ken Burns fallback, and how far through its life it is (0..1).
 * A backdrop lives from one glide before its hold to one glide after it, so neighbours crossfade while the tour moves.
 */
export function backdropLife(timeMs: number, index: number, count: number, holdMs: number = TITLE.holdMs, moveMs: number = TITLE.moveMs): { alpha: number; life: number } {
  const slotMs = holdMs + moveMs;
  const loop = slotMs * count;
  const lifeMs = holdMs + moveMs * 2;
  const r = (((timeMs - index * slotMs + moveMs) % loop) + loop) % loop;
  if (r >= lifeMs) return { alpha: 0, life: 0 };
  const alpha = r < moveMs ? easeInOut(r / moveMs) : r > moveMs + holdMs ? 1 - easeInOut((r - moveMs - holdMs) / moveMs) : 1;
  return { alpha, life: r / lifeMs };
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** How far a boss reveal has come in (`inP`) and gone out (`outP`) `since` ms after the camera arrived. */
export function revealPhase(since: number): { inP: number; outP: number } {
  const r = TITLE.reveal;
  return { inP: clamp01((since - r.delayMs) / r.inMs), outP: clamp01((since - (TITLE.holdMs - r.outMs)) / r.outMs) };
}

/** Camera centre (normalised map coords) and zoom for a beat, given the stop centres. */
export function cameraAt(beat: Beat, centres: ReadonlyArray<{ x: number; y: number }>): { x: number; y: number; zoom: number } {
  const from = centres[beat.stop];
  const to = centres[beat.next];
  if (!from || !to) return { x: 0.5, y: 0.5, zoom: TITLE.zoom };
  const e = easeInOut(beat.glide);
  const holdT = Math.min(1, beat.since / TITLE.holdMs);
  const dip = Math.sin(Math.PI * beat.glide) * TITLE.glideDip;
  return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, zoom: TITLE.zoom * (1 + TITLE.holdZoom * easeInOut(holdT) - dip) };
}

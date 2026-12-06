/**
 * Hits a plate swallowed. The sim announces the plate (PlatesChanged "block") just before the zero-damage hit, so the
 * plate cue marks the target here and the hit, when it lands, shows the block instead of a "0".
 */
const pending = new Map<number, number>();
let handler: ((uid: number, plates: number) => void) | null = null;

/** The next team hit on `uid` was swallowed; `plates` are what is left. */
export function markBlocked(uid: number, plates: number): void {
  pending.set(uid, plates);
}

/** Who plays the block when the hit lands (the frost cues). */
export function onBlockedHit(play: ((uid: number, plates: number) => void) | null): void {
  handler = play;
}

/** True when this hit was swallowed (its block has now been played); the caller then shows no damage number. */
export function takeBlocked(uid: number): boolean {
  const plates = pending.get(uid);
  if (plates === undefined) return false;
  pending.delete(uid);
  handler?.(uid, plates);
  return true;
}

/** A batch ended: nothing may stay marked into the next one. */
export function clearBlocked(): void {
  pending.clear();
}

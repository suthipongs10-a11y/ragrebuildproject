/** How a sound plays: `rate` is the playback rate (above 1 is faster and higher), `gain` scales its volume. */
export interface SfxPlay {
  rate?: number | undefined;
  gain?: number | undefined;
}

export type SfxSink = (id: string, opts?: SfxPlay) => void;

let sink: SfxSink = () => undefined;

/**
 * The one way the game layer makes a sound: the scene (or the Skill Lab) installs the app's player here, and every
 * view calls `sfx()` on the frame the thing it belongs to is drawn. Nothing else plays combat or board sounds, so a
 * sound can never be heard twice (once from the event and once from the view) or ahead of its picture.
 */
export function setSfxSink(next: SfxSink): void {
  sink = next;
}

/** Plays `id` now; null/undefined/empty plays nothing (a table that has no sound for this moment). */
export function sfx(id: string | null | undefined, opts?: SfxPlay): void {
  if (id) sink(id, opts);
}

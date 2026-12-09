/**
 * How tall every fighter is drawn (view only). The art fills its cell differently from creature to creature, so the
 * battle measures each sprite's visible height (`spriteHeights.json`, made by tools/assets/measure-heights.ts) and
 * scales it to the target of its size class. Heights are battle-panel px of the visible body, before the depth scale.
 */
export type SizeClass = 'tiny' | 'small' | 'medium' | 'large';

export const SIZE_TUNING = {
  /** Every hero class and tier stands this tall (the rig knight is drawn to the same height). */
  hero: 155,
  classes: { tiny: 80, small: 110, medium: 140, large: 185 } as Record<SizeClass, number>,
  /** Every boss, whatever its art: one height that fits the panel. */
  boss: 350,
  /** Class for a monster missing from `monsterClasses.ts`. */
  fallbackClass: 'medium' as SizeClass,
  /** Height assumed for art with no measurement (px in the frame). */
  fallbackArtHeight: 190,
  /** A flyer hovers this far above the ground line of its spot (px). */
  flyLift: 44,
  /** Smallest scale an actor may get (keeps its HP bar legible). */
  minScale: 0.3,
} as const;

/** The panel's height: no target may exceed it. */
export const SIZE_PANEL_HEIGHT = 660;

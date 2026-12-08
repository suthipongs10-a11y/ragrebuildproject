/**
 * Pixel Lab (prototype page, pixellab.html): layout and timings of the scripted pixel duel. Not used by the game.
 * Distances are battle-panel px (the panel is drawn 1:1 at the game's 1920x1080 design size).
 */
export const PIXEL_LAB = {
  /** Battle backdrop of Act 1. */
  backdrop: 'bg_act1_desert',
  /** Canvas sections stacked under each other. */
  arena: { width: 1096, height: 660 },
  compare: { height: 360, groundY: 330, painterly: [150, 400], pixel: [700, 950], labelY: 16 },
  viewer: { cellW: 274, cellH: 260, scale: 5, perRow: 4, labelY: 6, footY: 236 },
  /** Wolves on the first three enemy spots. */
  wolves: 3,
  /** Contact shadow under a pixel fighter: width share of the 48 px frame, height share of the width, alpha. */
  shadow: { width: 0.62, aspect: 0.28, alpha: 0.32, drop: 2 },
  /** Knight aura: an existing looping effect, size in px, lift above the feet, frame time (ms). */
  aura: { fx: 'fx_aura_def', size: 230, lift: 70, frameMs: 90, alpha: 0.85 },
  duel: {
    /** Pause before each round, and between beats. */
    rest: 900,
    beat: 260,
    /** Px per second while running in and back. */
    runSpeed: 520,
    /** Where the knight stops: this far in front of the target's feet (scaled frame px). */
    reach: 125,
    /** Wolf lunge: how far it springs at the knight and how long the jump takes. */
    lunge: { distance: 70, out: 140, back: 220 },
    /** Knockback of a hit fighter (px) and its time out/back (ms). */
    knockback: { distance: 22, out: 90, back: 200 },
    /** White flash on a hit (ms) and the freeze-frame that sells the blow. */
    flash: 70,
    hitStop: 70,
    /** Damage shown in the floats (cosmetic: this page has no sim). */
    damage: { knight: 14, wolf: 6 },
    /** Hits a wolf takes before it falls. */
    wolfHits: 2,
    /** Effects from the current fx set: id, scale (of the 256 px art), lift above the feet. */
    slash: { fx: 'fx_slash', scale: 0.95, lift: 55 },
    bite: { fx: 'fx_arrow_hit', scale: 0.75, lift: 70 },
    poof: { fx: 'fx_death_poof', scale: 0.7, lift: 40 },
    /** A fallen wolf stays this long, then fades over `fade`. */
    corpse: 700,
    fade: 300,
    /** A new wolf trots in from off-screen right. */
    enterFrom: 520,
    float: { lift: 150, damageSize: 34 },
    shake: { amount: 6, duration: 160 },
  },
  /** Game-speed buttons. */
  speeds: [1, 2],
} as const;

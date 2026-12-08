/**
 * The two altar dragons: their place over the battle, their moves, and the awakening cut-in.
 * Battle values are battle-panel pixels (the panel is 1096x660); cut-in values are 1920x1080 design pixels. Times in ms.
 */
export const DRAGON_TUNING = {
  /**
   * Hover spot: x from the front of the team line, feet height (panel y). Art is 512 px cells, drawn at `scale`
   * per dragon so either one is about 1.6 heroes tall and stays inside the panel (clear of the bag button, top right).
   */
  spot: { x: -280, y: 352 },
  scale: { ashmaw: 1.0, moonscale: 0.95 } as Record<string, number>,
  defaultScale: 1,
  /** HP bar width on screen (divided by the scale when drawn). */
  barWidth: 150,
  /** A small flyer out at the same time moves to this x (from the team front) so the two never overlap. */
  smallFlyerX: -6,
  bob: 16,
  bobPeriod: 2400,
  /** Battle start: swoops in from beyond the left edge on the `enter` frame. */
  enter: { fromX: -360, dip: 70, duration: 760, calmFade: 260 },
  /** Bite: a lunge part of the way to the target, on the `attack` frame. */
  bite: { reach: 0.38, dip: 60, out: 150, hold: 90, back: 220 },
  /**
   * Frame motion (art request 21), all in ms of game time (they scale with the game speed).
   * `flyMs`: one frame of the fly loop per dragon; reduced motion holds fly_0 instead of looping.
   * Each sequence lists the time every frame stays up; a missing frame is skipped, and the old still pose stands in.
   */
  motion: {
    flyMs: { ashmaw: 110, moonscale: 150 } as Record<string, number>,
    flyMsDefault: 130,
    /** The motion frames keep their place in the 512 cell, so they float above the feet line of the still frames: drop them by this much (art px). */
    drop: { ashmaw: 105, moonscale: 85 } as Record<string, number>,
    /** Ashmaw: windup, inhale, then breath_0 (the flame starts) and breath_1 (held for the flame's length), then recover. */
    breathSteps: { windup: 150, inhale: 170, breath0: 160, recover: 170 },
    /** Ashmaw's bite: `bite` on the lunge, `recover` on the way back. */
    biteRecover: 120,
    /** Moonscale: coil, rise, cast_0 (ends when the domes open), then cast_1, cast_2 and recover. */
    castSteps: { coil: 110, rise: 110, cast0: 260, cast1: 200, cast2: 220, recover: 120 },
  },
  /** Fire breath from the mouth (offset from the feet, before scale) across the enemy line. */
  breath: { mouthX: 97, mouthY: -102, frameW: 256, thickness: 1.7, anchorX: 0.03, aimLift: 70, frameMs: 70, shake: 9, holdAfter: 120 },
  /** Moon shield: the dome over each shielded unit, and the cast pose time. */
  moon: { lift: 92, scale: 0.92, cast: 260, gap: 70, hold: 420 },
  /** Awakening cut-in (design pixels). */
  cutIn: {
    dimAlpha: 0.9,
    portraitH: 820,
    portraitX: 1300,
    portraitFromX: 2400,
    portraitY: 1080,
    slide: 420,
    hold: 1600,
    holdCalm: 900,
    fade: 320,
    nameX: 120,
    nameY: 430,
    nameSize: 112,
    titleSize: 52,
    titleGap: 18,
    kickerSize: 40,
    kickerGap: 16,
    textW: 980,
    textSlide: 120,
    sparks: 36,
    sparkSize: 7,
    sparkLife: 1400,
    sparkSpeed: 0.32,
    sparkRise: 0.12,
    gold: 0xffd36a,
    /** The optional colour band (the fortune spirits' cut-in): centre height, thickness, slant, slide-in and edges. */
    bandY: 560,
    bandH: 520,
    bandSkew: 150,
    bandAlpha: 0.42,
    bandSlide: 600,
    bandEdge: 6,
    bandEdgeAlpha: 0.75,
  },
} as const;

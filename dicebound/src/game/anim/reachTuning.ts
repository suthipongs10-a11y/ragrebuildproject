/**
 * The Ebbing Reach: the tide board, its monsters and its two bosses.
 * Board values are board-local pixels (the board is 680 px), battle values battle-panel pixels (1096x660),
 * forecast values design pixels (1920x1080). Times in ms.
 */
export const REACH_TUNING = {
  colors: {
    sea: 0x5fd4e6,
    deep: 0x2a7fd0,
    foam: 0xe6fbff,
    pearl: 0xf3e9ff,
    clam: 0xff8f6b,
    mark: 0xffd34a,
    entangle: 0x9be36b,
    /** Body tint of an entangled unit. */
    entangleTint: 0xa8f08a,
    surge: 0x6fe3ff,
    shell: 0xffcf8a,
    resist: 0xd9e4ff,
    toll: 0x7af2d0,
    absorbed: 0x8fd0ff,
    exposed: 0xffb347,
    sheltered: 0x9fdcff,
    submerged: 0x8fc7ff,
  },
  board: {
    /** Overlays are drawn a little larger than the tile so their rim sits on the tile frame. */
    overlayScale: 1.12,
    /** The submerged art is an opaque square: drawn see-through so the tile icon stays readable. */
    submergedAlpha: 0.45,
    /** Shoal glow at ebb breathes between these alphas. */
    glow: { period: 1800, min: 0.55, max: 1 },
    /** Overlay cross-fade when the tide turns; the receding foam lingers a little at ebb. */
    swap: { time: 420, recede: 700, recedeAlpha: 0.9 },
    /** The turn sweep: one wave per tile, left to right. */
    sweep: { stagger: 55, scale: 1.15, hold: 260 },
    /** Big word over the board's middle as the tide turns. */
    word: { lift: 0, size: 64 },
    /** Pawn carried by the water: time per tile, and the splash left on each tile. */
    slide: { step: 150, splashScale: 0.55, lift: 0.36 },
    pearl: { popLift: 46, hold: 420, clamFx: 0.9 },
  },
  /** Forecast strip at the battle panel's top-left, under the held-charm row (the wind indicator's place; no map has both). */
  forecast: {
    /** Rolls shown: the coming one and the two after it. */
    rolls: 3,
    x: 836,
    y: 186,
    token: 64,
    first: 84,
    gap: 12,
    padX: 16,
    padY: 10,
    radius: 14,
    line: 4,
    plate: 0x0f2232,
    plateAlpha: 0.88,
    font: 40,
    labelGap: 16,
    pop: { time: 260, scale: 1.2 },
  },
  /** Status icons beside a fighter's HP bar (stacked upward) and text badges above it. */
  status: { icon: 40, x: 30, y: -2, stack: 38, badgeLift: 30, badgeX: 0, badgePadX: 10, badgePadY: 4, badgeAlpha: 0.8 },
  surge: { auraScale: 1.1, lift: 60, hold: 200 },
  /** Two (or more) units changing places: each arcs over to its new spot. */
  reorder: { time: 520, height: 90 },
  undertow: { pullHold: 260, fxScale: 1.4, travel: 420, lift: 140 },
  broadside: { windup: 320, stagger: 110, fxScale: 1.25, lift: 90 },
  /** Things rising out of the water: a boss intro, gunners. */
  rise: {
    time: 640,
    depth: 120,
    splashScale: 1.6,
    introHold: 520,
    gunnerSplash: 1.1,
    /** Gunners board the admiral's deck at these offsets from him (a row back, so their bars sit above his badge). */
    deck: [
      { dx: -120, dy: -60 },
      { dx: 50, dy: -60 },
    ],
  },
  /** The boss name card accent. */
  intro: { accent: 0x5fd4e6 },
  bell: {
    pip: { size: 34, gap: 4, lift: 22 },
    toll: { fxScale: 0.8, lift: 150, hold: 160, lightTime: 220 },
    great: { special: 260, fxScale: 2.6, shake: 18, hitGap: 70, hold: 380 },
    phase: { flash: 0.55, flashTime: 420, bannerHold: 1300, bannerHoldCalm: 700 },
    dive: { hold: 360, splashScale: 2.4, splashLift: 40, sinkTime: 380 },
    surface: { hold: 320, splashScale: 2.4 },
    defeat: { sink: 220, time: 1600 },
    /** Hollow Bell art sits wide: pips and badges need room for its 260 px bar. */
    badgeX: 0,
  },
} as const;

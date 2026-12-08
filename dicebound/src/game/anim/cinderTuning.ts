/**
 * Cinderfrost Deeps: the frostcrust board, its monsters and its two bosses.
 * Board values are board-local pixels (the board is 680 px), battle values battle-panel pixels (1096x660). Times in ms.
 */
export const CINDER_TUNING = {
  colors: {
    ice: 0x9fe4ff,
    iceDeep: 0x3d8fd6,
    molten: 0xff8a2a,
    ember: 0xffc35a,
    awaken: 0xfff1c2,
    slag: 0x5a4a44,
    rally: 0xff9a3c,
    blocked: 0xd8ecff,
    halved: 0x9fe4ff,
    burn: 0xff7b3a,
    stolen: 0xff6b5e,
    /** Body tint of a chilled unit. */
    chill: 0xa8d8ff,
    /** Warm wash over the backdrop once Kaldrith wakes. */
    warmBackdrop: 0xffc6a0,
  },
  board: {
    /** Overlays are drawn this much larger than the tile so their rim sits on the tile frame. */
    overlayScale: 1.12,
    crustAlpha: 0.92,
    /** Freeze-in: each tile drops in from this scale, one after another. */
    freeze: { stagger: 70, time: 260, fromScale: 1.5, fade: 320 },
    shatter: { fxScale: 1.1, moltenIn: 260, popLift: 46, hold: 360 },
    /** Slow breathing glow of a molten tile: an additive copy of the rim, its alpha between min and max. */
    pulse: { period: 1600, min: 0.1, max: 0.75 },
    used: { popLift: 40, fade: 420 },
  },
  /** Frame round the board: drawn at the board's size under the tiles. */
  frame: { scale: 1 },
  /** Icon-and-number pop (dust gained, stolen, shattered). */
  dustPop: { icon: 44, font: 34, gap: 6, rise: 70, time: 1100, pool: 6 },
  burn: { fxScale: 0.8, lift: 80, gap: 70 },
  chill: { flake: 13, line: 3, x: 36, y: -6 },
  rally: { auraScale: 1.15, lift: 60, hold: 260 },
  plates: { size: 12, gap: 6, lift: 14, line: 2 },
  block: { fxScale: 0.9, lift: 120 },
  shell: { color: 0xff9a3c, alpha: 0.38, rx: 70, ry: 22, lift: 6 },
  crack: { cooledHold: 120 },
  pool: { width: 520, alpha: 0.9, fadeIn: 260, fadeOut: 420, y: 22, burstHold: 160 },
  flee: { dx: 520, dy: -520, time: 720, iconLift: 60 },
  shielded: { rx: 220, ry: 70, lift: 8, alpha: 0.42, line: 5, badgeLift: 26, badgeX: 105, pulse: 1400 },
  /** Pillars step out in front of their big boss (`forward` px towards the team) so neither hides the other. */
  pillar: { crackedBelow: 0.5, forward: 70, step: 320 },
  /** The boss name card in front of a Cinderfrost boss fight (design pixels: 1920x1080). */
  intro: { accent: 0x9fe4ff },
  kaldrith: {
    hitStop: 140,
    crackHold: 520,
    crackHoldCalm: 240,
    awakenScale: 3.2,
    awakenLift: 230,
    flash: { alpha: 0.85, time: 520 },
    shake: 20,
    bannerHold: 1200,
    bannerHoldCalm: 700,
    /** Frost breath: mouth position from the feet (frame pixels), thickness and frame time. */
    breath: { mouthX: -100, mouthY: -250, thickness: 1.2, frameMs: 70, windup: 260, aimLift: 90 },
    eruption: { windup: 300, special: 200, frameMs: 80, lift: 30, height: 1.3, overhang: 140, shake: 12 },
    defeat: { cool: 1400, fade: 900 },
    /** "Eruption +N%" line at the start of the final fight. */
    bonus: { y: 150, hold: 1400 },
  },
  brannoch: { flash: { alpha: 0.6, time: 360 }, hitStop: 90 },
} as const;

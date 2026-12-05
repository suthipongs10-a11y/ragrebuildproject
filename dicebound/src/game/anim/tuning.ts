/** Every animation timing and feel value lives here (CLAUDE.md §4). Times are milliseconds. */
export const TUNING = {
  idle: { breathScale: 0.02, breathPeriod: 1200 },
  attack: { crouch: 70, lunge: 90, hold: 70, recover: 130, lungeDistance: 46, stagger: 150, areaStagger: 70 },
  hurt: { knockback: 14, duration: 180, flashTint: 0xff7a7a, hitStop: 50 },
  death: { duration: 320 },
  spawn: { duration: 280, stagger: 90 },
  pawn: { hop: 150, hopHeight: 26 },
  dice: { tumble: 620, tumbleFrame: 70, settle: 220, critHold: 500 },
  tile: { pulse: 260, pulseScale: 1.14 },
  fx: { frame: 55 },
  floatText: { duration: 800, rise: 56 },
  banner: { in: 180, hold: 720, out: 220 },
  shake: { light: 6, heavy: 14, duration: 240 },
  hpBar: { tween: 160 },
  round: { gap: 120 },
  bossWindup: { hold: 620 },
  gold: { tick: 260 },
  splash: { fade: 260, hold: 1100 },
  poison: { tint: 0xb3f58a },
  spire: { walk: 260, strike: 120, back: 220, reach: 120, hop: 28, cast: 280, castHop: 34, enter: 340, enterFrom: 260, cheer: 650, comboHold: 320, hurry: 5, fallenAlpha: 0.35, deathFade: 480, dropToss: 520, dropHeight: 130, dropDrift: 40, dropBounce: 240, dropBounceHeight: 28, dropHold: 1000, dropFade: 380, walkStep: 110, hudPulse: 900, eventIn: 220, eventHold: 800, eventFade: 320 },
  rarity: {
    pulsePeriod: 900,
    /** Glow rings are drawn once per target change; alpha and pulse depth are per rarity. */
    glow: {
      common: { rings: 3, alpha: 0.3, pulse: 0 },
      advanced: { rings: 4, alpha: 0.6, pulse: 0.12 },
      rare: { rings: 5, alpha: 0.8, pulse: 0.2 },
      legendary: { rings: 7, alpha: 1, pulse: 0.4 },
      mythic: { rings: 9, alpha: 1, pulse: 0.5 },
    },
    ringStep: 7,
    /** Fill laid over the tile art, as a share of the glow alpha. */
    washShare: 0.3,
    tagInset: 4,
    tagPadX: 8,
    tagPadY: 2,
    tagBackAlpha: 0.78,
    legendaryScalePulse: 0.05,
    sting: { hold: 480, holdCalm: 120, burstScale: 1.5 },
    up: { burstScale: 1.5, hold: 330 },
    ring: { rx: 68, ry: 19, line: 6, alpha: 1, fillAlpha: 0.45, legendaryPulse: 0.3 },
    /** Presence behind a legendary or mythic body: soft layered ellipses drawn once, then only alpha moves. */
    aura: {
      centerY: -86,
      layers: 6,
      rx: 62,
      ry: 86,
      layerStep: 0.16,
      legendary: { alpha: 0.9, pulse: 0.25 },
      mythic: { alpha: 1, pulse: 0.3 },
      rim: 3,
      rimAlpha: 0.7,
      calmShare: 0.8,
    },
    /** Mythic embers: a fixed pool, each one looping rise-and-fade at its own phase. */
    embers: { count: 16, size: 6.5, rise: 190, life: 2400, spreadX: 64, startY: -20, wobble: 9, wobbleSpeed: 0.004, alpha: 0.95, color: 0xd8101e, core: 0xfff0b0 },
    /** Tier shown as stars under the HP bar. */
    stars: { size: 7, inner: 3, gap: 3, offsetY: 3, color: 0xffd34a, edge: 0x3a1f10, edgeWidth: 1.5 },
  },
  wings: {
    shoulderX: 10,
    shoulderY: 100,
    /** The wing's "arm": feathers are rooted along it, from the shoulder up and out to the wrist (length px, degrees). */
    arm: { length: 78, angle: -58 },
    /** Feather rows, back to front: count, length at the wrist end, width share, and the angles once spread (degrees, 0 = outward, negative = up) from the wrist end to the shoulder end. */
    rows: [
      { count: 7, length: 172, from: -82, to: 30, width: 0.14, fill: 0xd2dbff },
      { count: 7, length: 134, from: -76, to: 38, width: 0.17, fill: 0xeef1ff },
      { count: 6, length: 88, from: -66, to: 48, width: 0.22, fill: 0xffffff },
    ],
    /** Feather length at the shoulder end as a share of its wrist-end length. */
    shortEnd: 0.42,
    foldAngle: 78,
    foldScale: 0.28,
    edge: 0xf5c44a,
    edgeWidth: 2.5,
    /** A dark rim under the gold edge keeps white feathers readable on bright sand. */
    outline: 0x5a3716,
    outlineWidth: 6,
    glowColor: 0xffd86b,
    glowAlpha: 0.32,
    unfold: 380,
    hold: 420,
    fade: 560,
    calmUnfold: 160,
    calmHold: 260,
    calmFade: 260,
    drift: { count: 6, size: 30, fall: 120, sway: 22, startSpread: 90 },
  },
  awaken: {
    dim: { alpha: 0.6, in: 220, out: 320 },
    rise: { height: 22, up: 380, down: 300 },
    pillar: { width: 130, height: 528, slices: 22, layers: [1, 0.62, 0.3], layerAlpha: [0.28, 0.4, 0.8], startScaleY: 0.15, grow: 320, hold: 420, fade: 520, delay: 120 },
    shock: { rx: 70, ry: 20, line: 7, scale: 3.6, duration: 700, second: 220 },
    beamScale: 2.1,
    textDelay: 260,
    swapDelay: 520,
    soundGap: 280,
    settle: 380,
    calm: { dim: 0.35, total: 520 },
    shakeDelay: 360,
  },
  /** Roll combos and tile chains: the recent-rolls strip, the combo banner, the chain preview and the lightning. */
  combo: {
    /** Strip centre in board-local pixels: inside the ring, under the die, clear of the tile art. */
    strip: { centerX: 340, chipY: 459, labelY: 506, chip: 44, gap: 8, pendingGap: 20, radius: 9, digit: 32, line: 3, fill: 0x2a1a35, fillAlpha: 0.88, label: 30, tripleLabel: 34, pulsePeriod: 560, pulseDepth: 0.35 },
    banner: { in: 170, hold: 700, holdCalm: 380, out: 220, title: 76, tripleTitle: 96, sub: 34, gap: 14, plateAlpha: 0.62, platePadX: 44, platePadY: 18, startScale: 1.45, shake: 0.5 },
    preview: { outline: 4, outlineAlpha: 0.85, pad: 5, radius: 12, arc: 4, arcAlpha: 0.7, bulge: 0.22, inset: 40, pulsePeriod: 1100, pulseDepth: 0.3 },
    bolt: { segment: 24, jitter: 15, grow: 110, flicker: 60, redraws: 3, fade: 200, glowWidth: 14, glowAlpha: 0.45, coreWidth: 4.5, inset: 30, calmHold: 140, sparks: 9, sparkLength: 34, sparkSpread: 1.4, sparkWidth: 3, sparkTime: 260, sparkScale: 0.9 },
    shield: { lift: 40, hold: 220 },
    chainHold: 90,
  },
  speeds: [1, 2],
} as const;

let reduceMotionSetting = false;

/** Settings toggle: less shake and flashing. */
export function setReduceMotion(on: boolean): void {
  reduceMotionSetting = on;
}

/** True when the player asked for less motion, in the game's settings or in their OS. */
export function prefersReducedMotion(): boolean {
  return reduceMotionSetting || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}

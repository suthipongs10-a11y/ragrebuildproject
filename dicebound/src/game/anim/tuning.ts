/** Every animation timing and feel value lives here (CLAUDE.md §4). Times are milliseconds. */
export const TUNING = {
  idle: { breathScale: 0.02, breathPeriod: 1200 },
  attack: { crouch: 70, lunge: 90, hold: 70, recover: 130, lungeDistance: 46, stagger: 150 },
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

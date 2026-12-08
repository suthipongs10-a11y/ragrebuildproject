/**
 * The living board: the die resting and begging in the middle, the roll's launch and slam, the beacon on the tile the
 * roll points at, the walk's hops, and the sprite burst on landing. Die values are design px around the die centre,
 * board values board-local px (the board is 680 px). Times are ms at game speed 1; every one runs on the game clock.
 */
export const LIVING_TUNING = {
  /** The die waiting for a roll. */
  idle: {
    /** Die size while resting, as a share of LAYOUT.die.size. */
    restScale: 0.8,
    /** A shown roll shrinks back to rest over this long once the pawn has walked. */
    restTime: 260,
    bob: { height: 8, period: 1900 },
    /** Every `every` ms of idling the die hops and wiggles, and the ROLL button pulses with it. */
    beg: { every: 3200, first: 1400, time: 460, hop: 30, wiggle: 0.16, wiggles: 2, squash: 0.1 },
    /** Contact shadow under the die (sizes as shares of the die's size): it shrinks and fades as the die rises. */
    shadow: { rx: 0.36, ry: 0.085, drop: 0.46, alpha: 0.45, fade: 0.005, color: 0x14081c },
    glow: { radius: 150, bands: 9, alpha: 0.95, color: 0xffb54a, pulse: 0.25, period: 2600, calm: 0.85 },
    motes: { count: 8, rx: 126, ry: 50, centerY: 14, period: 6400, size: 15, twinkle: 1100, alpha: 1, backAlpha: 0.55, colors: [0xfff3c4, 0xffd36a, 0xffffff, 0xffb86b, 0xbfe9ff] },
    /** Procedural rune circle (until `ui_board_rune_circle` is drawn): rings, ticks and small glyphs, turning slowly. */
    rune: { radius: 154, inner: 124, line: 3, alpha: 0.62, color: 0xffd38a, spin: 0.07, glyphs: 12, glyph: 9, ticks: 60, tick: 7, star: 7, starAlpha: 0.32 },
    /** Painted circle: width as a share of the drawn circle's diameter. */
    fadeIn: 380,
  },
  /** The ROLL button's pulse while the die begs. */
  button: { scale: 0.07, glow: 0xffd36a, glowAlpha: 0.75, glowPad: 8, glowLine: 6, radius: 18 },
  /** The roll: launch, tumble, slam and settle. Total at speed 1 = launch + tumble + slam + settle. */
  roll: {
    launch: 170,
    rise: 118,
    launchScale: 1.08,
    tumble: 540,
    /** Frame time grows from `frameFrom` to `frameTo` across the tumble: the die rattles, then slows. */
    frameFrom: 42,
    frameTo: 125,
    /** Height still held at the end of the tumble, as a share of `rise`. */
    hang: 0.38,
    sway: 22,
    tilt: 0.22,
    slam: 105,
    squashX: 1.24,
    squashY: 0.76,
    settle: 240,
    /** Reduced motion: frames flicker in place for this long. */
    calmTumble: 520,
  },
  /** The impact as the die lands. */
  impact: { sparks: 12, sparkSpeed: 640, sparkSize: 26, sparkLife: 420, shakeScale: 0.7, color: 0xfff0c4, accent: 0xffd36a },
  /** The result number: pops above the die, holds, then drops into the pending chip of the roll strip. */
  pop: { size: 128, stroke: 10, lift: 158, in: 150, hold: 240, fly: 340, startScale: 0.35, overshoot: 1.22, endScale: 0.4, curve: 190, plain: 0xfff3d6, six: 0xffd34a, one: 0xb7b7c6 },
  /** Die mood after it lands: a six burns gold, a one droops and puffs grey. */
  mood: {
    six: { tint: 0xffe7a6, flameLift: 70, flameSide: 62, flameAlpha: 0.95, punch: 1.12, haloRadius: 170, haloBands: 14, haloBandAlpha: 0.15, haloColor: 0xffc23a, haloAlpha: 0.9, haloPulse: 0.3, haloPeriod: 700 },
    one: { tint: 0xb9b9c4, droop: 12, sag: 0.9, tilt: -0.13, puffLift: 100, puffSide: 88 },
  },
  /** Light rising from the tile the roll points at, before the move is committed. */
  beacon: {
    width: 62,
    height: 140,
    layers: 5,
    alpha: 0.95,
    /** Soft pool of light on the tile (radius as a share of the tile half). */
    pool: 0.8,
    poolAlpha: 0.18,
    pulse: 0.22,
    period: 1300,
    grow: 240,
    motes: 6,
    moteSize: 5,
    moteRise: 120,
    moteLife: 1500,
    moteSpread: 22,
    colors: { good: 0xffe39a, trap: 0xff3b3b, luck: 0xc58bff, plain: 0xfff0c4 },
    /** Good tile: an eager hop of the icon every `every` ms. */
    bounce: { every: 1150, first: 260, height: 12, time: 300, scale: 1.06 },
    /** Trap tile: a red wash that flickers, then rests. */
    warn: { every: 1900, time: 640, flickers: 3, alpha: 0.55, pad: 6, radius: 14 },
    /** Painted beacon loop: kept see-through so the tile's icon still reads under it (size and lift live in the art table). */
    artAlpha: 0.5,
  },
  /** The walk. */
  walk: {
    /** The last two hops take longer: `slow[0]` for the very last, `slow[1]` for the one before. */
    slow: [1.7, 1.3],
    /** The tile under each hop: squash, then bounce past rest. */
    squash: 0.84,
    overshoot: 1.08,
    squashTime: 230,
    number: { size: 46, lift: 58, colors: [0xbfe9ff, 0xc9f5a0, 0xfff07a, 0xffc94a, 0xff9a3a, 0xff6a3a, 0xff4a6a] },
    puff: { count: 7, radius: 9, spread: 46, life: 380, drop: 26, colors: [0xffd36a, 0x8fd0ff, 0xff8fc8, 0x9cf0a0, 0xfff3c4] },
    /** A short tick per hop, rising in pitch. */
    tick: { sound: 'click', from: 0.9, step: 0.09, max: 1.8 },
  },
  /** The board leans in toward the destination on the final hop and eases back after the landing. */
  zoom: { scale: 1.045, out: 460 },
  /** Paper confetti off the Gate when the pawn passes it; `aim` bends the throw from straight up toward the board's middle. */
  confetti: { artInward: 0.22, count: 36, speed: 600, cone: 0.85, aim: 0.6, gravity: 900, drag: 2.6, life: 1400, width: 14, height: 8, spin: 9, flutter: 11, colors: [0xff5a5a, 0xffd34a, 0x6fd6ff, 0x8fe388, 0xc58bff, 0xff9ad5, 0xffffff] },
  /** Sprite bursts on landing (on top of the procedural burst). */
  land: { frameMs: 85 },
} as const;

import type { SpiritId } from '../../sim/spiritTypes';

/** One spirit's look: its main colour, a pale glow of it, a deep shade for plates, and the pip motif of its fallback orb. */
export interface SpiritLook {
  color: number;
  glow: number;
  deep: number;
  /** Pips orbiting the fallback orb (three lamps, three steps, six coins). */
  pips: number;
  /** Size of the hovering figure relative to the others (Auntie is the biggest). */
  scale: number;
}

/**
 * The fortune spirits' show: the slot-line marquee round the board, the slam word, the cut-in, the spirit hovering
 * by the board, the coins into the gold counter and the blessing shower. Design px (1920x1080) unless noted
 * board-local (the 680 px board); times in ms of game time (game speed x2 halves them).
 */
export const SPIRIT_TUNING = {
  looks: {
    spirit_triple: { color: 0x4fe08c, glow: 0xb8ffd6, deep: 0x0f4a2c, pips: 3, scale: 1 },
    spirit_straight: { color: 0x3fc6ff, glow: 0xbfefff, deep: 0x0e3358, pips: 3, scale: 1.05 },
    spirit_jackpot: { color: 0xffc93a, glow: 0xfff0b0, deep: 0x5a1020, pips: 6, scale: 1.25 },
  } satisfies Record<SpiritId, SpiritLook>,
  /** Lamp colours of the chase: the rainbow of a triple or straight, the gold and white of a jackpot. */
  rainbow: [0xff5a5a, 0xffa23a, 0xffe14a, 0x5ee86a, 0x45c8ff, 0x7a7bff, 0xd26bff],
  jackpotLamps: [0xffd34a, 0xfff6d0, 0xffb020, 0xffffff],
  /**
   * Chasing lights round the 16 tiles and the board frame (board-local). Per intensity: how long it runs, how fast
   * the comets travel (ms per tile), how many comets, their tail (tiles), the frame bulbs' chase step and how bright.
   * It opens with every lamp on and ends blinking, like a slot line paying out.
   */
  marquee: {
    levels: {
      2: { duration: 2600, msPerTile: 70, comets: 2, tail: 4, bulbStep: 90, alpha: 0.85, blinks: 2 },
      3: { duration: 4200, msPerTile: 45, comets: 4, tail: 5, bulbStep: 55, alpha: 1, blinks: 4 },
    } as Record<number, { duration: number; msPerTile: number; comets: number; tail: number; bulbStep: number; alpha: number; blinks: number }>,
    /** All lamps on at the start, and the blinking at the end (each blink is on then off). */
    flashIn: 260,
    blinkTime: 150,
    fadeOut: 380,
    /** Tile lamps: a square a little bigger than the tile, its fill and its rim. */
    tilePad: 8,
    tileRadius: 14,
    tileFill: 0.42,
    tileLine: 10,
    /** A wide faint halo round each lit lamp. */
    tileHalo: 14,
    tileHaloAlpha: 0.35,
    /** Frame bulbs inset from the board edge, how many, their core and glow radius; every `pattern`-th bulb is lit. */
    bulbInset: 22,
    bulbs: 44,
    bulbCore: 7,
    bulbGlow: 17,
    bulbGlowAlpha: 0.4,
    pattern: 3,
    /** Reduced motion: no chase or blink, one soft steady wash that fades in and out. */
    calmAlpha: 0.35,
    /** A lamp's brightness while a blink is off, and a bulb's while it waits its turn in the chase. */
    blinkOff: 0.1,
    bulbOff: 0.18,
    /** A rising tick per tile on the first lap of the chase (the walk's tick sound). */
    tick: { sound: 'step', from: 1, step: 0.06, max: 2.2, every: 1 },
  },
  /**
   * The slam word (design px): right of the board like a slot machine's WIN sign, over the battle's sky, so the lit
   * board stays in full view; above the gain card (y 420) and clear of the gold counter.
   */
  slam: {
    x: 1010,
    y: 200,
    word: { 2: 104, 3: 124 } as Record<number, number>,
    sub: 32,
    subGap: 6,
    plateW: 600,
    plateH: 186,
    /** The painted plate is drawn this wide. */
    plateArtW: 700,
    /** The painted plate's dark window (share of its width / height, centred): words stay inside it, `artPad` / `artPadY` in from its edges. */
    artWindow: { w: 0.77, h: 0.64 },
    artPad: 22,
    artPadY: 16,
    /** Words stay this far inside the plate's top and bottom edge. */
    fitPadY: 16,
    /** Share of a text box that is ink (the rest is line spacing, stroke and shadow room); only the ink must fit. */
    wordInk: 0.72,
    /** Word outline as a share of its size, and its drop shadow. */
    wordStroke: 0.11,
    wordShadow: { alpha: 0.7, blur: 6, distance: 6 },
    subStroke: 6,
    /** Code-drawn ribbon: body, rim, tails (notch = how deep the tail's cut goes, as a share of its width). */
    ribbon: { radius: 22, rim: 8, inner: 4, innerAlpha: 0.7, tailW: 64, tailDrop: 34, notch: 0.45, tail: 0xb3202f, tailDeep: 0x6a0d18, body: 0x14183a, rimColor: 0xffd34a, innerColor: 0xfff2b8, gems: 6, gem: 9, gemLine: 2 },
    from: 2.6,
    overshoot: 0.9,
    slamIn: 200,
    settle: 140,
    /** The fanfare event waits this long after the slam lands; the word stays up for `hold` in all. */
    beat: 520,
    hold: { 2: 1300, 3: 2600 } as Record<number, number>,
    /** After `extend` (the jackpot's payout line) the word stays this much longer. */
    extendHold: 1500,
    /** The word shrinks to fit inside the plate, leaving this margin each side. */
    fitPad: 46,
    out: 260,
    calmIn: 160,
    /** Rays turning behind the plate (additive), and the shock ring as it lands. */
    rays: 14,
    rayLen: 420,
    rayWidth: 0.09,
    rayAlpha: 0.22,
    raySpin: 0.00025,
    ring: { time: 420, from: 0.4, to: 1.5, width: 10 },
    /** Flourish art played behind the word, its scale. */
    flourishScale: 2.6,
    shake: { 2: 'huge', 3: 'huge' } as Record<number, 'heavy' | 'huge'>,
    sound: { triple: ['jackpot', 1], straight: ['level_up', 1.12], jackpot: ['jackpot', 0.82] } as Record<string, readonly [string, number]>,
  },
  /** The spirit's cut-in (its band and slide are the shared cut-in's): the stand-in disc while the portrait is undrawn, and the arrival sound. */
  cutIn: {
    disc: { x: 1430, y: 620, radius: 260, rings: 7, glow: 1.3, glowAlpha: 0.3, pipOrbit: 315, pip: 28, nameSize: 52, nameWrap: 0.8, nameStroke: 8, rays: 18, rayLen: 560, rayWidth: 0.07, rayAlpha: 0.28 },
    sound: { spirit_triple: ['summon', 1.15], spirit_straight: ['summon', 1.3], spirit_jackpot: ['summon', 0.8] } as Record<SpiritId, readonly [string, number]>,
  },
  /** The hovering spirit: its height, where it waits by the board, where it hosts the gift screen, bob and pulse. */
  figure: {
    height: 230,
    /** Beside the board's right edge, clear of the die, the chips and the team. */
    spot: { x: 830, y: 330, scale: 1 },
    /**
     * Hosting the gift screen: left of a row of up to `sideCards` cards (the row leaves that strip free), else
     * smaller, left of the title above a wider row (Auntie's four).
     */
    hostSide: { x: 160, y: 470, scale: 1.15 },
    hostTop: { x: 150, y: 104, scale: 0.6 },
    sideCards: 3,
    bob: 10,
    bobPeriod: 2200,
    idleSwap: 520,
    auraR: 120,
    auraBands: 6,
    auraAlpha: 0.55,
    pulsePeriod: 1100,
    /** The aura breathes between 1 - pulseDepth and full. */
    pulseDepth: 0.5,
    orb: { radius: 78, rings: 6, pip: 12, orbit: 108, spin: 0.0012 },
    nameSize: 26,
    nameGap: 14,
    arrive: 420,
    move: 380,
    leave: 620,
    leaveRise: 160,
    /** The leaving chime is the arrival's, pitched up. */
    leaveRate: 1.3,
    cast: 260,
    bless: 700,
  },
  /** Coins from the board into the gold counter on a jackpot (and gold blessings). */
  coins: {
    count: 16,
    jackpotCount: 22,
    size: 46,
    stagger: 42,
    flight: 620,
    arc: 220,
    spread: 120,
    /** Coins start on rings (`rings` of them, the inner at `ringFrom` of the spread) and squash flat to `flatten` of it. */
    rings: 3,
    ringFrom: 0.3,
    flatten: 0.5,
    /** A coin is this much smaller by the time it reaches the counter. */
    shrink: 0.35,
    target: { x: 274, y: 46 },
    sound: 'coin',
    rateFrom: 0.9,
    rateStep: 0.05,
    every: 3,
  },
  /** Where the summon flash and the showers play, their art sizes and the frames' pace. */
  fx: { frameMs: 75, summonLift: 40, showerLift: 60, jackpotY: 360 },
} as const;

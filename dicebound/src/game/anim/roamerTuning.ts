/**
 * The board's roamers on screen: the Gadabout Purse and the wanderers (Mossbell, Tollgnaw, Glimmerhare).
 * Sizes are board-local px (the board is 680 px, a tile about 100 px); times are ms at game speed 1 and all run on
 * the game clock, so the speed button scales them.
 */
export const ROAMER_TUNING = {
  /** Each roamer's own colour: its footprints, badge, tag line and log accents. */
  colors: { purse: 0xffc928, mossbell: 0x9be36a, tollgnaw: 0xff5f73, glimmerhare: 0x8fe9ff },
  sprite: {
    /** Drawn height of a 256 px frame. */
    height: { purse: 80, mossbell: 104, tollgnaw: 90, glimmerhare: 90 },
    /** Feet sit this far below the tile's centre (the pawn's feet are about 35 below). */
    feet: 40,
    /** Two on one tile: each moves this far to its side and shrinks; the pawn keeps the middle. */
    shareSide: 30,
    shareScale: 0.78,
    /** Soft contact shadow (size as shares of the drawn height). */
    shadow: { rx: 0.34, ry: 0.08, alpha: 0.5, color: 0x14081c },
    /** A ring in the roamer's colour round its feet: marks it as a token standing on the tile, not part of the tile art. */
    ring: { rx: 0.36, ry: 0.11, line: 3, alpha: 0.9 },
    /** A soft dark disc behind the body, so a roamer stands out from the busy tile art under it. */
    backing: { radius: 0.42, rise: 0.48, bands: 5, alpha: 0.16 },
  },
  idle: {
    /** Idle frames swap every `frameMs` (a little jitter per roamer keeps them out of step). */
    frameMs: 560,
    purseFrameMs: 420,
    jitter: 110,
    bob: 3,
    period: 1500,
  },
  hop: {
    /** One tile of a wanderer's walk; a flight (after a theft) and a scurry are quicker. */
    time: 230,
    height: 22,
    fleeTime: 150,
    /** Tide and frost slides: carried, no hop. */
    slideTime: 200,
    purseTime: 135,
    purseHeight: 14,
    /** A long scurry never takes longer than this in all. */
    maxTotal: 1100,
    puffScale: 0.62,
    puffDrop: 6,
  },
  pop: { time: 320, from: 0.15, overshoot: 1.2, puffScale: 0.9 },
  leave: { time: 520, drift: 46, run: 150, runTiles: 2 },
  react: { hold: 560, punch: 1.16, punchTime: 220 },
  /** The caught purse swells in front of everything for its moment. */
  claim: { scale: 1.45, grow: 200 },
  bump: { time: 220, reach: 0.32 },
  /** The next move shown on the board: paw dots along the path and a badge over the wanderer's head. */
  intent: {
    dot: 7,
    dotLine: 2.5,
    pairGap: 12,
    alpha: 0.95,
    stopRing: 30,
    stopLine: 5,
    stopAlpha: 0.9,
    /** Dots a little below the tile's middle, so the tile icon still reads. */
    dotDrop: 22,
    /** Badge at the top right of the wanderer's tile (over its head would sit on the next tile, or under the roll strip). */
    badge: { font: 24, padX: 8, padY: 1, radius: 12, line: 3, plate: 0x1b1026, plateAlpha: 0.9, dx: 34, dy: -38 },
    /** A resting / hiding wanderer is drawn a little faded. */
    hiddenAlpha: 0.55,
  },
  /**
   * The purse's tag (an icon and count per thing it pays, growth pips along its bottom edge) and Tollgnaw's sack, at
   * the top left of the tile: the middle of a tile's top and bottom edges is where the nudge chips sit. `dx`/`dy` from
   * the roamer's feet.
   */
  tag: { font: 19, icon: 24, iconGap: 2, partGap: 6, padX: 6, padY: 2, radius: 10, line: 3, plate: 0x2a1505, plateAlpha: 0.92, dx: -24, dy: -86, pip: 3.5, pipGap: 9, pipDrop: 1, pipOff: 0x5a4020 },
  /** The roll can reach the purse: it jumps, a gold glow on its tile; the hint (top right of the middle, clear of the die aura) names the faces. */
  reach: {
    hopEvery: 620,
    hopTime: 300,
    hopHeight: 24,
    glowPad: 6,
    glowRadius: 16,
    glowLine: 7,
    glowAlpha: 0.95,
    glowPeriod: 520,
    glowDepth: 0.45,
    hint: { x: 488, y: 215, icon: 54, font: 22, catchFont: 28, gap: 4, padX: 10, padY: 4, radius: 12, plate: 0x1b1026, plateAlpha: 0.88, line: 3, pulse: 0.08, period: 560 },
  },
  /** What grew on the purse pops over it in its own colour. */
  grew: { rerolls: 0x8fe9ff, dust: 0xffa65a, gold: 0xffc928 },
  /** Gold flying between the counter and the board (the landing particles, reused). */
  coins: { count: 10, speed: 520, size: 30, gravity: 1300, cone: 1.0, life: 700, stolen: 0xff5f73 },
  /** The caught purse / beaten rat stamp and other floating words. */
  stamp: { size: 46, lift: 40, hold: 620, inward: 0.4 },
  float: { size: 30, lift: 56 },
  /** Tollgnaw's sack: grows a little with the gold in it, and glints. */
  sack: { growPerGold: 0.004, maxGrow: 0.12, glint: 5, glintX: -0.1, glintY: 0.3, glintPeriod: 1300 },
  sparkle: { scale: 1.1 },
  /** Board shake when Tollgnaw is bonked. */
  bonkShake: 0.6,
} as const;

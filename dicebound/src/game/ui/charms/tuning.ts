/**
 * Every size, colour and timing of the charm screens and the nudge buttons (scene pixels on the 1920x1080 canvas,
 * times in ms). The scene is shown at about a third of its size on a phone: tap targets stay at 120 or more where
 * the layout allows, body text at 28 or more.
 */
export const CHARM = {
  text: { title: 60, name: 44, desc: 34, tag: 30, small: 28, pill: 26 },
  color: { back: 0x1b1024, card: 0x2a1a35, curse: 0xff6b5e, curseBack: 0x4a1218, ring: 0x1a0e22 },
  ringWidth: { common: 6, advanced: 7, rare: 8, legendary: 10, mythic: 12 },
  /** The pick screen. */
  offer: {
    dim: 0.88,
    titleY: 74,
    cardsY: 150,
    card: { w: 540, h: 540, gap: 40, pad: 28, radius: 26, line: 8, icon: 190, bandH: 84, descY: 392 },
    skip: { w: 560, h: 124, y: 730 },
    /** Cards drop in one after another; the icon spins like a slot reel before it settles. */
    reveal: { stagger: 240, rise: 150, duration: 420, reelSpin: 560, reelFaces: 4, startScale: 0.86 },
    glow: { bands: 6, reach: 56, alpha: 0.5, pulse: 1000, depth: 0.35 },
    focus: { line: 6, pad: 8 },
    fade: 240,
    fly: 620,
    flyArc: 140,
  },
  /** The row of held charms along the top of the battle panel. */
  bar: { x: 800, y: 30, icon: 112, gap: 14, max: 6, badgeW: 84, badgeH: 38 },
  /** The small card a tap on a held charm opens. */
  info: { w: 700, pad: 26, radius: 22, line: 6, icon: 104, gapY: 14, dim: 0.35 },
  /** A charm acting: the icon pops, a ring flashes out of it and its name floats away. */
  pop: { fxScale: 2.2, duration: 460, scale: 0.34, ring: 0.9, hold: 280 },
  float: { size: 36, rise: 56, duration: 1000, below: 30 },
  gain: { pop: 360, scale: 0.4 },
} as const;

export const NUDGE = {
  /** The row between the info text and the die faces, in controls-local pixels. */
  dock: { y: 30, h: 88, w: 300, gap: 80, radius: 18, line: 5, infoLift: 60, fitPad: 8, infoMaxHeight: 87, infoMinScale: 0.72 },
  text: { delta: 36, name: 30, tag: 28, rarity: 26, count: 40, label: 22 },
  icon: { tile: 42, die: 40 },
  disabledAlpha: 0.38,
  /** The faint outline and the -1 / +1 chip on the two tiles a nudge could land on. */
  mark: { line: 5, alpha: 0.6, pad: 4, radius: 14, chipW: 74, chipH: 40, chipText: 30, color: 0xf4e3c1 },
  /** The die slides in from the side the nudge pushes it from. */
  slide: { duration: 200, distance: 90 },
  float: { size: 52, dy: 120 },
} as const;

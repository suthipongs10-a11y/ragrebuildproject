/** The "you got this" card: pops up in the middle, stays readable, then flies to whoever receives it. */
export const GAIN = {
  card: { w: 640, h: 190, radius: 26, line: 6, pad: 26, icon: 130, back: 0x24142e, backAlpha: 0.96, title: 58, sub: 34, gapY: 6 },
  at: { x: 960, y: 420 },
  pop: { time: 200, from: 0.4 },
  /** How long the card stays put so it can be read (the owner asked for 1 to 2 seconds). */
  hold: 1200,
  holdCalm: 800,
  fly: { time: 340, endScale: 0.18, fade: 0.25 },
  /** Gold is gained on most turns: a shorter stop keeps the pace. */
  goldHold: 800,
  /** Where each kind of gain lands, in scene pixels. */
  dest: { team: { x: 1100, y: 470 }, enemy: { x: 1640, y: 470 }, gold: { x: 320, y: 46 }, hearts: { x: 96, y: 46 }, dice: { x: 384, y: 940 } },
  color: { good: 0x7be07b, gold: 0xf2b134, bad: 0xff6b5e, holy: 0x8fd8ff },
} as const;

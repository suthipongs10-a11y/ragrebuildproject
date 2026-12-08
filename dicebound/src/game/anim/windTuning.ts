/** Wind presentation (wind maps only): the indicator by the board and the banner when the wind turns. Sizes in design px. */
export const WIND_TUNING = {
  /**
   * Indicator plate, top-left corner of its content in design pixels: the battle panel's top-left, under the held-charm
   * row and its counter badges (charms/tuning.ts bar: y 30 + icon 112 + badge), right
   * beside the board (the board's inner field belongs to the die). Text stays at 40px or more for a phone's ~0.36 scale.
   */
  indicator: { x: 836, y: 186, font: 44, small: 40, padX: 18, padY: 8, gap: 4, radius: 14, line: 4, plate: 0x1b1026, plateAlpha: 0.88, arrow: 40, arrowGap: 14, badgeScale: 1.3 },
  /** Arrow and label colours: a tailwind is a friendly green, a headwind a warning orange. */
  color: { tailwind: 0x6ff08a, headwind: 0xff9a4a },
  /** Banner when the wind turns (reuses ComboBanner). */
  banner: { gustScale: 3.4, sub: 44, hold: 1100, holdCalm: 700 },
  /** The indicator pops when the wind changes. */
  pop: { time: 260, scale: 1.25 },
} as const;

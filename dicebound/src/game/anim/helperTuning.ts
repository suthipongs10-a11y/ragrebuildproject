/** Helpers (summoned allies) on the battlefield. Positions are battle-panel pixels; times are milliseconds. */
export const HELPER_TUNING = {
  /** Art is 192 px; units are drawn from 256 px frames, so helpers read as smaller companions. */
  groundScale: 0.9,
  flyScale: 0.85,
  /** HP bar width before the actor's scale. */
  barWidth: 76,
  /**
   * Flying helpers hover in the empty sky over the team: feet height (panel y) and x offsets from the
   * front of the team line, one per flyer, front first.
   */
  fly: { y: 318, xs: [-70, -300], bob: 12, bobPeriod: 1800 },
  /** Portal under a helper as it arrives, and the swirl when it leaves (falls or the fight is lost). */
  portal: { scale: 0.95, lift: 70, fadeIn: 260 },
  leave: { scale: 0.9, lift: 70 },
} as const;

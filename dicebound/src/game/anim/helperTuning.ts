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
  /**
   * Familiars perched on a hero (FamiliarPerches.ts, FamiliarCues.ts). `perch`: where the 192 px art hovers, from the
   * idle frame's head anchor (frame pixels; `fallback` from the feet when a frame has none), its scale and bob.
   * `ring`: the soft aura under the host. `icon`: the badge left of the host's HP bar. `colors`: one per familiar kind.
   */
  familiar: {
    perch: { dx: -62, dy: -10, fallback: { x: -46, y: -170 }, scale: 0.6, bob: 6, bobPeriod: 1500, flip: 1 },
    ring: { rx: 62, ry: 16, line: 5, alpha: 0.75, glow: 0.22, pulse: 0.25, period: 1400, y: -4 },
    icon: { size: 30, gap: 6 },
    colors: { ember: 0xff6a2a, dew: 0x3fe0c8, hawk: 0xf3dc8a },
    /** How long the attack frame shows on a proc, and the move to the hero's lunge. */
    flash: 260,
    /** Ember streak and dew droplet: a sprite flown from the familiar along an arc. */
    shot: { ms: 240, arc: 60, scale: 0.55, frame: 'fx_fire_arrow_hit', drop: 'fx_heal_bloom', dropScale: 0.45 },
    poisonPop: { prefix: 'fx_poison_cloud', scale: 0.5, lift: 90 },
    burn: { prefix: 'fx_burn_tick', scale: 0.7, lift: 80 },
    feathers: { prefix: 'fx_feather_storm', scale: 0.9, smallScale: 0.5, lift: 110 },
    stamp: { lift: 210, size: 58 },
    /** The hero's chest, for streaks and pops (above its feet). */
    chest: 95,
  },
} as const;

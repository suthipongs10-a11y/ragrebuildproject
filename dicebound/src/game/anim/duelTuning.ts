/**
 * Duel battle style (view only): melee fighters run in to their target, strike and run back. Times are ms, distances
 * battle-panel px, speeds px per second. Only the maps listed in `maps` use it; reduced motion never does.
 */
export const DUEL_TUNING = {
  maps: ['classic'],
  /** Extra shrink of everyone but bosses (sizes come from sizeTuning.ts now, so none). */
  scale: 1,
  /**
   * The runner stops in front of the target's feet, on the target's own depth line: the first distance of the list that
   * leaves `clear` px to every other fighter within `lane` px of that depth (a boss is wider, so it gets more room).
   */
  contact: { x: 104, bossX: 210, offsets: [104, 76, 132, 58, 160], bossOffsets: [210, 240, 180], clear: 90, lane: 24 },
  run: {
    speed: 3000,
    min: 70,
    max: 150,
    /** Hop height (px) and body squash (share of the sprite) while running; the art has no run frames. */
    hop: 12,
    squash: 0.07,
    /** Hops per 100 ms of running. */
    hopRate: 0.7,
  },
  back: { speed: 2600, min: 90, max: 190 },
  /** Anticipation and strike once at the target: shorter than the standing attack, with a small reach (the runner is already there). */
  strike: { crouch: 45, lunge: 55, hold: 50, recover: 110, lungeDistance: 16, stagger: 90, areaStagger: 70 },
  /** Ranged fighters stay home and recoil instead of lunging. */
  ranged: { crouch: 50, lunge: 60, hold: 50, recover: 110, lungeDistance: 6, stagger: 90, areaStagger: 70 },
  /** A flyer dives in on an arc: how high (px) it climbs on the way. */
  swoop: { arc: 70 },
  /** What the target does: shove back (px), how long, white flash strength and time, and the freeze that sells the blow. */
  hit: { knockback: 30, duration: 200, flash: 0.85, flashMs: 90, hitStop: 55 },
  /** The shot of a ranged fighter: flight time, arrow length, spark size, lift above the feet at both ends. */
  shot: { flight: 120, size: 90, spark: 36, sourceLift: 90, targetLift: 90 },
  /** Monsters that stand back and shoot or cast (everything else with a body runs in; flyers swoop). */
  rangedMonsters: ['mushroom_shaman', 'necromancer', 'oracle_eye', 'star_wisp', 'conch_priest', 'barnacle_gunner', 'tinker_bomber', 'spark_sprite'],
} as const;

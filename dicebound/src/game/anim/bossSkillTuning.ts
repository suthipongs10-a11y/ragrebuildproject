/**
 * Boss signature moves (src/game/bossskill/): every timing, size and colour in one place. Times are game ms (the
 * tweener applies the game speed). Art ids are the ones docs/ART_REQUEST_25.md asks for; until a pack brings them,
 * each cue builds its look from existing effects and shapes (see `has` checks in the cues).
 */
export const BOSS_SKILL_ART = {
  /** Three falling rocks, one picked per target. */
  boulders: ['boss_rockfall_boulders_0', 'boss_rockfall_boulders_1', 'boss_rockfall_boulders_2'],
  rockDust: 'fx_rockfall_dust',
  cauldron: ['boss_hex_cauldron_0', 'boss_hex_cauldron_1'],
  skulls: 'fx_hex_skulls',
  inferno: 'fx_inferno_stream',
  /** Spin 1-4, then heads, then tails. */
  coin: { spin: ['boss_coin_toss_0', 'boss_coin_toss_1', 'boss_coin_toss_2', 'boss_coin_toss_3'], heads: 'boss_coin_toss_4', tails: 'boss_coin_toss_5' },
  gear: 'boss_grinder_gear',
  sparks: 'fx_grinder_sparks',
  wheel: { wheel: 'boss_fate_wheel_0', pointer: 'boss_fate_wheel_1' },
  column: 'fx_lightning_column',
  /** The title screen's die (pack 22): a pose per face, and the tumble while it rolls. */
  die: { pose: 'title_die_pose_', tumble: ['title_die_tumble_0', 'title_die_tumble_1', 'title_die_tumble_2', 'title_die_tumble_3', 'title_die_tumble_4', 'title_die_tumble_5'], flat: 'die_' },
} as const;

/** Stand-ins from existing effects, used while the art above is missing. */
export const BOSS_SKILL_FALLBACK = {
  rockDust: 'fx_ground_slam',
  skulls: 'fx_poison_cloud',
  bubbles: 'fx_poison_cloud',
  inferno: 'fx_dragon_fire_breath',
  infernoHit: 'fx_fire_breath',
  coinBurst: 'fx_coin_burst',
  sparks: 'fx_gear_burst',
  column: 'fx_lightning',
  columnBase: 'fx_storm_tyrant_special',
  dieSlam: 'fx_die_slam',
  beacon: 'fx_target_beacon',
  sun: 'fx_blessing_shower',
  skull: 'fx_curse_chains',
} as const;

export const BOSS_SKILL_TUNING = {
  /** The move's name rises over the boss as it winds up. */
  windup: { nameLift: 70, hold: 520, /** Room kept between the move's name and the stage edge. */ nameMargin: 24, /** A long move name must not cover the boss or a map's side panel. */ nameSize: 52 },
  /** Target reticles over marked heroes until the move lands. */
  marks: { lift: 210, radius: 44, line: 7, tick: 14, color: 0xff3b30, dark: 0x14071c, pulse: 560, pulseScale: 0.16, beaconScale: 0.8, beaconLift: 60, /** Room left under a battle-corner panel (wind) when a reticle is pushed below it. */ panelGap: 6 },
  rockfall: {
    drop: 560, fall: 380, stagger: 150, size: 118, spin: 2.4, land: 30,
    dustScale: 1.15, dustLift: 30, shake: 10, hold: 160,
    /** Pack 25 rocks: their canvas width on screen (the rock fills ~70% of it); no spin, the art's motion streak points up. */
    artSize: 200,
    /** Pack 25 dust: the burst sits at its canvas's bottom-middle, so its centre rides this high over the hero's feet. */
    dustArtScale: 0.95, dustArtLift: 92,
    rock: 0xb98a52, rockDark: 0x6b4a28, rockLight: 0xe0b77c, pebble: 0x8c6a3f,
  },
  hex: {
    /** Where the cauldron stands: this share of the way from the team's middle to the boss. */
    at: 0.45, size: 160, rise: 260, bubble: 420, frameMs: 210, skullFlight: 440, skullStagger: 100, skullScale: 0.55, skullLift: 120,
    pot: 0x2b2733, potRim: 0x4b4557, brew: 0x8cff5a, brewDark: 0x2c7a1c, glow: 0x8cff5a, fade: 260,
  },
  inferno: {
    mouthDx: -170, mouthDy: -190, grow: 420, hold: 320, frameMs: 70, height: 0.9, fade: 200, stepMs: 110, stepScale: 1.3, heroLift: 90, tint: 0xffb36b,
    /** Pack 25 stream: thicker than the stand-in (its flame is a thin strip), aimed at the team line's middle. */
    artHeight: 1.5,
  },
  /** Where the dice, coin and wheel appear: in front of the boss, clear of its head and the corner buttons. */
  prop: { dx: -230 },
  dice: { lift: 300, size: 150, gap: 40, tumble: 560, frameMs: 55, bounce: 0.18, hold: 420, slamScale: 1.3, floatLift: 110, color: 0xffe27a },
  coin: { lift: 280, size: 150, rise: 160, flip: 680, spins: 6, frameMs: 60, hold: 420, burstScale: 1.6, gold: 0xffc83a, goldDark: 0x8a5a12, rim: 0xfff0a0, heads: 0xd8323a },
  grinder: { /** The gear rolls out from the machine's front, not its middle. */ startDx: -150, size: 160, lift: 90, roll: 560, turns: 3, sparksScale: 1.1, stagger: 120, hold: 120, steel: 0xd9a441, steelDark: 0x5e3f14, teeth: 12, fade: 200 },
  wheel: { lift: 340, size: 300, appear: 260, spin: 1300, turns: 3, hold: 460, fade: 240, sun: 0xffc83a, skull: 0x7a4bd1, rim: 0x3a2a14, pointer: 0xfff2a8, auraScale: 1.6 },
  column: { stagger: 170, scale: 1.5, baseScale: 0.9, height: 2.1, frameMs: 60, shake: 9, flash: 0xbfe6ff, flashAlpha: 0.22, flashMs: 160 },
  /** A big move's screen shake; none at all with reduced motion (BattleView.shake). */
  shake: { light: 6, heavy: 14 },
} as const;

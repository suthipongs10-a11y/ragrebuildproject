// Every sound and music number in one place (CLAUDE.md §8: no magic numbers in code).
// Ids name files in assets/audio/audio.json (tools/audio/sources.json) or the synthesised placeholders.

export const SFX_TUNING = {
  /** A burst of the same sound (a mage hitting five enemies) would be noise: keep them this far apart (ms). */
  minGapMs: 45,
  /** Longer gaps for sounds that ring on (or that a whole row triggers at once). */
  cooldownMs: {
    heal: 110, poison: 90, burn: 90, freeze: 90, thunder: 140, zap: 70, bloom: 120, thorns: 70, shield_up: 120, hit_heavy: 90,
    boss_slam: 120, boss_grunt: 250, grunt: 200, roar_small: 250, ult_cutin: 300, crit_ring: 60, slime_die: 70, monster_die: 70,
    bone_collapse: 90, poof: 60, summon: 120, level_up: 120, fated: 90, gust: 90, intercept: 70, vigil: 150, absorb: 60,
  } as Record<string, number>,
  /** One sound id, several recordings: picked at random, never the same twice in a row. */
  variants: {
    swing_light: ['swing_light', 'swing_light_2', 'swing_light_3'],
    swing_heavy: ['swing_heavy', 'swing_heavy_2'],
    swoop: ['swoop', 'swoop_2'],
    hit_slash: ['hit_slash', 'hit_slash_2'],
    hit_bash: ['hit_bash', 'hit_bash_2'],
    arrow_hit: ['arrow_hit', 'arrow_hit_2'],
    hit_magic: ['hit_magic', 'hit_magic_2'],
    hit_holy: ['hit_holy', 'hit_holy_2'],
    bite: ['bite', 'bite_2'],
    claw: ['claw', 'claw_2'],
    squish: ['squish', 'squish_2', 'squish_3'],
    bone_hit: ['bone_hit', 'bone_hit_2'],
    hit_blunt: ['hit_blunt', 'hit_blunt_2'],
    hit_boss: ['hit_boss', 'hit_boss_2'],
    grunt: ['grunt', 'grunt_2', 'grunt_3'],
    boss_grunt: ['boss_grunt', 'boss_grunt_2'],
    rock_land: ['rock_land', 'rock_land_2'],
    grind: ['grind', 'grind_2'],
    bubble: ['bubble', 'bubble_2'],
  } as Record<string, readonly string[]>,
  /** Every other play is spread a little: rate ×(1 ± pitch), volume ×(1 − gain .. 1). */
  vary: { pitch: 0.06, gain: 0.15 },
  /** Played exactly as asked: jingles, the die, the walk's and wheel's ticks (their pitch carries meaning), menu clicks. */
  steady: ['victory', 'defeat', 'dice_roll', 'dice_land', 'six', 'click', 'step', 'wheel_tick', 'jackpot', 'level_up', 'upgrade', 'reward', 'ult_cutin'],
  /** Mix level per sound or file (1 = as levelled by tools/audio/build-audio.ts). */
  level: { swing_light: 0.7, swing_light_2: 0.7, swing_light_3: 0.7, swing_heavy: 0.75, swing_heavy_2: 0.75, swoop: 0.7, swoop_2: 0.7, poof: 0.6, step: 0.9 } as Record<string, number>,
  /** At most `max` effects sound at once (the oldest is cut), and `perSound` of one sound or variant group. */
  voices: { max: 12, perSound: 3 },
  /** Used for a sound whose length is not known yet (still loading), seconds. */
  unknownDurationS: 0.5,
  /** Effects kept in the play log (the Skill Lab's "Sound log"). */
  logSize: 40,
  /** New sounds have no synthesised placeholder: if their file is missing, play this older one instead. */
  fallback: {
    atk_sword: 'hit', atk_bow: 'hit', atk_magic: 'hit', atk_holy: 'hit', block: 'hit', monster_die: 'death',
    boss_roar: 'warn', ultimate: 'six', skill_cast: 'upgrade', sword_draw: 'warn', equip: 'click', reward: 'upgrade',
  } as Record<string, string>,
};

export const MUSIC_TUNING = {
  /** Music under the effects: multiplied with Master × BGM. */
  level: 0.55,
  /** Seconds of crossfade between board tracks, and the quicker one into a gate fight. */
  crossfadeS: 1.8,
  fightFadeS: 0.9,
  /** A track left less than this long ago picks up where it was (the board theme after a boss). */
  resumeWithinS: 150,
  /** Jingles push the music down to `level` for their length. */
  duck: { level: 0.2, inS: 0.2, outS: 1.4 },
  /** Volume changes glide with this time constant, and every fade lasts at least `minFadeS` (no clicks). */
  smoothingS: 0.05,
  minFadeS: 0.01,
  /** Decoded tracks kept in memory (each is tens of MB); the playing and the wanted ones are never dropped. */
  maxBuffers: 3,
  /** Silence between a run-end jingle and the results music, seconds. */
  resultGapS: 0.4,
  tracks: {
    title: 'title',
    spire: 'spire',
    shop: 'shop',
    elite: 'battle',
    boss: 'boss',
    finalBoss: 'boss_final',
    won: 'result_won',
    lost: 'result_lost',
    /** The last lap of every map (laps*.json theme `finalTheme`). */
    final: 'map_final',
    /** A map or act with no entry below. */
    board: 'map_desert',
  },
  finalTheme: 'final_void',
  /** The shop phase gets the tavern tune; false keeps the board track playing. */
  shopMusic: true,
  /** Board track by map id (maps.json) and lap theme (laps*.json `theme`); `default` covers the rest. */
  maps: {
    classic: { act1_desert: 'map_desert', act2_swamp: 'map_swamp', act3_castle: 'map_castle' },
    gale_road: { default: 'map_wind' },
    cinderfrost: { act1_desert: 'map_frost', act2_swamp: 'map_desert', act3_castle: 'map_frost' },
    ebbing_reach: { act1_desert: 'map_sea', act2_swamp: 'map_water', act3_castle: 'map_sea' },
  } as Record<string, Record<string, string>>,
};

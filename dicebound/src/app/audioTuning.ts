// Every sound and music number in one place (CLAUDE.md §8: no magic numbers in code).
// Ids name files in assets/audio/audio.json (tools/audio/sources.json) or the synthesised placeholders.

export const SFX_TUNING = {
  /** A burst of the same sound (a mage hitting five enemies) would be noise: keep them this far apart. */
  minGapMs: 45,
  /** Rough screen time of the events the board spends real time on, so their sounds land near the moment shown. */
  timing: { diceMs: 800, stepMs: 150, actionMs: 210, gateFightMs: 1700 },
  /** A hero's swing by class (units.json id); anything else uses `teamAttack`. */
  attack: { knight: 'atk_sword', warrior: 'atk_sword', archer: 'atk_bow', mage: 'atk_magic', cleric: 'atk_holy' } as Record<string, string>,
  teamAttack: 'atk_sword',
  enemyAttack: 'hit',
  areaAttack: 'hit_heavy',
  /** A hit the shield soaked completely. */
  blocked: 'block',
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

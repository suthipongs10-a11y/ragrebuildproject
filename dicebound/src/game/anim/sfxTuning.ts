// Which sound each moment of a fight makes (CLAUDE.md §8: no magic values in code). The ids name effects in
// assets/audio/audio.json (tools/audio/sources.json); src/app/audioTuning.ts holds how they play (variants, pitch and
// volume spread, cooldowns, voice cap). The view plays them through src/game/sfx/sfx.ts on the frame the thing they
// belong to is drawn, so a sound never runs ahead of or behind its picture, at any game speed.

/** What one attacker sounds like: `launch` when a shot or spell leaves (or a flyer swoops in), `swing` as the lunge starts, `impact` on contact. */
export interface AttackSound {
  swing?: string;
  launch?: string;
  impact: string;
  /** A voice on the swing (a brute's grunt), kept quieter than the blow. */
  voice?: string;
}

/** What a skill or path move sounds like when cast and on every hit it lands. */
export interface CastSound {
  cast: string;
  hit: string;
}

export type MonsterSoundKind = 'beast' | 'claw' | 'slime' | 'undead' | 'brute' | 'flyer' | 'spit' | 'magic' | 'bomb' | 'thief' | 'boss';

export const SFX = {
  /** Hero attacks by unit id; units added later use `heroDefault`. */
  hero: {
    warrior: { swing: 'swing_light', impact: 'hit_slash' },
    knight: { swing: 'swing_heavy', impact: 'hit_bash' },
    archer: { launch: 'atk_bow', impact: 'arrow_hit' },
    mage: { launch: 'atk_magic', impact: 'hit_magic' },
    cleric: { launch: 'atk_holy', impact: 'hit_holy' },
  } as Record<string, AttackSound>,
  heroDefault: { swing: 'swing_light', impact: 'hit_slash' } as AttackSound,
  /** A helper dragon's bite. */
  helper: { impact: 'bite_big' } as AttackSound,

  /** Monster attacks by kind; a monster's kind is `monsterKind[id]`, else read from its traits (flying, boss, ranged list). */
  monster: {
    beast: { swing: 'swing_light', impact: 'bite' },
    claw: { swing: 'swing_light', impact: 'claw' },
    slime: { impact: 'squish' },
    undead: { swing: 'swing_light', impact: 'bone_hit' },
    brute: { swing: 'swing_heavy', impact: 'hit_blunt', voice: 'grunt' },
    flyer: { launch: 'swoop', impact: 'claw' },
    spit: { launch: 'spit', impact: 'splat' },
    magic: { launch: 'cast_dark', impact: 'hit_magic' },
    bomb: { launch: 'swing_light', impact: 'boom' },
    thief: { swing: 'swing_light', impact: 'hit_slash' },
    boss: { swing: 'swing_heavy', impact: 'hit_boss', voice: 'boss_grunt' },
  } as Record<MonsterSoundKind, AttackSound>,
  monsterKind: {
    sand_wolf: 'beast', alpha_wolf: 'beast', rime_hound: 'beast', tomb_rat: 'beast', dice_mimic: 'beast', lantern_eel: 'beast',
    scorpion: 'claw', giant_spider: 'claw', clock_spider: 'claw', brine_crab: 'claw', imp: 'claw', bomb_demon: 'claw', slagback_crawler: 'claw', frostrivet_imp: 'claw',
    slime: 'slime', slime_small: 'slime', poison_toad: 'slime', kelp_strangler: 'slime', siphon_mussel: 'slime', riptide_ray: 'slime',
    skeleton_knight: 'undead', skeleton_minion: 'undead', bog_zombie: 'undead', dark_captain: 'undead', candle_wraith: 'undead',
    cactus_brute: 'brute', gargoyle: 'brute', coin_golem: 'brute', gear_sentinel: 'brute', cog_warden: 'brute', cloud_knight: 'brute', bellowsmith_golem: 'brute', magma_cask_walker: 'brute', rime_pillar: 'brute', pit_boss: 'brute', seraph_dealer: 'brute',
    mushroom_shaman: 'spit', barnacle_gunner: 'spit',
    necromancer: 'magic', oracle_eye: 'magic', star_wisp: 'magic', conch_priest: 'magic', spark_sprite: 'magic',
    tinker_bomber: 'bomb',
    goblin_thief: 'thief', bone_gambler: 'thief',
  } as Record<string, MonsterSoundKind>,

  /** Layered on a critical hit, over the attacker's own impact. */
  crit: 'crit_ring',
  /** A hit the shield soaked completely, and one it soaked in part. */
  block: 'block',
  absorb: 'absorb',

  /** Deaths: by monster kind (default `monster`), bosses add the explosion, heroes fall with a thud and a cry. */
  death: {
    monster: 'monster_die',
    byKind: { slime: 'slime_die', undead: 'bone_collapse', spit: 'slime_die' } as Partial<Record<MonsterSoundKind, string>>,
    boss: 'boss_die',
    bossBlast: 'hit_heavy',
    hero: 'death',
    heroCry: 'hurt',
    poof: 'poof',
  },

  /** Class skills (units.json / monsters.json skill ids). Path skills use `path` by their path's key. */
  skill: {
    sweeping_slash: { cast: 'swing_heavy', hit: 'hit_slash' },
    execute: { cast: 'swing_heavy', hit: 'crit_ring' },
    ground_slam: { cast: 'boss_slam', hit: 'hit_bash' },
    shield_wall: { cast: 'shield_up', hit: 'hit_bash' },
    holy_light: { cast: 'atk_holy', hit: 'hit_holy' },
    blessing: { cast: 'atk_holy', hit: 'hit_holy' },
    meteor: { cast: 'fire_cast', hit: 'hit_heavy' },
    chain_lightning: { cast: 'spark', hit: 'zap' },
    arrow_rain: { cast: 'atk_bow', hit: 'arrow_hit' },
    piercing_shot: { cast: 'atk_bow', hit: 'arrow_hit' },
    sting: { cast: 'swing_light', hit: 'claw' },
    heavy_strike: { cast: 'swing_heavy', hit: 'hit_blunt' },
    war_cry: { cast: 'roar_small', hit: 'hit_blunt' },
    dive: { cast: 'swoop', hit: 'claw' },
    poison_spit: { cast: 'spit', hit: 'poison' },
    mend: { cast: 'cast_dark', hit: 'hit_magic' },
    regenerate: { cast: 'bloom', hit: 'squish' },
    venom_burst: { cast: 'poison', hit: 'splat' },
    shockwave: { cast: 'boss_slam', hit: 'hit_blunt' },
    frenzy: { cast: 'roar_small', hit: 'bite' },
    gamblers_gust: { cast: 'gust', hit: 'hit' },
    eye_of_the_storm: { cast: 'spark', hit: 'zap' },
    frost_breath: { cast: 'frost_cast', hit: 'freeze' },
    flooded_deck: { cast: 'splash', hit: 'splat' },
  } as Record<string, CastSound>,
  /** An enemy skill not listed above. */
  enemySkill: { cast: 'roar_small', hit: 'hit_blunt' } as CastSound,
  teamSkill: { cast: 'skill_cast', hit: 'hit' } as CastSound,
  /** Layered on a cast of a higher tier. */
  tierSting: { legendary: 'six', mythic: 'ultimate' } as Record<string, string>,

  /** Each skill path (by its key, anim/pathTuning `keys`): skill cast and hits, the ultimate's cut-in and its peak frame. */
  path: {
    fire: { cast: 'fire_cast', hit: 'fire_hit', cutIn: 'ult_cutin', peak: 'ult_fire' },
    frost: { cast: 'frost_cast', hit: 'freeze', cutIn: 'ult_cutin', peak: 'ult_frost' },
    storm: { cast: 'spark', hit: 'zap', cutIn: 'ult_cutin', peak: 'ult_storm' },
    lantern: { cast: 'atk_holy', hit: 'hit_holy', cutIn: 'ult_cutin', peak: 'ult_lantern' },
    sun: { cast: 'atk_holy', hit: 'sun_hit', cutIn: 'ult_cutin', peak: 'ult_sun' },
    gate: { cast: 'shield_up', hit: 'hit_bash', cutIn: 'ult_cutin', peak: 'ult_gate' },
    thorn: { cast: 'thorns', hit: 'hit_bash', cutIn: 'ult_cutin', peak: 'ult_thorn' },
    blood: { cast: 'roar_small', hit: 'hit_slash', cutIn: 'ult_cutin', peak: 'ult_blood' },
    fate: { cast: 'coin_flip', hit: 'hit_slash', cutIn: 'ult_cutin', peak: 'ult_fate' },
    bramble: { cast: 'thorns', hit: 'arrow_hit', cutIn: 'ult_cutin', peak: 'ult_bramble' },
    gale: { cast: 'gust', hit: 'arrow_hit', cutIn: 'ult_cutin', peak: 'ult_gale' },
  } as Record<string, CastSound & { cutIn: string; peak: string }>,

  /** A boss's shared special (no signature move): the cast, and the hits after it. Unlisted bosses use `bossSpecialDefault`. */
  bossSpecial: {
    stone_golem: { cast: 'boss_slam', hit: 'rock_land' },
    swamp_witch: { cast: 'poison', hit: 'splat' },
    fire_dragon: { cast: 'fire_breath', hit: 'burn' },
    dice_demon: { cast: 'boss_slam', hit: 'dice_land' },
    dice_demon_awakened: { cast: 'hit_heavy', hit: 'dice_land' },
    baron_snake_eyes: { cast: 'coin_land', hit: 'coin' },
    grand_mechanism: { cast: 'gear_roll', hit: 'grind' },
    storm_tyrant: { cast: 'thunder', hit: 'zap' },
    storm_tyrant_awakened: { cast: 'thunder', hit: 'zap' },
    brannoch: { cast: 'boss_slam', hit: 'hit_bash' },
    kaldrith: { cast: 'ult_frost', hit: 'freeze' },
    brinegrave: { cast: 'splash', hit: 'hit_blunt' },
  } as Record<string, CastSound>,
  bossSpecialDefault: { cast: 'boss_slam', hit: 'hit_blunt' } as CastSound,
  windup: 'boss_roar',

  /** Signature boss moves, stage by stage (src/game/bossskill/). */
  signature: {
    heave: 'boss_grunt',
    rockLand: 'rock_land',
    column: 'thunder',
    gearRoll: 'gear_roll',
    grind: 'grind',
    breath: 'fire_breath',
    catchFire: 'burn',
    cauldron: 'cauldron',
    bubble: 'bubble',
    hexFly: 'hex_fly',
    hexBurst: 'poison',
    coinFlip: 'coin_flip',
    coinLand: 'coin_land',
    heads: 'bad',
    tails: 'coin',
    wheelAppear: 'wheel_appear',
    wheelTick: 'wheel_tick',
    wheelStop: 'wheel_stop',
    sun: 'six',
    skull: 'bad',
    diceTumble: 'dice_roll',
    diceLand: 'dice_land',
  },
  /** The cauldron bubbles this many times while it brews. */
  bubbles: 3,
  /** The wheel's tick rises in pitch from `from` to `to` as it slows (playback rate). */
  wheelTickRate: { from: 1.25, to: 0.85 },

  /** Status procs and small cues. */
  status: {
    poison: 'poison',
    burn: 'burn',
    freeze: 'freeze',
    chill: 'freeze',
    thorns: 'thorns',
    intercept: 'intercept',
    bloom: 'bloom',
    fated: 'fated',
    crosswind: 'gust',
    brand: 'hit_holy',
    vigil: 'vigil',
    guard: 'shield_up',
    surge: 'zap',
    scorch: 'burn',
    drain: 'freeze',
  } as Record<string, string>,
  /** Rates for a status heard on the other side (an enemy's heal is lower and darker). */
  enemyHealRate: 0.85,
  heal: 'heal',
  shield: 'shield_up',
  summon: 'summon',
  explode: 'hit_heavy',
  enrage: 'roar_small',
  dragonBreath: 'fire_breath',
  /** Quieter layers: a voice under a blow, a hero's cry under the thud. */
  layerGain: 0.6,
} as const;

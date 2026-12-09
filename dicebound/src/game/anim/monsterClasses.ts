import type { SizeClass } from './sizeTuning';

/**
 * Size class of every monster by id (view only). Elites are drawn at their class height times the elite scale
 * (`difficulty.elite.scale`), bosses ignore this and all use `SIZE_TUNING.boss`.
 */
export const MONSTER_CLASS: Record<string, SizeClass> = {
  // Tiny: sprites, wisps, bats, imps, slimelings, vermin.
  bat: 'tiny',
  slime_small: 'tiny',
  skeleton_minion: 'tiny',
  tomb_rat: 'tiny',
  star_wisp: 'tiny',
  spark_sprite: 'tiny',
  squall_wisp: 'tiny',
  frostmote_magpie: 'tiny',
  imp: 'tiny',
  frostrivet_imp: 'tiny',
  candle_wraith: 'tiny',
  // Small.
  slime: 'small',
  poison_toad: 'small',
  vulture: 'small',
  goblin_thief: 'small',
  mushroom_shaman: 'small',
  tinker_bomber: 'small',
  clock_spider: 'small',
  dice_mimic: 'small',
  bone_gambler: 'small',
  brine_crab: 'small',
  lantern_eel: 'small',
  siphon_mussel: 'small',
  conch_priest: 'small',
  barnacle_gunner: 'small',
  riptide_ray: 'small',
  oracle_eye: 'small',
  // Medium: wolves, scorpions, soldiers, walking dead.
  sand_wolf: 'medium',
  scorpion: 'medium',
  rime_hound: 'medium',
  bog_zombie: 'medium',
  skeleton_knight: 'medium',
  necromancer: 'medium',
  bomb_demon: 'medium',
  cloud_knight: 'medium',
  gear_sentinel: 'medium',
  slagback_crawler: 'medium',
  kelp_strangler: 'medium',
  storm_harpy: 'medium',
  alpha_wolf: 'medium',
  giant_spider: 'medium',
  // Large: brutes, golems, gargoyles and the big elites.
  cactus_brute: 'large',
  gargoyle: 'large',
  coin_golem: 'large',
  bellowsmith_golem: 'large',
  magma_cask_walker: 'large',
  rime_pillar: 'large',
  dark_captain: 'large',
  pit_boss: 'large',
  cog_warden: 'large',
  seraph_dealer: 'large',
};

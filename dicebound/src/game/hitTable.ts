/** What a hit looks like. `fx` is an effect sequence prefix; positions are relative to the struck actor. */
export interface HitFx {
  fx: string;
  scale: number;
  /** Replaces the effect on a crit turn. */
  crit?: { fx: string; scale: number };
  /** Area hits land one after another instead of all at once. */
  stagger?: boolean;
}

/** A boss's special: one big effect at the caster, then `hit` on every target the swing reaches. */
export interface SpecialFx {
  cast: { fx: string; scale: number; dx: number; dy: number };
  hit: HitFx;
}

/** Plain strike for anything not listed (also every ordinary enemy attack). */
export const DEFAULT_HIT: HitFx = { fx: 'fx_slash', scale: 1 };

/** Per unit id: each class gets its own read. Keep this the only place that names a unit's hit effect. */
export const UNIT_HIT: Record<string, HitFx> = {
  warrior: { fx: 'fx_slash', scale: 1, crit: { fx: 'fx_crit_flash', scale: 1 } },
  // The knight bashes: rubble and a ground ring read as weight where a slash would read as speed.
  knight: { fx: 'fx_ground_slam', scale: 0.75 },
  archer: { fx: 'fx_arrow_hit', scale: 1, crit: { fx: 'fx_fire_arrow_hit', scale: 1 } },
  mage: { fx: 'fx_magic_burst', scale: 1, stagger: true },
  // The cleric's attack is a smite of holy light; the heal keeps its own green column.
  cleric: { fx: 'fx_lightning', scale: 0.7 },
};

/** Fallback by role for units added later without an entry above. */
export const ROLE_HIT: Record<string, HitFx> = {
  melee: DEFAULT_HIT,
  backline: { fx: 'fx_arrow_hit', scale: 1 },
  aoe: { fx: 'fx_magic_burst', scale: 1, stagger: true },
  healer: { fx: 'fx_lightning', scale: 0.7 },
};

/**
 * Per monster id: a special's cast effect and the hits that follow. Signature bosses (monsters.json `signature`) play
 * their move's own look (src/game/bossskill/) and only use `hit` here for the hits after it.
 */
export const BOSS_SPECIAL: Record<string, SpecialFx> = {
  stone_golem: { cast: { fx: 'fx_ground_slam', scale: 2.4, dx: -260, dy: -40 }, hit: { fx: 'fx_ground_slam', scale: 0.7 } },
  swamp_witch: { cast: { fx: 'fx_poison_cloud', scale: 2.2, dx: -220, dy: -60 }, hit: { fx: 'fx_poison_cloud', scale: 0.9, stagger: true } },
  fire_dragon: { cast: { fx: 'fx_fire_breath', scale: 2.6, dx: -280, dy: -90 }, hit: { fx: 'fx_burn_tick', scale: 0.9, stagger: true } },
  dice_demon: { cast: { fx: 'fx_curse_chains', scale: 2.4, dx: -260, dy: -80 }, hit: { fx: 'fx_die_slam', scale: 0.7, stagger: true } },
  dice_demon_awakened: { cast: { fx: 'fx_explosion', scale: 2.4, dx: -260, dy: -80 }, hit: { fx: 'fx_die_slam', scale: 1.1 } },
  baron_snake_eyes: { cast: { fx: 'fx_coin_burst', scale: 2.2, dx: -260, dy: -80 }, hit: { fx: 'fx_coin_burst', scale: 0.9, stagger: true } },
  grand_mechanism: { cast: { fx: 'fx_gear_burst', scale: 2.2, dx: -260, dy: -80 }, hit: { fx: 'fx_gear_burst', scale: 0.8 } },
  storm_tyrant: { cast: { fx: 'fx_storm_tyrant_special', scale: 2.2, dx: -260, dy: -80 }, hit: { fx: 'fx_lightning', scale: 0.8 } },
  storm_tyrant_awakened: { cast: { fx: 'fx_storm_tyrant_special', scale: 2.6, dx: -260, dy: -80 }, hit: { fx: 'fx_lightning', scale: 0.9 } },
  // The bosses with their own mechanics keep the shared special, in their own effects instead of the ground slam.
  brannoch: { cast: { fx: 'fx_brannoch_plate', scale: 2.2, dx: -240, dy: -80 }, hit: { fx: 'fx_brannoch_plate', scale: 0.7, stagger: true } },
  kaldrith: { cast: { fx: 'fx_kaldrith_awaken', scale: 2.4, dx: -260, dy: -100 }, hit: { fx: 'fx_kaldrith_eruption', scale: 0.8, stagger: true } },
  brinegrave: { cast: { fx: 'fx_brinegrave_broadside', scale: 2.4, dx: -260, dy: -80 }, hit: { fx: 'fx_brinegrave_broadside', scale: 0.7, stagger: true } },
};

/** A wind-up effect over a boss that keeps the shared special (the signature bosses mark and name their move instead). */
export const BOSS_WINDUP: Record<string, { fx: string; scale: number; dx: number; dy: number }> = {
  brannoch: { fx: 'fx_brannoch_plate', scale: 1.2, dx: 0, dy: -170 },
  kaldrith: { fx: 'fx_kaldrith_frost_breath', scale: 1.4, dx: -120, dy: -190 },
  brinegrave: { fx: 'fx_brinegrave_broadside', scale: 1.2, dx: -80, dy: -150 },
};

/** A boss's plain attack in its own effect instead of the shared slash (the bosses with their own mechanics). */
export const BOSS_HIT: Record<string, HitFx> = {
  brannoch: { fx: 'fx_brannoch_plate', scale: 0.6 },
  kaldrith: { fx: 'fx_kaldrith_frost_breath', scale: 0.7 },
  brinegrave: { fx: 'fx_brinegrave_broadside', scale: 0.6 },
  hollow_bell: { fx: 'fx_bell_toll', scale: 0.8 },
};

/** What an unlisted special does: the old shared slam. */
export const DEFAULT_SPECIAL: SpecialFx = { cast: { fx: 'fx_ground_slam', scale: 2.4, dx: -260, dy: -40 }, hit: { fx: 'fx_slash', scale: 1.3 } };

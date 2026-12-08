import type { WandererId } from '../../sim/roamerTypes';

/** Who walks the ring: the purse and the three wanderers share one look table. */
export type RoamerKind = 'purse' | WandererId;

export interface RoamerLook {
  /** Two idle frames, swapped while it stands. */
  idle: readonly [string, string];
  /** The reaction: caught, waving, bonked, leaping. */
  react: string;
  /** Mid-hop frame of a walk (the purse's second idle frame has its feet in the air). */
  hop: string;
}

/** Every picture the roamers use (pack 14, `raw/14_living_board/`), in one place. */
export const ROAMER_ART: Record<RoamerKind, RoamerLook> = {
  purse: { idle: ['bounty_purse_idle_a', 'bounty_purse_idle_b'], react: 'bounty_purse_caught', hop: 'bounty_purse_idle_b' },
  mossbell: { idle: ['wanderer_mossbell_idle_a', 'wanderer_mossbell_idle_b'], react: 'wanderer_mossbell_react', hop: 'wanderer_mossbell_idle_b' },
  tollgnaw: { idle: ['wanderer_tollgnaw_idle_a', 'wanderer_tollgnaw_idle_b'], react: 'wanderer_tollgnaw_react', hop: 'wanderer_tollgnaw_idle_b' },
  glimmerhare: { idle: ['wanderer_glimmerhare_idle_a', 'wanderer_glimmerhare_idle_b'], react: 'wanderer_glimmerhare_react', hop: 'wanderer_glimmerhare_react' },
};

/** Effect sequences the roamers reuse (existing packs). */
export const ROAMER_FX = {
  coins: 'fx_coin_burst',
  sparkle: 'fx_magic_burst',
  bonk: 'fx_crit_flash',
  vanish: 'fx_death_poof',
  stall: 'fx_land_gold',
} as const;

/** Icons for the hare's gift cards and the stall's banner. */
export const GIFT_ICON = { force_die: 'icon_force_die', item: 'ui_drop_badge_weapon', xp_all: 'icon_star' } as const;

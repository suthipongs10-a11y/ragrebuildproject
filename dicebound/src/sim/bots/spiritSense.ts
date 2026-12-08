import type { Content } from '../../data/content';
import type { Rarity } from '../../data/gameSchema';
import { RARITIES } from '../../data/gameSchema';
import { maxHp } from '../team';
import type { Blessing } from '../spiritTypes';
import type { Action, RunState } from '../types';

/**
 * What the smart bot makes of a spirit's blessings. Hand-tuned like its tile wants, only meant to be sensible:
 * lasting power first (relic, top items, a heart, a charm, stars, skill levels), then what helps this lap.
 * The bot never smelts or crafts, so dust is worth nothing to it.
 */
const WORTH = {
  relic: 9,
  heart: 10,
  charm: 7,
  tilePerStar: 3,
  skillPerLevel: 3,
  forceDie: 2.5,
  dieFace: 3,
  goldPer: 1 / 15,
  reroll: 1,
  nudge: 1,
  xpPer: 1,
  /** Heal: this much at an empty team, scaled by the share of HP missing. */
  heal: 8,
  dust: 0,
};
/** An item is worth this much per rarity step above common. */
const ITEM_PER_RARITY = 2.5;
const PERCENT = 100;
const rarityStep = (rarity: Rarity): number => RARITIES.indexOf(rarity);

function missingShare(content: Content, state: RunState): number {
  const alive = state.team.filter((u) => u.hp > 0);
  if (alive.length === 0) return 1;
  return 1 - alive.reduce((sum, u) => sum + u.hp / maxHp(content, state, u), 0) / alive.length;
}

export function blessingWorth(content: Content, state: RunState, b: Blessing): number {
  switch (b.kind) {
    case 'relic':
      return WORTH.relic;
    case 'heart':
      return b.full ? b.gold * WORTH.goldPer : WORTH.heart;
    case 'charm':
      return WORTH.charm;
    case 'tile_upgrade':
      return b.tiles.length * WORTH.tilePerStar;
    case 'skill_level':
      return b.classes.length * b.value * WORTH.skillPerLevel;
    case 'item':
      return rarityStep(b.rarity) * ITEM_PER_RARITY;
    case 'die_face':
      return WORTH.dieFace;
    case 'force_die':
      return b.value * WORTH.forceDie;
    case 'gold':
      return b.value * WORTH.goldPer;
    case 'rerolls':
      return b.value * WORTH.reroll;
    case 'nudges':
      return b.value * WORTH.nudge;
    case 'xp_all':
      return b.value * WORTH.xpPer;
    case 'heal_pct':
      return WORTH.heal * missingShare(content, state) * (b.value / PERCENT);
    case 'dust':
      return WORTH.dust;
  }
}

/** The blessing worth the most to the bot right now. */
export function pickBlessing(content: Content, state: RunState, picks: Array<Extract<Action, { type: 'chooseReward' }>>): Action | null {
  const worth = (a: (typeof picks)[number]): number => {
    const gift = state.giftOffer[a.index];
    return gift && 'blessingId' in gift ? blessingWorth(content, state, gift) : 0;
  };
  return [...picks].sort((x, y) => worth(y) - worth(x))[0] ?? null;
}

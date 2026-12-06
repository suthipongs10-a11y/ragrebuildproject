import type { Content } from '../data/content';
import type { ModKey } from '../data/gameSchema';
import { charmMods } from '../data/charmSchema';
import { hasRule, heldCharms } from './charmRules';
import { difficultyMod } from './difficulty';
import type { RunState } from './types';

/** Total of one passive bonus from the leader, ascension, difficulty and run modifiers, every Bone Chip perk, every relic, every charm (each copy) and every active synergy tier. */
export function mod(content: Content, state: RunState, key: ModKey): number {
  let total = (content.leaders[state.leaderId]?.mods[key] ?? 0) + difficultyMod(content, state, key);
  for (const ascension of content.ascensions) {
    if (ascension.level <= state.ascension) total += ascension.mods[key] ?? 0;
  }
  for (const perkId of state.perks ?? []) total += content.chipTree.byId[perkId]?.mods[key] ?? 0;
  for (const relicId of state.relics) total += content.relics[relicId]?.mods[key] ?? 0;
  for (const charm of heldCharms(content, state)) total += charmMods(charm)[key] ?? 0;
  for (const synergy of content.synergies) {
    const tier = state.synergies[synergy.id];
    if (tier) total += synergy.tiers[tier - 1]?.[key] ?? 0;
  }
  return total;
}

const PERCENT = 100;

/** `base` raised (or cut, for negative bonuses) by a percentage. */
export function scaled(base: number, pct: number): number {
  return base * (1 + pct / PERCENT);
}

export function rerollsPerLap(content: Content, state: RunState): number {
  if (hasRule(content, state, 'no_rerolls')) return 0;
  return Math.max(0, content.rules.rerollsPerLap + mod(content, state, 'rerollsPerLap'));
}

export function nudgesPerLap(content: Content, state: RunState): number {
  return Math.max(0, content.rules.nudge.perLap + mod(content, state, 'nudgesPerLap'));
}

/** Most hearts the run can hold (the start count, raised or cut by ascension, relics and charms). */
export function maxHearts(content: Content, state: RunState): number {
  return Math.max(1, content.rules.hearts + mod(content, state, 'hearts'));
}

export function critMultiplier(content: Content, state: RunState): number {
  return content.rules.die.critMultiplier + mod(content, state, 'critMultiplierBonus');
}

/** Price after a discount (or a surcharge, when negative), never below 1 and never past the discount cap. */
export function discounted(content: Content, price: number, discountPct: number): number {
  const pct = Math.min(content.rules.maxDiscountPct, discountPct);
  return Math.max(1, Math.round(price * (1 - pct / PERCENT)));
}

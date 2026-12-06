import type { Content } from '../data/content';
import type { HelperDef } from '../data/helperSchema';
import { DUST_IDS, type DustId } from '../data/itemSchema';
import { dustOf, forgeFlagsOf } from './forge';
import type { GameEvent, OwnedHelper, RunState } from './types';

const PERCENT = 100;
/** Helper uids count down from here (one per kind, by helpers.json order), far from units' and monsters' positive uids. */
const HELPER_UID_BASE = -100;

/** Helpers owned; a run saved before helpers existed has no `helpers` field and owns none. */
export const helpersOf = (state: { helpers?: OwnedHelper[] }): OwnedHelper[] => state.helpers ?? [];

export function helperDef(content: Content, helperId: string): HelperDef {
  const def = content.helpers.byId[helperId];
  if (!def) throw new Error(`unknown helper "${helperId}"`);
  return def;
}

/** The fixed uid a helper kind fights under (it is never owned twice, so the kind is enough). */
export const helperUid = (content: Content, helperId: string): number => HELPER_UID_BASE - content.helpers.order.indexOf(helperId);

/** Whether a uid belongs to a helper rather than a unit or a monster. */
export const isHelperUid = (uid: number): boolean => uid <= HELPER_UID_BASE;

/** HP and ATK multiplier for a helper's stars. */
export const starMultiplier = (content: Content, stars: number): number => 1 + (content.helpers.starBonusPct * (stars - 1)) / PERCENT;

export type CraftBlock = 'ended' | 'max_stars' | 'locked' | 'tier_full' | 'slots' | 'dust';

/** Whether the run has done what a helper's tier asks before one can be crafted. */
export function tierUnlocked(content: Content, state: RunState, helperId: string): boolean {
  const rule = content.helpers.tiers[helperDef(content, helperId).tier];
  if (rule.requires === 'smelt_legendary') return forgeFlagsOf(state).smeltedLegendary;
  return true;
}

/**
 * Why crafting `helperId` is not possible right now, or null when it is.
 * 'max_stars': already at the top star; 'locked': its tier's requirement is unmet; 'tier_full': the run holds as many
 * of its tier as allowed; 'slots': two other helpers are owned; 'dust': not enough dust.
 */
export function craftBlock(content: Content, state: RunState, helperId: string): CraftBlock | null {
  const def = helperDef(content, helperId);
  if (state.phase === 'ended') return 'ended';
  const owned = helpersOf(state).find((h) => h.helperId === helperId);
  if (owned && owned.stars >= content.helpers.maxStars) return 'max_stars';
  if (!owned && !tierUnlocked(content, state, helperId)) return 'locked';
  const cap = content.helpers.tiers[def.tier].maxOwned;
  if (!owned && cap !== undefined && helpersOf(state).filter((h) => helperDef(content, h.helperId).tier === def.tier).length >= cap) return 'tier_full';
  if (!owned && helpersOf(state).length >= content.helpers.maxActive) return 'slots';
  const dust = dustOf(state);
  if (DUST_IDS.some((kind) => dust[kind] < (def.cost[kind] ?? 0))) return 'dust';
  return null;
}

export const canCraft = (content: Content, state: RunState, helperId: string): boolean => helperId in content.helpers.byId && craftBlock(content, state, helperId) === null;

export const canDismiss = (state: RunState, helperId: string): boolean => state.phase !== 'ended' && helpersOf(state).some((h) => h.helperId === helperId);

export function craftHelper(content: Content, state: RunState, helperId: string, events: GameEvent[]): void {
  if (!canCraft(content, state, helperId)) throw new Error('that helper cannot be crafted');
  const def = helperDef(content, helperId);
  const dust = dustOf(state);
  const spent: Partial<Record<DustId, number>> = {};
  for (const kind of DUST_IDS) {
    const cost = def.cost[kind];
    if (cost === undefined) continue;
    dust[kind] -= cost;
    spent[kind] = cost;
  }
  state.dust = dust;
  const owned = helpersOf(state).map((h) => ({ ...h }));
  const mine = owned.find((h) => h.helperId === helperId);
  if (mine) mine.stars++;
  else owned.push({ helperId, stars: 1 });
  state.helpers = owned;
  events.push({ type: 'HelperCrafted', helperId, stars: mine?.stars ?? 1, spent });
}

export function dismissHelper(state: RunState, helperId: string, events: GameEvent[]): void {
  if (!canDismiss(state, helperId)) throw new Error('that helper is not owned');
  state.helpers = helpersOf(state).filter((h) => h.helperId !== helperId);
  events.push({ type: 'HelperDismissed', helperId });
}

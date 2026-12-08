import type { Content } from '../data/content';
import type { FamiliarDef } from '../data/familiarSchema';
import { DUST_IDS, type DustId } from '../data/itemSchema';
import { dustOf } from './forge';
import type { GameEvent, OwnedFamiliar, RunState } from './types';

/** Familiars owned; a run (or a test state) without the field owns none. */
export const familiarsOf = (state: { familiars?: OwnedFamiliar[] }): OwnedFamiliar[] => state.familiars ?? [];

export const isFamiliar = (content: Content, id: string): boolean => id in content.helpers.familiars.byId;

export function familiarDef(content: Content, familiarId: string): FamiliarDef {
  const def = content.helpers.familiars.byId[familiarId];
  if (!def) throw new Error(`unknown familiar "${familiarId}"`);
  return def;
}

/** The familiar perched on hero `uid`, if any. */
export const familiarOn = (state: RunState, uid: number): OwnedFamiliar | undefined => familiarsOf(state).find((f) => f.host === uid);

/** Heroes a new familiar may perch on: every team member (a fallen one too) that holds none. */
export const freeHosts = (state: RunState): number[] => state.team.filter((unit) => !familiarOn(state, unit.uid)).map((unit) => unit.uid);

export type FamiliarCraftBlock = 'ended' | 'max_stars' | 'no_host' | 'dust';

/**
 * Why crafting `familiarId` is not possible right now, or null when it is. 'no_host': a first craft needs a hero that
 * holds no familiar yet. Familiars take no helper place, so the helper cap never blocks them.
 */
export function familiarCraftBlock(content: Content, state: RunState, familiarId: string): FamiliarCraftBlock | null {
  const def = familiarDef(content, familiarId);
  if (state.phase === 'ended') return 'ended';
  const owned = familiarsOf(state).find((f) => f.familiarId === familiarId);
  if (owned && owned.stars >= content.helpers.maxStars) return 'max_stars';
  if (!owned && freeHosts(state).length === 0) return 'no_host';
  const dust = dustOf(state);
  if (DUST_IDS.some((kind) => dust[kind] < (def.cost[kind] ?? 0))) return 'dust';
  return null;
}

/** A first craft names a free hero; a star-up names none. */
export function canCraftFamiliar(content: Content, state: RunState, familiarId: string, uid: number | null): boolean {
  if (!isFamiliar(content, familiarId) || familiarCraftBlock(content, state, familiarId) !== null) return false;
  const owned = familiarsOf(state).some((f) => f.familiarId === familiarId);
  return owned ? uid === null : uid !== null && freeHosts(state).includes(uid);
}

export function craftFamiliar(content: Content, state: RunState, familiarId: string, uid: number | null, events: GameEvent[]): void {
  if (!canCraftFamiliar(content, state, familiarId, uid)) throw new Error('that familiar cannot be crafted');
  const def = familiarDef(content, familiarId);
  const dust = dustOf(state);
  const spent: Partial<Record<DustId, number>> = {};
  for (const kind of DUST_IDS) {
    const cost = def.cost[kind];
    if (cost === undefined) continue;
    dust[kind] -= cost;
    spent[kind] = cost;
  }
  state.dust = dust;
  const owned = familiarsOf(state).map((f) => ({ ...f }));
  const mine = owned.find((f) => f.familiarId === familiarId);
  if (mine) mine.stars++;
  else owned.push({ familiarId, stars: 1, host: uid });
  state.familiars = owned;
  events.push({ type: 'FamiliarCrafted', familiarId, stars: mine?.stars ?? 1, uid: mine ? mine.host : uid, spent });
}

/** An owned familiar may move to any team member it is not already on. */
export function canAttach(content: Content, state: RunState, familiarId: string, uid: number): boolean {
  if (state.phase === 'ended' || !isFamiliar(content, familiarId)) return false;
  const mine = familiarsOf(state).find((f) => f.familiarId === familiarId);
  return mine !== undefined && mine.host !== uid && state.team.some((unit) => unit.uid === uid);
}

/** Moves a familiar onto hero `uid`. One already there swaps to the mover's old hero, or waits at the altar if it had none. */
export function attachFamiliar(content: Content, state: RunState, familiarId: string, uid: number, events: GameEvent[]): void {
  if (!canAttach(content, state, familiarId, uid)) throw new Error('that familiar cannot move there');
  const owned = familiarsOf(state).map((f) => ({ ...f }));
  const mine = owned.find((f) => f.familiarId === familiarId);
  if (!mine) return;
  const from = mine.host;
  const sitting = owned.find((f) => f.host === uid);
  mine.host = uid;
  events.push({ type: 'FamiliarAttached', familiarId, uid, from });
  if (sitting) {
    sitting.host = from;
    events.push(from === null ? { type: 'FamiliarDetached', familiarId: sitting.familiarId, from: uid } : { type: 'FamiliarAttached', familiarId: sitting.familiarId, uid: from, from: uid });
  }
  state.familiars = owned;
}

/** A familiar whose hero is no longer in the team waits at the altar (the player perches it again). */
export function releaseOrphans(state: RunState, events: GameEvent[]): void {
  const list = familiarsOf(state);
  if (!list.some((f) => f.host !== null && !state.team.some((unit) => unit.uid === f.host))) return;
  state.familiars = list.map((f) => {
    if (f.host === null || state.team.some((unit) => unit.uid === f.host)) return f;
    events.push({ type: 'FamiliarDetached', familiarId: f.familiarId, from: f.host });
    return { ...f, host: null };
  });
}

/** The familiar management actions open right now (listed with the other management actions). */
export function familiarActions(content: Content, state: RunState): Array<{ type: 'craftFamiliar'; familiarId: string; uid: number | null } | { type: 'attachFamiliar'; familiarId: string; uid: number }> {
  const out: ReturnType<typeof familiarActions> = [];
  for (const familiarId of content.helpers.familiars.order) {
    if (familiarCraftBlock(content, state, familiarId) !== null) continue;
    const owned = familiarsOf(state).some((f) => f.familiarId === familiarId);
    if (owned) out.push({ type: 'craftFamiliar', familiarId, uid: null });
    else for (const uid of freeHosts(state)) out.push({ type: 'craftFamiliar', familiarId, uid });
  }
  for (const mine of familiarsOf(state)) {
    for (const unit of state.team) if (canAttach(content, state, mine.familiarId, unit.uid)) out.push({ type: 'attachFamiliar', familiarId: mine.familiarId, uid: unit.uid });
  }
  return out;
}

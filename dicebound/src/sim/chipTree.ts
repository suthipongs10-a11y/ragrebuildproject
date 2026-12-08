import type { ForkSideId, LoadoutOption } from '../data/chipTreeSchema';
import type { Content } from '../data/content';
import type { ModKey, Mods } from '../data/gameSchema';
import type { ChipRunState, GameEvent, RunState } from './types';

export type NodeStatus = 'owned' | 'available' | 'locked' | 'too_poor';
export type ForkChoices = Record<string, ForkSideId>;

/** Where a node stands: owned, open to buy, behind an unowned prerequisite, or open but out of reach of the chips. An unknown id reads as locked. */
export function nodeStatus(content: Content, owned: readonly string[], shards: number, id: string): NodeStatus {
  const node = content.chipTree.byId[id];
  if (!node) return 'locked';
  if (owned.includes(id)) return 'owned';
  if (node.requires !== null && !owned.includes(node.requires)) return 'locked';
  return shards >= node.cost ? 'available' : 'too_poor';
}

/** The nodes and chips left after buying `id`, or null when it cannot be bought. Never changes its inputs. */
export function buyNode(content: Content, owned: readonly string[], shards: number, id: string): { owned: string[]; shards: number } | null {
  if (nodeStatus(content, owned, shards, id) !== 'available') return null;
  const node = content.chipTree.byId[id];
  if (!node) return null;
  return { owned: [...owned, id], shards: shards - node.cost };
}

/** The side a fork plays with: the stored choice, else 'a' (the side a freshly bought fork starts on). */
export function activeSide(forks: Readonly<ForkChoices>, id: string): ForkSideId {
  return forks[id] === 'b' ? 'b' : 'a';
}

/** Fork choices with `id` switched to `side`, or null when `id` is not an owned fork. Free, and never changes its inputs. */
export function setFork(content: Content, owned: readonly string[], forks: Readonly<ForkChoices>, id: string, side: ForkSideId): ForkChoices | null {
  if (content.chipTree.byId[id]?.kind !== 'fork' || !owned.includes(id)) return null;
  return { ...forks, [id]: side };
}

/** Every loadout option the owned nodes offer, in tree order. */
export function ownedLoadouts(content: Content, owned: readonly string[]): LoadoutOption[] {
  return content.chipTree.order.flatMap((id) => {
    const node = content.chipTree.byId[id];
    return node?.kind === 'loadout' && owned.includes(id) ? node.options : [];
  });
}

function addMods(into: Mods, mods: Mods): void {
  for (const [key, value] of Object.entries(mods) as Array<[ModKey, number]>) into[key] = (into[key] ?? 0) + value;
}

/**
 * What the tree gives a run started with these nodes, fork sides and loadout pick. Throws on an unknown node, or a
 * loadout pick that no owned node offers. Never changes its inputs.
 */
export function chipRunState(content: Content, perks: readonly string[], forks: Readonly<ForkChoices> = {}, loadout: string | null = null): ChipRunState {
  for (const id of perks) if (!(id in content.chipTree.byId)) throw new Error(`unknown chip perk "${id}"`);
  const mods: Mods = {};
  const sides: ChipRunState['forks'] = {};
  const unlocked = { charms: new Set<string>(), relics: new Set<string>(), fates: new Set<string>() };
  for (const id of perks) {
    const node = content.chipTree.byId[id];
    if (node?.kind === 'fork') {
      const side = activeSide(forks, id);
      sides[id] = side;
      addMods(mods, node[side].mods);
    } else if (node?.kind === 'unlock') {
      node.charms.forEach((c) => unlocked.charms.add(c));
      node.relics.forEach((r) => unlocked.relics.add(r));
      node.fates.forEach((f) => unlocked.fates.add(f));
    }
  }
  if (loadout !== null) {
    const entry = content.chipTree.loadouts[loadout];
    if (!entry || !perks.includes(entry.node)) throw new Error(`loadout "${loadout}" is not owned`);
    addMods(mods, entry.option.mods ?? {});
  }
  const { gated } = content.chipTree;
  return {
    mods,
    forks: sides,
    loadout,
    locked: {
      charms: gated.charms.filter((id) => !unlocked.charms.has(id)),
      relics: gated.relics.filter((id) => !unlocked.relics.has(id)),
      fates: gated.fates.filter((id) => !unlocked.fates.has(id)),
    },
  };
}

/** The run's loadout pick, if any. */
export function pickedLoadout(content: Content, state: RunState): LoadoutOption | null {
  const id = state.chip.loadout;
  return id === null ? null : (content.chipTree.loadouts[id]?.option ?? null);
}

/** The class the first starting hero is swapped for, or null. */
export function loadoutUnit(content: Content, state: RunState): string | null {
  return pickedLoadout(content, state)?.unit ?? null;
}

/**
 * Special faces the tree fits before the first roll: each active fork side's faces, then the loadout face, on the lowest
 * blank side that is not the crit side (the same rule the bot and the spirits use). A full die simply takes no more.
 */
export function fitStartFaces(content: Content, state: RunState, events: GameEvent[]): void {
  const faces: string[] = [];
  for (const [id, side] of Object.entries(state.chip.forks)) {
    const node = content.chipTree.byId[id];
    if (node?.kind === 'fork') faces.push(...(node[side].faces ?? []));
  }
  const loadoutFace = pickedLoadout(content, state)?.face;
  if (loadoutFace) faces.push(loadoutFace);
  const { die } = content.rules;
  for (const faceId of faces) {
    let face = die.min;
    while (face <= die.max && (face === die.critFace || state.dieFaces[face - die.min] !== null)) face++;
    if (face > die.max) return;
    state.dieFaces[face - die.min] = faceId;
    events.push({ type: 'FacePlaced', face, faceId });
  }
}

/** Ids of one pool that this run may draw from. */
export function openPool<T extends string>(state: RunState, pool: keyof ChipRunState['locked'], ids: readonly T[]): T[] {
  const locked = state.chip.locked[pool];
  return locked.length === 0 ? [...ids] : ids.filter((id) => !locked.includes(id));
}


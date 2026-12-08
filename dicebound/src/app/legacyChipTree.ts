import type { Mods, ModKey } from '../data/gameSchema';
import legacyJson from '../data/legacy/chip_tree_v1.json';

/** The v1 Bone Chip tree as the migrations read it: cost and numbers per old perk id. */
const LEGACY = (legacyJson as { nodes: Record<string, { cost: number; mods: Mods }> }).nodes;

const ids = (perks: unknown): string[] => (Array.isArray(perks) ? perks.filter((id): id is string => typeof id === 'string') : []);

/** Chips spent on these v1 perks (unknown ids count nothing). */
export function legacyPerkCost(perks: unknown): number {
  return ids(perks).reduce((sum, id) => sum + (LEGACY[id]?.cost ?? 0), 0);
}

/** The v1 perks' numbers, summed. */
export function legacyPerkMods(perks: unknown): Mods {
  const out: Mods = {};
  for (const id of ids(perks)) {
    for (const [key, value] of Object.entries(LEGACY[id]?.mods ?? {}) as Array<[ModKey, number]>) out[key] = (out[key] ?? 0) + value;
  }
  return out;
}

import { z } from 'zod';
import { modsSchema } from './gameSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/** What every node shares: where it sits, what it costs and the picture drawn on it (an existing charm, relic, face or tile icon). */
const nodeBase = {
  id,
  branch: id,
  /** Bone Chips it costs. */
  cost: z.number().int().positive(),
  /** The node that must be owned first (the one below it in the branch); null for the first. */
  requires: id.nullable(),
  icon: id,
};

/** One side of a fork: numbers summed into the run, and special die faces fitted at the start (lowest blank side first). */
export const forkSideSchema = z.object({ icon: id, mods: modsSchema, faces: z.array(id).optional() }).strict();
export type ForkSide = z.infer<typeof forkSideSchema>;
export const FORK_SIDES = ['a', 'b'] as const;
export type ForkSideId = (typeof FORK_SIDES)[number];

/** One run-start pick: a special face on the die, the class of the first hero, or numbers for the run. */
export const loadoutOptionSchema = z
  .object({ id, icon: id, face: id.optional(), unit: id.optional(), mods: modsSchema.optional() })
  .strict();
export type LoadoutOption = z.infer<typeof loadoutOptionSchema>;

/**
 * Three kinds of node. fork: two sides, one active at a time (switchable outside a run) · unlock: charms, relics and
 * fate cards that stay out of the random pools until the node is owned · loadout: options picked at the start of a run.
 */
export const chipNodeSchema = z.discriminatedUnion('kind', [
  z.object({ ...nodeBase, kind: z.literal('fork'), a: forkSideSchema, b: forkSideSchema }).strict(),
  z
    .object({ ...nodeBase, kind: z.literal('unlock'), charms: z.array(id).default([]), relics: z.array(id).default([]), fates: z.array(id).default([]) })
    .strict(),
  z.object({ ...nodeBase, kind: z.literal('loadout'), options: z.array(loadoutOptionSchema).min(1) }).strict(),
]);
export type ChipNodeDef = z.infer<typeof chipNodeSchema>;
export type ForkNodeDef = Extract<ChipNodeDef, { kind: 'fork' }>;
export type UnlockNodeDef = Extract<ChipNodeDef, { kind: 'unlock' }>;
export type LoadoutNodeDef = Extract<ChipNodeDef, { kind: 'loadout' }>;

export const chipTreeFileSchema = z.object({ branches: z.array(id).min(1), nodes: z.array(chipNodeSchema).min(1) }).strict();
export type ChipTreeFile = z.infer<typeof chipTreeFileSchema>;

/** Gated ids by pool: what an unlock node keeps out of a run until it is owned. */
export interface ChipPools {
  charms: string[];
  relics: string[];
  fates: string[];
}

/** The tree as the sim reads it: nodes in file order (so a branch climbs bottom to top), by id, every gated id and every loadout option. */
export interface ChipTreeContent {
  branches: string[];
  order: string[];
  byId: Record<string, ChipNodeDef>;
  gated: ChipPools;
  /** Loadout option id -> the option and the node that offers it. */
  loadouts: Record<string, { node: string; option: LoadoutOption }>;
}

/** What the tree is checked against: every id it may name. */
export interface ChipTreeRefs {
  charms: Record<string, unknown>;
  relics: Record<string, unknown>;
  fates: string[];
  faces: Record<string, unknown>;
  units: Record<string, unknown>;
}

export function indexChipTree(file: ChipTreeFile): ChipTreeContent {
  const gated: ChipPools = { charms: [], relics: [], fates: [] };
  const loadouts: ChipTreeContent['loadouts'] = {};
  for (const node of file.nodes) {
    if (node.kind === 'unlock') {
      gated.charms.push(...node.charms);
      gated.relics.push(...node.relics);
      gated.fates.push(...node.fates);
    }
    if (node.kind === 'loadout') for (const option of node.options) loadouts[option.id] = { node: node.id, option };
  }
  return { branches: file.branches, order: file.nodes.map((n) => n.id), byId: Object.fromEntries(file.nodes.map((n) => [n.id, n])), gated, loadouts };
}

/** Problems with ids, branches, prerequisites, fork sides, unlock lists and loadout options. */
export function validateChipTree(file: ChipTreeFile, refs: ChipTreeRefs): string[] {
  const problems: string[] = [];
  const where = 'chip_tree.json';
  const byId = new Map<string, ChipNodeDef>();
  const need = (node: string, what: string, ok: boolean, ref: string): void => {
    if (!ok) problems.push(`${where}: ${node} names unknown ${what} "${ref}"`);
  };
  for (const node of file.nodes) {
    if (byId.has(node.id)) problems.push(`${where}: duplicate id "${node.id}"`);
    byId.set(node.id, node);
  }
  const gatedSeen = new Set<string>();
  const optionSeen = new Set<string>();
  for (const node of file.nodes) {
    if (!file.branches.includes(node.branch)) problems.push(`${where}: ${node.id} is in unlisted branch "${node.branch}"`);
    if (node.requires !== null) {
      const before = byId.get(node.requires);
      if (!before) problems.push(`${where}: ${node.id} requires unknown node "${node.requires}"`);
      else if (before.branch !== node.branch) problems.push(`${where}: ${node.id} requires "${node.requires}" from another branch`);
    }
    if (node.kind === 'fork') {
      for (const side of [node.a, node.b]) {
        // A side that changes nothing is not a choice.
        if (Object.keys(side.mods).length === 0 && (side.faces ?? []).length === 0) problems.push(`${where}: ${node.id} has a side that does nothing`);
        for (const face of side.faces ?? []) need(node.id, 'face', face in refs.faces, face);
      }
    } else if (node.kind === 'unlock') {
      const lists: Array<[string, string[], (ref: string) => boolean]> = [
        ['charm', node.charms, (ref) => ref in refs.charms],
        ['relic', node.relics, (ref) => ref in refs.relics],
        ['fate', node.fates, (ref) => refs.fates.includes(ref)],
      ];
      if (lists.every(([, list]) => list.length === 0)) problems.push(`${where}: ${node.id} unlocks nothing`);
      for (const [what, list, known] of lists) {
        for (const ref of list) {
          need(node.id, what, known(ref), ref);
          if (gatedSeen.has(`${what}:${ref}`)) problems.push(`${where}: ${what} "${ref}" is unlocked by more than one node`);
          gatedSeen.add(`${what}:${ref}`);
        }
      }
    } else {
      for (const option of node.options) {
        if (optionSeen.has(option.id)) problems.push(`${where}: duplicate loadout option "${option.id}"`);
        optionSeen.add(option.id);
        const grants = [option.face, option.unit, option.mods].filter((g) => g !== undefined).length;
        if (grants !== 1) problems.push(`${where}: loadout option ${option.id} needs exactly one of face, unit or mods`);
        if (option.face !== undefined) need(node.id, 'face', option.face in refs.faces, option.face);
        if (option.unit !== undefined) need(node.id, 'unit', option.unit in refs.units, option.unit);
        if (option.mods !== undefined && Object.keys(option.mods).length === 0) problems.push(`${where}: loadout option ${option.id} has empty mods`);
      }
    }
  }
  return problems;
}

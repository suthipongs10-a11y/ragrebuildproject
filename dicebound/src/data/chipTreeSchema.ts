import { z } from 'zod';
import { modsSchema } from './gameSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/** One permanent perk bought with Bone Chips; its mods apply to every future run. */
export const chipNodeSchema = z
  .object({
    id,
    branch: id,
    /** Bone Chips it costs. */
    cost: z.number().int().positive(),
    /** The node that must be owned first (the one below it in the branch); null for the first. */
    requires: id.nullable(),
    mods: modsSchema,
  })
  .strict();
export type ChipNodeDef = z.infer<typeof chipNodeSchema>;

export const chipTreeFileSchema = z.object({ branches: z.array(id).min(1), nodes: z.array(chipNodeSchema).min(1) }).strict();
export type ChipTreeFile = z.infer<typeof chipTreeFileSchema>;

/** The tree as the sim reads it: nodes in file order (so a branch climbs bottom to top) and by id. */
export interface ChipTreeContent {
  branches: string[];
  order: string[];
  byId: Record<string, ChipNodeDef>;
}

/** Problems with ids, branches, prerequisites, costs and empty mods. */
export function validateChipTree(file: ChipTreeFile): string[] {
  const problems: string[] = [];
  const where = 'chip_tree.json';
  const byId = new Map<string, ChipNodeDef>();
  for (const node of file.nodes) {
    if (byId.has(node.id)) problems.push(`${where}: duplicate id "${node.id}"`);
    byId.set(node.id, node);
  }
  for (const node of file.nodes) {
    if (!file.branches.includes(node.branch)) problems.push(`${where}: ${node.id} is in unlisted branch "${node.branch}"`);
    if (Object.keys(node.mods).length === 0) problems.push(`${where}: ${node.id} has no mods`);
    if (node.requires === null) continue;
    const before = byId.get(node.requires);
    if (!before) problems.push(`${where}: ${node.id} requires unknown node "${node.requires}"`);
    else if (before.branch !== node.branch) problems.push(`${where}: ${node.id} requires "${node.requires}" from another branch`);
  }
  return problems;
}

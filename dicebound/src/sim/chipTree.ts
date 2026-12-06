import type { Content } from '../data/content';

export type NodeStatus = 'owned' | 'available' | 'locked' | 'too_poor';

/** Where a perk stands: owned, open to buy, behind an unowned prerequisite, or open but out of reach of the chips. An unknown id reads as locked. */
export function nodeStatus(content: Content, owned: readonly string[], shards: number, id: string): NodeStatus {
  const node = content.chipTree.byId[id];
  if (!node) return 'locked';
  if (owned.includes(id)) return 'owned';
  if (node.requires !== null && !owned.includes(node.requires)) return 'locked';
  return shards >= node.cost ? 'available' : 'too_poor';
}

/** The perks and chips left after buying `id`, or null when it cannot be bought. Never changes its inputs. */
export function buyNode(content: Content, owned: readonly string[], shards: number, id: string): { owned: string[]; shards: number } | null {
  if (nodeStatus(content, owned, shards, id) !== 'available') return null;
  const node = content.chipTree.byId[id];
  if (!node) return null;
  return { owned: [...owned, id], shards: shards - node.cost };
}

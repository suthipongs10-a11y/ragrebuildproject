import type { Rarity } from '../data/gameSchema';
import type { GameAssets } from './assets';

/** Which art set each rarity wears. Tier no longer picks the sprite: it is shown as stars instead. */
const LOOK_TIER: Record<Rarity, number> = { common: 1, advanced: 2, rare: 3, legendary: 3, mythic: 3 };

/**
 * Legendary and mythic art is still pending. When the frames `<sprite>_t4_idle` / `_t5_idle` land in the atlas
 * they are picked up here with no other code change; until then those rarities reuse the t3 set.
 */
const PENDING_ART_TIER: Partial<Record<Rarity, number>> = { legendary: 4, mythic: 5 };

/** Sprite-set prefix (`char_knight_t3`) a unit of this rarity is drawn with. */
export function unitPrefix(assets: GameAssets, sprite: string, rarity: Rarity): string {
  const pending = PENDING_ART_TIER[rarity];
  if (pending !== undefined && assets.has(`${sprite}_t${pending}_idle`)) return `${sprite}_t${pending}`;
  return `${sprite}_t${LOOK_TIER[rarity]}`;
}

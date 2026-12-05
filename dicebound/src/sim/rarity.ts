import type { Content } from '../data/content';
import { RARITIES, type Rarity } from '../data/gameSchema';
import type { Rng } from './rng';
import type { RunState } from './types';

/** Rarity an omen in [0, 1) stands for on a recruit tile of the given stars. */
export function rarityForOmen(content: Content, stars: number, omen: number): Rarity {
  const weights = content.rules.rarity.weightsByStars[stars - 1];
  if (!weights) throw new Error(`no rarity weights for ${stars} stars`);
  const total = RARITIES.reduce((sum, rarity) => sum + weights[rarity], 0);
  const point = omen * total;
  let edge = 0;
  let last: Rarity = RARITIES[0];
  for (const rarity of RARITIES) {
    if (weights[rarity] <= 0) continue;
    edge += weights[rarity];
    last = rarity;
    if (point < edge) return rarity;
  }
  // Float rounding can leave the top edge a hair under the total.
  return last;
}

/**
 * The rarity landing on `tileIndex` would grant with the current omen, or null if that
 * landing recruits nobody. Shared with the landing itself so the shown glow never lies.
 */
export function omenRarity(content: Content, state: RunState, tileIndex: number): Rarity | null {
  const tile = state.board[tileIndex];
  if (!tile) return null;
  const effect = content.tiles[tile.tileId]?.effect;
  if (effect?.kind !== 'recruit') return null;
  // A hazard that blocks the tile swallows the recruit too.
  if (tile.hazard && content.hazards[tile.hazard]?.blocksTile) return null;
  return rarityForOmen(content, tile.stars, state.omen);
}

/** One draw per die value the player can act on, so the rng stream stays deterministic. */
export function drawOmen(state: RunState, rng: Rng): void {
  state.omen = rng.next();
}

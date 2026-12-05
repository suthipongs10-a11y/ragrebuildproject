import type { Content } from '../data/content';
import { RARITIES, type Rarity } from '../data/gameSchema';
import type { Rng } from './rng';
import { grantedRarity, tileTaker } from './team';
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
 * The rarity the current omen offers on `tileIndex` (the awakened level when it would awaken
 * the tile's taker), or null if nobody takes the tile. Shared with the landing itself so the shown glow never lies.
 */
export function omenRarity(content: Content, state: RunState, tileIndex: number): Rarity | null {
  const tile = state.board[tileIndex];
  if (!tile) return null;
  const effect = content.tiles[tile.tileId]?.effect;
  if (effect?.kind !== 'recruit') return null;
  // A hazard that blocks the tile swallows the recruit too.
  if (tile.hazard && content.hazards[tile.hazard]?.blocksTile) return null;
  const taker = tileTaker(content, state, effect.unit);
  if (!taker) return null;
  const omen = rarityForOmen(content, tile.stars, state.omen);
  if (taker === 'recruit') return omen;
  // Show what the roll offers; only an awakening changes the level on display.
  const granted = grantedRarity(content, taker.rarity, omen);
  return granted === content.rules.rarity.awaken.to ? granted : omen;
}

/** The raw omen level for a tile's stars, before the taker's own rarity is weighed in. */
export function omenLevel(content: Content, state: RunState, stars: number): Rarity {
  return rarityForOmen(content, stars, state.omen);
}

/** One draw per die value the player can act on, so the rng stream stays deterministic. */
export function drawOmen(state: RunState, rng: Rng): void {
  state.omen = rng.next();
}

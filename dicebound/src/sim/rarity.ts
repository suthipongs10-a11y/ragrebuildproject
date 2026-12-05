import type { Content } from '../data/content';
import { RARITIES, type Rarity } from '../data/gameSchema';
import type { Rng } from './rng';
import { comboPreview } from './combos';
import { grantedRarity, tileTaker } from './team';
import type { Combo, RunState } from './types';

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

/** The highest level any star row can roll: a combo may lift an omen up to it, never past (the top is earned by awakening). */
function topRollable(content: Content): number {
  const levels = content.rules.rarity.weightsByStars.flatMap((weights) => RARITIES.filter((rarity) => weights[rarity] > 0).map((rarity) => RARITIES.indexOf(rarity)));
  return Math.max(0, ...levels);
}

/** An omen level as a combo leaves it: a triple lifts it, capped at the highest rollable level. */
export function comboOmen(content: Content, omen: Rarity, combo: Combo | null): Rarity {
  if (combo !== 'triple') return omen;
  const rank = RARITIES.indexOf(omen);
  const raised = Math.max(rank, Math.min(topRollable(content), rank + content.rules.rollCombos.tripleOmenSteps));
  return RARITIES[raised] ?? omen;
}

/**
 * The rarity the current omen offers on `tileIndex` (the awakened level when it would awaken
 * the tile's taker), or null if nobody takes the tile. Shared with the landing itself so the shown glow never lies.
 * `value` is the die value the move would use (default: the current roll), so a triple it completes shows its lift;
 * pass null for a warp, which never makes a combo.
 */
export function omenRarity(content: Content, state: RunState, tileIndex: number, value: number | null = state.turnState.roll): Rarity | null {
  const tile = state.board[tileIndex];
  if (!tile) return null;
  const effect = content.tiles[tile.tileId]?.effect;
  if (effect?.kind !== 'recruit') return null;
  // A hazard that blocks the tile swallows the recruit too.
  if (tile.hazard && content.hazards[tile.hazard]?.blocksTile) return null;
  const taker = tileTaker(content, state, effect.unit);
  if (!taker) return null;
  const omen = comboOmen(content, rarityForOmen(content, tile.stars, state.omen), comboPreview(content, state, value));
  if (taker === 'recruit') return omen;
  // Show what the roll offers; only an awakening changes the level on display.
  const granted = grantedRarity(content, taker.rarity, omen);
  return granted === content.rules.rarity.awaken.to ? granted : omen;
}

/** The omen level for a tile's stars as `combo` leaves it, before the taker's own rarity is weighed in. */
export function omenLevel(content: Content, state: RunState, stars: number, combo: Combo | null = null): Rarity {
  return comboOmen(content, rarityForOmen(content, stars, state.omen), combo);
}

/** One draw per die value the player can act on, so the rng stream stays deterministic. */
export function drawOmen(state: RunState, rng: Rng): void {
  state.omen = rng.next();
}

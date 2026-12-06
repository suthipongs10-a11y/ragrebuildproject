import type { Content } from '../data/content';
import type { Rarity } from '../data/gameSchema';
import { comboPreview } from './combos';
import { liftRarity, rarityForRoll } from './items';
import type { Rng } from './rng';
import type { Combo, RunState, TileState } from './types';

/** Rarity an omen in [0, 1) stands for on a tile of the given stars (items.json drops.weightsByStars). */
export function rarityForOmen(content: Content, stars: number, omen: number): Rarity {
  return rarityForRoll(content, stars, omen);
}

/** An omen level as a combo leaves it: a triple lifts it (up to the top level, mythic included). */
export function comboOmen(content: Content, omen: Rarity, combo: Combo | null): Rarity {
  return combo === 'triple' ? liftRarity(omen, content.rules.rollCombos.tripleOmenSteps) : omen;
}

/** The omen level for a tile's stars as `combo` leaves it. */
export function omenLevel(content: Content, state: RunState, stars: number, combo: Combo | null = null): Rarity {
  return comboOmen(content, rarityForOmen(content, stars, state.omen), combo);
}

/** The tile's own drop chance at its stars; a hazard that blocks the tile swallows it. */
export function tileDropChance(content: Content, tile: TileState): number {
  if (tile.hazard && content.hazards[tile.hazard]?.blocksTile) return 0;
  return content.items.drops.tiles[tile.tileId]?.[tile.stars - 1] ?? 0;
}

export interface LandingDrop {
  rarity: Rarity;
  /** 'combo' when only the combo made it drop (a triple always counts as the combo's). */
  source: 'tile' | 'combo';
}

/**
 * What landing on `index` with `combo` drops, read from the omens drawn with the roll: an item when the
 * drop omen is under the tile's chance (plus a pair's bonus; a triple always drops), of the omen's rarity
 * on the tile's star row (a triple lifts it). Null = nothing. The landing itself uses this, so the glow never lies.
 */
export function landingDrop(content: Content, state: RunState, index: number, combo: Combo | null): LandingDrop | null {
  const tile = state.board[index];
  if (!tile) return null;
  const base = tileDropChance(content, tile);
  const triple = combo === 'triple';
  const chance = base + (combo === 'pair' ? content.items.drops.pairBonus : 0);
  if (!triple && state.dropOmen >= chance) return null;
  return { rarity: omenLevel(content, state, tile.stars, combo), source: triple || state.dropOmen >= base ? 'combo' : 'tile' };
}

/**
 * The rarity of the item a move onto `tileIndex` would drop with the current omens, or null when it drops nothing.
 * `value` is the die value the move would use (default: the current roll), so a combo it completes shows;
 * pass null for a warp, which never makes a combo.
 */
export function omenRarity(content: Content, state: RunState, tileIndex: number, value: number | null = state.turnState.roll): Rarity | null {
  return landingDrop(content, state, tileIndex, comboPreview(content, state, value))?.rarity ?? null;
}

/** Two draws per die value the player can act on (rarity, then whether it drops), so the rng stream stays deterministic. */
export function drawOmen(state: RunState, rng: Rng): void {
  state.omen = rng.next();
  state.dropOmen = rng.next();
}

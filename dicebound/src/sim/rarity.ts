import type { Content } from '../data/content';
import type { Rarity } from '../data/gameSchema';
import type { ItemSlot } from '../data/itemSchema';
import { comboPreview } from './combos';
import { liftRarity, rarityForRoll } from './items';
import { dropWeights, runRule } from './difficulty';
import { mod } from './mods';
import type { Rng } from './rng';
import { shoalBonus } from './tide';
import type { Combo, RunState, TileState } from './types';

const PERCENT = 100;

/** Rarity an omen in [0, 1) stands for on a tile of the given stars (items.json drops.weightsByStars). */
export function rarityForOmen(content: Content, stars: number, omen: number, table = content.items.drops.weightsByStars): Rarity {
  return rarityForRoll(content, stars, omen, table);
}

/** A dropped item's rarity at the run's level: its weights table, then lifted by dropRarityLift (scarce_loot). */
export function dropRarity(content: Content, state: RunState, stars: number, roll: number): Rarity {
  return liftRarity(rarityForRoll(content, stars, roll, dropWeights(content, state)), runRule(content, state, 'dropRarityLift'));
}

/** An omen level as a combo leaves it: a triple lifts it (up to the top level, mythic included; charms may lift it more). */
export function comboOmen(content: Content, state: RunState, omen: Rarity, combo: Combo | null): Rarity {
  return combo === 'triple' ? liftRarity(omen, content.rules.rollCombos.tripleOmenSteps + mod(content, state, 'tripleOmenSteps')) : omen;
}

/** The omen level for a tile's stars as `combo` leaves it; a tile at the top star level may be lifted by charms. */
export function omenLevel(content: Content, state: RunState, stars: number, combo: Combo | null = null): Rarity {
  const level = comboOmen(content, state, dropRarity(content, state, stars, state.omen), combo);
  return stars >= content.rules.maxStars ? liftRarity(level, mod(content, state, 'topStarRarity')) : level;
}

/** Multiplier on every item drop chance from charms and relics (dropChancePct). */
export function dropChanceFactor(content: Content, state: RunState): number {
  return Math.max(0, 1 + mod(content, state, 'dropChancePct') / PERCENT);
}

/** True while a hazard covers the tile (or frost seals it) and swallows what it would drop. */
function tileBlocked(content: Content, tile: TileState): boolean {
  // A frozen tile shatters instead of dropping (frostcrust).
  return tile.frost === 'frozen' || (!!tile.hazard && !!content.hazards[tile.hazard]?.blocksTile);
}

/** The tile's own drop chance at its stars; a hazard that blocks the tile swallows it. */
export function tileDropChance(content: Content, tile: TileState): number {
  if (tileBlocked(content, tile)) return 0;
  return content.items.drops.tiles[tile.tileId]?.[tile.stars - 1] ?? 0;
}

/** The item family a tile drops (tile and combo drops only), or null for a tile that drops any type or nothing. */
export function tileDropSlot(content: Content, tileId: string): ItemSlot | null {
  return content.items.drops.tileSlots[tileId] ?? null;
}

export interface LandingDrop {
  rarity: Rarity;
  /** 'combo' when only the combo made it drop (a triple always counts as the combo's). */
  source: 'tile' | 'combo';
  /** The item family the drop is rolled from (null = any). */
  slot: ItemSlot | null;
  /** True for a plain find: the normal drop missed and the tile still turned up a common item. */
  plain: boolean;
}

/**
 * What landing on `index` with `combo` drops, read from the omens drawn with the roll: an item when the
 * drop omen is under the tile's chance (plus a pair's bonus; a triple always drops), of the omen's rarity
 * on the tile's star row (a triple lifts it). Just above that chance, the band `drops.plainFindChance` wide
 * gives a plain find instead: a common item of the tile's slot, from the very same drop omen (no extra draw).
 * Null = nothing. The landing itself uses this, so the glow never lies.
 */
export function landingDrop(content: Content, state: RunState, index: number, combo: Combo | null): LandingDrop | null {
  const tile = state.board[index];
  if (!tile) return null;
  const factor = dropChanceFactor(content, state);
  const base = tileDropChance(content, tile) * factor;
  const triple = combo === 'triple';
  const chance = base + (combo === 'pair' ? content.items.drops.pairBonus * factor : 0);
  const slot = tileDropSlot(content, tile.tileId);
  // A shoal at ebb (tide maps): the drop may be lifted, and the pity makes it sure.
  const shoal = shoalBonus(content, state, index);
  if (!triple && state.dropOmen >= chance && !shoal.sure) {
    const found = slot !== null && !tileBlocked(content, tile) && state.dropOmen < chance + content.items.drops.plainFindChance * factor;
    return found ? { rarity: 'common', source: 'tile', slot, plain: true } : null;
  }
  const rarity = liftRarity(omenLevel(content, state, tile.stars, combo), shoal.lift);
  return { rarity, source: triple || (state.dropOmen >= base && !shoal.sure) ? 'combo' : 'tile', slot, plain: false };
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

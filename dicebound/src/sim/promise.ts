import type { Content } from '../data/content';
import { RARITIES, type Rarity } from '../data/gameSchema';
import { nudgeOptions } from './nudge';
import { omenRarity } from './rarity';
import type { RunState } from './types';
import { landingIndex } from './wind';

/** The lowest rarity the die announces: a rare find or better. */
const PROMISE_FROM: Rarity = 'rare';

/**
 * The best drop (rare or above) the player can reach this turn, or null. It looks at the pending roll's landing,
 * every nudge the dock previews, and (on a warp face) every face the warp could pick: the same tiles and the same
 * omenRarity the board glow reads, so the die never announces what the board would not show.
 */
export function rollPromise(content: Content, state: RunState): Rarity | null {
  const roll = state.turnState.roll;
  if (state.phase !== 'decide' || roll === null) return null;
  const rarities: Array<Rarity | null> = [];
  if (state.turnState.warp) {
    // A warp never makes a combo, so each face is read with no value.
    for (let face = content.rules.die.min; face <= content.rules.die.max; face++) rarities.push(omenRarity(content, state, landingIndex(content, state, face), null));
  } else {
    rarities.push(omenRarity(content, state, landingIndex(content, state, roll), roll));
    for (const option of nudgeOptions(content, state)) rarities.push(omenRarity(content, state, option.tileIndex, option.value));
  }
  const best = Math.max(...rarities.map((rarity) => (rarity ? RARITIES.indexOf(rarity) : -1)));
  return best >= RARITIES.indexOf(PROMISE_FROM) ? (RARITIES[best] ?? null) : null;
}

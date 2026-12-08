import type { Content } from '../../data/content';
import { omenRarity } from '../../sim/rarity';
import type { Rarity } from '../../data/gameSchema';
import type { RunState } from '../../sim/types';
import { landingIndex, moveWalk } from '../../sim/wind';
import { TUNING } from '../anim/tuning';
import { RARITY_COLOR } from '../theme';
import type { Point } from './arcMath';

export interface PathPlan {
  /** Tiles the pawn will walk over, in order, ending on the target. */
  points: Point[];
  target: number;
  rarity: Rarity | null;
  color: number;
  /** Changes whenever the pawn, the roll or the omen does, so a stale trail is noticed. */
  key: string;
}

/** Where the light runs for the pending roll, and in which colour: the omen's on a recruit tile, a warm white otherwise. */
export function pathPlan(content: Content, state: RunState, roll: number, center: (index: number) => Point): PathPlan {
  const size = state.board.length;
  // The wind (if any) lengthens or shortens the walk and a flood skips the shoals: the light ends where the pawn really lands.
  const points: Point[] = moveWalk(content, state, roll).path.slice(0, size - 1).map(center);
  const target = landingIndex(content, state, roll);
  const rarity = omenRarity(content, state, target);
  return { points, target, rarity, color: rarity ? RARITY_COLOR[rarity] : TUNING.boardFx.path.neutral, key: `${state.position}:${roll}:${target}:${rarity ?? '-'}` };
}

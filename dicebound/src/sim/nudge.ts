import type { Content } from '../data/content';
import { critMultiplier } from './mods';
import { landingIndex } from './wind';
import type { GameEvent, RunState } from './types';

export interface NudgeOption {
  dir: 1 | -1;
  /** The die value the move would count (movement, combos, roll history). */
  value: number;
  /** Where the pawn would land. */
  tileIndex: number;
}

const DIRECTIONS = [-1, 1] as const;

/**
 * The nudges open right now, one per legal direction. A nudge needs a pending roll in 'decide', a nudge in hand
 * and no warp face (a warp already picks any face). The result stays on the die's faces (clamped, never 0 or 7),
 * so a nudged value is always one a combo can use. Feed `value` / `tileIndex` to comboPreview, chainTargets and
 * omenRarity to preview each direction: the nudge itself moves through the same code.
 */
export function nudgeOptions(content: Content, state: RunState): NudgeOption[] {
  const roll = state.turnState.roll;
  if (state.phase !== 'decide' || roll === null || state.nudges <= 0 || state.turnState.warp) return [];
  const { min, max } = content.rules.die;
  return DIRECTIONS.flatMap((dir): NudgeOption[] => {
    const value = roll + dir;
    if (value < min || value > max) return [];
    return [{ dir, value, tileIndex: landingIndex(content, state, value) }];
  });
}

/**
 * Spends a nudge and shifts the pending roll. The omens drawn with the roll stay. Like a force die, the new value
 * fires no special face and (unless rules.die.forcedDieCanCrit) no crit: a nudge away from a crit six gives it up.
 */
export function applyNudge(content: Content, state: RunState, dir: 1 | -1, events: GameEvent[]): void {
  const option = nudgeOptions(content, state).find((o) => o.dir === dir);
  const from = state.turnState.roll;
  if (!option || from === null) throw new Error('that nudge is not open');
  const { die } = content.rules;
  state.nudges--;
  const turn = state.turnState;
  turn.roll = option.value;
  turn.face = null;
  turn.warp = false;
  turn.crit = die.forcedDieCanCrit && option.value === die.critFace;
  turn.tileBoost = turn.crit ? critMultiplier(content, state) : 1;
  events.push({ type: 'RollNudged', from, to: option.value, left: state.nudges });
}

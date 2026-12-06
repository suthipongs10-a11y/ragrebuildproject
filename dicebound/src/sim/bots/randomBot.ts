import type { Content } from '../../data/content';
import { applyAction, legalActions } from '../apply';
import { isManageAction } from '../manage';
import { createRng } from '../rng';
import { createRun, type RunOptions } from '../run';
import type { Action, GameEvent, RunState } from '../types';

/** Keeps the bot's choices on a different random stream than the game's dice. */
const BOT_STREAM_SALT = 0x5bd1e995;

export type Bot = (content: Content, state: RunState, actions: Action[], pick: (count: number) => number) => Action;

/**
 * Picks any legal action with equal chance: the floor every real strategy must beat. It never opens the
 * equipment menu (drops still equip themselves into empty slots), so it cannot stall the run shuffling gear.
 */
export const randomBot: Bot = (_content, _state, all, pick) => {
  const actions = all.filter((action) => !isManageAction(action));
  const action = actions[pick(actions.length)];
  if (!action) throw new Error('no legal action');
  return action;
};

export interface RunSummary {
  seed: number;
  result: 'won' | 'lost';
  lap: number;
  turns: number;
  hearts: number;
  eventCount: number;
  /** Final state, for determinism checks and save tests. */
  state: RunState;
}

/** Plays one whole run. The bot draws from its own seeded stream so the game's dice stay untouched. */
export function playRun(
  content: Content,
  seed: number,
  bot: Bot,
  maxActions: number,
  /** Sees every batch of events together with the state they led to. */
  onEvents?: (events: GameEvent[], state: RunState) => void,
  /** A leader id, or full run options (difficulty, ...). */
  options?: string | RunOptions,
): RunSummary {
  const botRng = createRng(seed ^ BOT_STREAM_SALT);
  let { state, events } = createRun(content, seed, options);
  let eventCount = events.length;
  onEvents?.(events, state);
  for (let i = 0; i < maxActions && state.phase !== 'ended'; i++) {
    const actions = legalActions(content, state);
    ({ state, events } = applyAction(content, state, bot(content, state, actions, (count) => botRng.int(0, count - 1))));
    eventCount += events.length;
    onEvents?.(events, state);
  }
  if (state.result === null) throw new Error(`run ${seed} did not finish within ${maxActions} actions`);
  return { seed, result: state.result, lap: state.lap, turns: state.turn, hearts: state.hearts, eventCount, state };
}

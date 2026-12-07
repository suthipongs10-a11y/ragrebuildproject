import { loadContent, parseContent, RAW_CONTENT, type Content } from '../../src/data/content';
import { applyAction, legalActions } from '../../src/sim/apply';
import { isManageAction } from '../../src/sim/manage';
import { createRun } from '../../src/sim/run';
import type { Action, GameEvent, RunState } from '../../src/sim/types';

export const content = loadContent();

/** Content with some raw files replaced, for testing rules in isolation. */
export function contentWith(overrides: Partial<typeof RAW_CONTENT>): Content {
  return parseContent({ ...RAW_CONTENT, ...overrides });
}

export function start(seed = 1, using: Content = content): RunState {
  return createRun(using, seed, { startCharmOffer: false }).state;
}

/** Applies actions in order and returns the final state plus every event. */
export function play(state: RunState, actions: Action[], using: Content = content): { state: RunState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  let current = state;
  for (const action of actions) {
    const step = applyAction(using, current, action);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

/** Legal actions without the equipment / skill management that is open in every phase. */
export function phaseActions(state: RunState, using: Content = content): Action[] {
  return legalActions(using, state).filter((action) => !isManageAction(action));
}

export function eventsOf<T extends GameEvent['type']>(events: GameEvent[], type: T): Array<Extract<GameEvent, { type: T }>> {
  return events.filter((event): event is Extract<GameEvent, { type: T }> => event.type === type);
}

/** Rolls, then moves a chosen number of steps with a force die (so tests do not depend on luck). */
export function forceMove(state: RunState, face: number, using: Content = content): { state: RunState; events: GameEvent[] } {
  return play({ ...state, forceDice: state.forceDice + 1 }, [{ type: 'roll' }, { type: 'forceDie', face }], using);
}

type EliteLevels = Record<string, Record<string, unknown>>;

/** Content with every elite level's appearance rules patched (e.g. `{ chancePct: 0 }`); the rest of elites.json as is. */
export function elitesWith(patch: Record<string, unknown>, levels?: string[]): Content {
  const raw = RAW_CONTENT.elites as { levels: EliteLevels };
  const patched = Object.fromEntries(Object.entries(raw.levels).map(([id, level]) => [id, levels === undefined || levels.includes(id) ? { ...level, ...patch } : level]));
  return contentWith({ elites: { ...raw, levels: patched } });
}

/** Content where no elite can ever appear: runs must play exactly as before elites existed. */
export const noElites = (): Content => elitesWith({ chancePct: 0, perLapPct: 0, maxChancePct: 0 });

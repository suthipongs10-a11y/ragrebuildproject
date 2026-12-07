import { loadContent, parseContent, RAW_CONTENT, type Content } from '../../src/data/content';
import { applyAction, legalActions } from '../../src/sim/apply';
import { isManageAction } from '../../src/sim/manage';
import { createRun } from '../../src/sim/run';
import type { WandererId, WandererState } from '../../src/sim/roamerTypes';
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

type Raw = Record<string, unknown>;
const switchedOff = (key: 'bounty' | 'wanderers' | 'spirits' | 'paths'): Raw => ({ ...(RAW_CONTENT[key] as Raw), enabled: false });

/** Skill paths switched off (paths.json `enabled`): classes keep their Lv1 skill for good, exactly as before paths existed. */
export const PATHS_OFF: Partial<typeof RAW_CONTENT> = { paths: switchedOff('paths') };

/** Content without skill paths (everything else as shipped). */
export const noPaths = (): Content => contentWith(PATHS_OFF);

/** Content with paths.json fields replaced (top level), the rest as shipped. */
export const pathsWith = (patch: Raw): Content => contentWith({ paths: { ...(RAW_CONTENT.paths as Raw), ...patch } });

/** Fortune spirits switched off (fortune_spirits.json `enabled`), and the skill paths that came after them: combos pay exactly as before spirits existed. */
export const SPIRITS_OFF: Partial<typeof RAW_CONTENT> = { spirits: switchedOff('spirits'), ...PATHS_OFF };

/** Content without fortune spirits (the purse and the wanderers as shipped). */
export const noSpirits = (): Content => contentWith(SPIRITS_OFF);

/**
 * Content with fortune_spirits.json fields patched (one level deep), the rest as shipped. `quiet`: the purse and the
 * wanderers off too, so a test's landing is never a claim or a hare.
 */
export function spiritsWith(patch: Raw, quiet = false): Content {
  const raw = RAW_CONTENT.spirits as Raw;
  const merged = Object.fromEntries(Object.entries(patch).map(([key, value]) => {
    const base = raw[key];
    return [key, base && typeof base === 'object' && !Array.isArray(base) && value && typeof value === 'object' && !Array.isArray(value) ? { ...(base as Raw), ...(value as Raw) } : value];
  }));
  const board = quiet ? { bounty: switchedOff('bounty'), wanderers: switchedOff('wanderers') } : {};
  return contentWith({ ...board, spirits: { ...raw, ...merged } });
}

/**
 * The Gadabout Purse and the wanderers switched off (bounty.json / wanderers.json `enabled`), and the fortune spirits
 * that came after them: runs play exactly as before any of them existed.
 */
export const ROAMERS_OFF: Partial<typeof RAW_CONTENT> = { bounty: switchedOff('bounty'), wanderers: switchedOff('wanderers'), ...SPIRITS_OFF };

/** Content without the purse and the wanderers: runs must play exactly as before they existed. */
export const noRoamers = (): Content => contentWith(ROAMERS_OFF);

/** Content with bounty.json / wanderers.json fields patched (one level deep per wanderer), the rest as shipped. */
export function roamersWith(patch: { bounty?: Raw; wanderers?: Raw }): Content {
  const wanderers = { ...(RAW_CONTENT.wanderers as Raw) };
  for (const [key, value] of Object.entries(patch.wanderers ?? {})) {
    const base = wanderers[key];
    wanderers[key] = base && typeof base === 'object' && !Array.isArray(base) && value && typeof value === 'object' && !Array.isArray(value) ? { ...(base as Raw), ...(value as Raw) } : value;
  }
  return contentWith({ bounty: { ...(RAW_CONTENT.bounty as Raw), ...(patch.bounty ?? {}) }, wanderers });
}

type EliteLevels = Record<string, Record<string, unknown>>;

/** Content with every elite level's appearance rules patched (e.g. `{ chancePct: 0 }`); the rest of elites.json as is. */
export function elitesWith(patch: Record<string, unknown>, levels?: string[], extra: Partial<typeof RAW_CONTENT> = {}): Content {
  const raw = RAW_CONTENT.elites as { levels: EliteLevels };
  const patched = Object.fromEntries(Object.entries(raw.levels).map(([id, level]) => [id, levels === undefined || levels.includes(id) ? { ...level, ...patch } : level]));
  return contentWith({ ...extra, elites: { ...raw, levels: patched } });
}

/** Content where no elite can ever appear (and no purse or wanderer, which came later): runs must play exactly as before elites existed. */
export const noElites = (): Content => elitesWith({ chancePct: 0, perLapPct: 0, maxChancePct: 0 }, undefined, ROAMERS_OFF);

/** Puts a wanderer on `tile` (waiting, fresh) straight into `state`, for tests that need one where they want it. */
export function putWanderer(state: RunState, id: WandererId, tile: number, patch: Partial<WandererState> = {}): WandererState {
  const w: WandererState = { id, tile, age: 0, intent: { kind: 'wait', dir: 1, steps: 0, path: [] }, visits: 0, sack: 0, rest: 0, sprig: false, ...patch };
  state.wanderers.push(w);
  return w;
}

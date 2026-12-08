import type { Content } from '../data/content';
import { hasSecondToLearn, learnedPaths } from './pathLearn';
import { classPath, pathsOn, syncPathSkills } from './paths';
import type { Action, GameEvent, RunState } from './types';

/**
 * The active path of a class with two learned paths: what the view reads (classPaths) and the free setActivePath
 * action. Only the active path acts in a fight (skills, traits, ultimate, dice synergies, team effects); the switch
 * is open whenever the player has control outside the path choice, and fights resolve inside one action, so it never
 * lands mid-battle.
 */

export type SetActivePathAction = Extract<Action, { type: 'setActivePath' }>;

/** What the view shows of one class's paths. */
export interface ClassPaths {
  /** Learned path ids, first learned first. */
  learned: string[];
  /** The path that acts in fights; null before the first choice (or with paths off). */
  active: string | null;
  /** The class level a second path is offered at (paths.json `tiers.secondPath`). */
  secondPathLevel: number;
  /** The class walks one path and still has another to learn (offered at secondPathLevel, or already on offer). */
  canLearnSecond: boolean;
}

export function classPaths(content: Content, state: RunState, classId: string): ClassPaths {
  const secondPathLevel = content.paths.tiers.secondPath;
  if (!pathsOn(content)) return { learned: [], active: null, secondPathLevel, canLearnSecond: false };
  return {
    learned: [...learnedPaths(state, classId)],
    active: classPath(state, classId) ?? null,
    secondPathLevel,
    canLearnSecond: hasSecondToLearn(content, state, classId),
  };
}

/** Every switch open right now: each learned path that is not its class's active one, classes in data order. */
export function pathSwitchActions(content: Content, state: RunState): SetActivePathAction[] {
  if (!pathsOn(content) || state.phase === 'ended' || state.phase === 'path') return [];
  const out: SetActivePathAction[] = [];
  for (const classId of Object.keys(content.paths.byClass)) {
    const active = classPath(state, classId);
    if (active === undefined) continue;
    for (const pathId of learnedPaths(state, classId)) if (pathId !== active) out.push({ type: 'setActivePath', classId, pathId });
  }
  return out;
}

export const canSwitchPath = (content: Content, state: RunState, action: SetActivePathAction): boolean =>
  pathSwitchActions(content, state).some((a) => a.classId === action.classId && a.pathId === action.pathId);

/** Makes `pathId` the class's active path. Free; ultimate gauges stay as they are. */
export function setActivePath(content: Content, state: RunState, classId: string, pathId: string, events: GameEvent[]): void {
  const from = classPath(state, classId);
  if (from === undefined || from === pathId) return;
  state.pathByClass = { ...state.pathByClass, [classId]: pathId };
  syncPathSkills(content, state);
  events.push({ type: 'PathSwitched', classId, from, to: pathId });
}

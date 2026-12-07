import type { Content } from '../data/content';
import { legalActions } from '../sim/apply';
import type { Action, RunState } from '../sim/types';
import { INV } from './ui/inventory/tuning';

/** The paths a class has learned and which one is in force. The hero page reads paths only through this shape. */
export interface ClassPaths {
  learned: string[];
  active: string | null;
  secondPathLevel: number;
  canLearnSecond: boolean;
}

/**
 * Adapter over the sim: one path per class for now (`state.pathByClass`). Swap the body for the sim's own
 * `classPaths` once the second path lands; nothing else in the view needs to change.
 */
export function classPaths(content: Content, state: RunState, classId: string): ClassPaths {
  const own = content.paths.enabled ? state.pathByClass?.[classId] : undefined;
  const level = (content.paths as { secondPathLevel?: number }).secondPathLevel;
  return { learned: own ? [own] : [], active: own ?? null, secondPathLevel: level ?? INV.skills.secondPathLevel, canLearnSecond: false };
}

/**
 * The `setActivePath` action for `pathId`, only if the sim lists it as legal right now (so it never shows while the
 * action does not exist). The action type is newer than the Action union here, hence the loose compare.
 */
export function setActivePathAction(content: Content, state: RunState, classId: string, pathId: string): Action | null {
  const wanted = JSON.stringify({ type: 'setActivePath', classId, pathId });
  return legalActions(content, state).find((action) => JSON.stringify(action) === wanted) ?? null;
}

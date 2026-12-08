import type { Content } from '../data/content';
import { legalActions } from '../sim/apply';
import { classPaths as simClassPaths, type ClassPaths } from '../sim/pathSwitch';
import { skillLevel } from '../sim/skillLevels';
import type { Action, RunState } from '../sim/types';

export type { ClassPaths };

/**
 * The paths a class has learned and which one is in force, as the hero page shows them. `canLearnSecond` is narrowed
 * to "due now": the sim says a path is left to learn, the view only promises it once the class reached its level.
 */
export function classPaths(content: Content, state: RunState, classId: string): ClassPaths {
  const info = simClassPaths(content, state, classId);
  return { ...info, canLearnSecond: info.canLearnSecond && skillLevel(state, classId) >= info.secondPathLevel };
}

/** The `setActivePath` action for `pathId`, only if the sim lists it as legal right now. */
export function setActivePathAction(content: Content, state: RunState, classId: string, pathId: string): Action | null {
  return legalActions(content, state).find((a) => a.type === 'setActivePath' && a.classId === classId && a.pathId === pathId) ?? null;
}

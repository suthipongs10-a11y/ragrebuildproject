import type { Content } from '../data/content';
import { skillLevel } from './skillLevels';
import type { RunState } from './types';

/**
 * Which paths a class has learned. A class learns its first path at the skill tier and may learn one more at
 * paths.json `tiers.secondPath`; only the active one (state.pathByClass) acts. Kept apart from paths.ts so the fight
 * side can read it without the choice flow.
 */

/** Every path class `unitId` has learned, first learned first. A state with an active path but no list (a test arena) learned just that one. */
export function learnedPaths(state: RunState, unitId: string): string[] {
  const learned = state.learnedPaths?.[unitId];
  if (learned && learned.length > 0) return learned;
  const active = state.pathByClass?.[unitId];
  return active === undefined ? [] : [active];
}

/** The class's paths (data order) it has not learned yet. */
export function unlearnedPaths(content: Content, state: RunState, unitId: string): string[] {
  const learned = learnedPaths(state, unitId);
  return (content.paths.byClass[unitId] ?? []).filter((pathId) => !learned.includes(pathId));
}

/** True while the class walks one path and has another it may still learn. */
export function hasSecondToLearn(content: Content, state: RunState, unitId: string): boolean {
  return learnedPaths(state, unitId).length === 1 && unlearnedPaths(content, state, unitId).length > 0;
}

/** The class walks one path, has reached the second path level, and has a path left to learn. */
export function secondPathDue(content: Content, state: RunState, unitId: string): boolean {
  return hasSecondToLearn(content, state, unitId) && skillLevel(state, unitId) >= content.paths.tiers.secondPath;
}

/** The path a state.pathPrimed key belongs to (the key is the path id, or `<pathId>.<extra>`). */
export const primedPathOf = (key: string): string => key.split('.')[0] ?? key;

import type { Content } from '../data/content';
import type { Rng } from './rng';
import type { GameEvent, RunState, SkillLevelSource } from './types';
import { pathsOnLevelUp } from './paths';

/** Every class with a skill starts the run at level 1. */
export function startingSkillLevels(content: Content): Record<string, number> {
  return Object.fromEntries(Object.values(content.units).flatMap((unit) => (unit.skills.length > 0 ? [[unit.id, 1]] : [])));
}

export function skillLevel(state: RunState, unitId: string): number {
  return state.skillLevels[unitId] ?? 1;
}

/** A class can level while it has a skill and has not reached the top. */
export function canRaiseSkill(content: Content, state: RunState, unitId: string): boolean {
  return (content.units[unitId]?.skills.length ?? 0) > 0 && skillLevel(state, unitId) < content.rules.skills.maxLevel;
}

/** Classes on the team (fallen ones too) whose skill can still level, in data order so a pick is stable. */
export function raisableClasses(content: Content, state: RunState): string[] {
  return Object.keys(content.units).filter((unitId) => state.team.some((u) => u.unitId === unitId) && canRaiseSkill(content, state, unitId));
}

/** One of `pool` by the run's rng; a single candidate costs no draw. */
export function pickClass(rng: Rng, pool: string[]): string | null {
  if (pool.length <= 1) return pool[0] ?? null;
  return pool[rng.int(0, pool.length - 1)] ?? null;
}

/** +1 level to a class skill, if it can still grow. */
export function raiseSkill(content: Content, state: RunState, unitId: string, source: SkillLevelSource, events: GameEvent[]): void {
  if (!canRaiseSkill(content, state, unitId)) return;
  const level = skillLevel(state, unitId) + 1;
  state.skillLevels[unitId] = level;
  events.push({ type: 'SkillLevelUp', unitId, level, source });
  pathsOnLevelUp(content, state, unitId, level, events);
}

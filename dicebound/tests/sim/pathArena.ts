import { pathsFightStart } from '../../src/sim/pathField';
import { syncPathSkills } from '../../src/sim/paths';
import type { GameEvent, RunState, UnitState } from '../../src/sim/types';
import { arena } from './arena';
import { content } from './helpers';

/** A Normal arena fight where class `unitId` walks `pathId` at `level`; the fight's path field is open (`gate`: a gate fight). */
export function pathArena(unitIds: string[], monsterIds: string[], walks: Record<string, [string, number]>, gate = false): { state: RunState; events: GameEvent[] } {
  const state = arena('normal', unitIds, monsterIds);
  for (const [unitId, [pathId, level]] of Object.entries(walks)) {
    state.skillLevels[unitId] = level;
    state.pathByClass[unitId] = pathId;
  }
  syncPathSkills(content, state);
  const events: GameEvent[] = [];
  pathsFightStart(content, state, gate, events);
  return { state, events };
}

export function heroOf(state: RunState, unitId: string): UnitState {
  const unit = state.team.find((u) => u.unitId === unitId);
  if (!unit) throw new Error(`no ${unitId}`);
  return unit;
}

import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRound } from '../../src/sim/battle';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import { maxHp } from '../../src/sim/team';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { makeEnemy } from '../../src/sim/waves';
import { content } from './helpers';

/** A run at a difficulty (with chosen modifiers), team and field replaced: for testing fights in isolation. */
export function arena(difficulty: DifficultyId, unitIds: string[], monsterIds: string[], modifiers: string[] = []): RunState {
  const state = createRun(content, 1, { difficulty, modifiers, startCharmOffer: false }).state;
  state.team = unitIds.map((unitId, i): UnitState => ({ uid: i + 1, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null } }));
  for (const unit of state.team) unit.hp = maxHp(content, state, unit);
  state.nextUid = 100;
  state.enemies = monsterIds.map((id) => makeEnemy(content, state, id));
  return state;
}

export function enemyOf(state: RunState, index = 0): EnemyState {
  const enemy = state.enemies[index];
  if (!enemy) throw new Error(`no enemy ${index}`);
  return enemy;
}

export function round(state: RunState, number = 1): GameEvent[] {
  const events: GameEvent[] = [];
  const rng = createRng(state.rng);
  playRound(content, state, number, events, rng);
  state.rng = rng.getState();
  return events;
}

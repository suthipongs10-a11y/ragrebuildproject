import type { Content } from '../data/content';
import type { LapDef } from '../data/gameSchema';
import { resetTeamCharge } from './charge';
import { runLaps } from './difficulty';
import { announceShields, maybeElite, prepareEnemy } from './elites';
import { freshField, initMechanics } from './mechanics';
import { mod, scaled } from './mods';
import type { Rng } from './rng';
import type { EnemyState, GameEvent, RunState } from './types';

export function lapDef(content: Content, state: RunState): LapDef {
  const lap = runLaps(content, state)[state.lap - 1];
  if (!lap) throw new Error(`no data for lap ${state.lap}`);
  return lap;
}

/** Creates one enemy at this lap's strength (not yet on the field). */
export function makeEnemy(content: Content, state: RunState, monsterId: string): EnemyState {
  const def = content.monsters[monsterId];
  if (!def) throw new Error(`unknown monster "${monsterId}"`);
  const scale = lapDef(content, state).enemyScale;
  const hp = Math.max(1, Math.round(scaled(def.hp * scale, mod(content, state, 'enemyHpPct'))));
  const enemy: EnemyState = { uid: state.nextUid++, monsterId, hp, maxHp: hp, atk: Math.max(1, Math.round(def.atk * scale)), armor: def.armor, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0 };
  prepareEnemy(content, state, enemy);
  initMechanics(content, enemy);
  return enemy;
}

function spawn(content: Content, state: RunState, monsterIds: string[]): EnemyState[] {
  return monsterIds.map((monsterId) => makeEnemy(content, state, monsterId));
}

export function drawWave(content: Content, state: RunState, rng: Rng): string[] {
  const pool = content.wavePools[lapDef(content, state).wavePool];
  if (!pool) throw new Error(`unknown wave pool for lap ${state.lap}`);
  const wave = pool.waves[rng.int(0, pool.waves.length - 1)];
  if (!wave) throw new Error('empty wave pool');
  return [...wave];
}

/** Brings the announced wave onto the field and announces the one after it. */
export function spawnNextWave(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  freshField(state);
  state.enemies = spawn(content, state, state.nextWave);
  state.nextWave = drawWave(content, state, rng);
  events.push({ type: 'WaveSpawned', enemies: state.enemies.map((e) => ({ uid: e.uid, monsterId: e.monsterId, hp: e.hp })), nextWave: [...state.nextWave] });
  announceShields(state.enemies, events);
  maybeElite(content, state, rng, events);
  // A new fight: every team gauge starts over.
  resetTeamCharge(content, state, events);
}

export function spawnGate(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const gate = lapDef(content, state).gate;
  freshField(state);
  state.enemies = spawn(content, state, gate.monsters);
  events.push({ type: 'GateFightStarted', kind: gate.kind, enemies: state.enemies.map((e) => ({ uid: e.uid, monsterId: e.monsterId, hp: e.hp })) });
  announceShields(state.enemies, events);
  if (gate.kind === 'elite') maybeElite(content, state, rng, events, true);
  resetTeamCharge(content, state, events);
}

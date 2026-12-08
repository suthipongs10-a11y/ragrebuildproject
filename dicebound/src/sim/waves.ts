import type { Content } from '../data/content';
import type { LapDef } from '../data/gameSchema';
import { resetTeamCharge } from './charge';
import { runLaps } from './difficulty';
import { makeElite } from './eliteAffixes';
import { rollElites } from './eliteRoll';
import { announceShields, prepareEnemy } from './elites';
import { freshField, initMechanics } from './mechanics';
import { mod, scaled } from './mods';
import type { Rng } from './rng';
import type { EnemyState, GameEvent, RunState } from './types';

export function lapDef(content: Content, state: RunState): LapDef {
  const lap = runLaps(content, state)[state.lap - 1];
  if (!lap) throw new Error(`no data for lap ${state.lap}`);
  return lap;
}

/** The extra ATK / HP percentages of the current final-gate retry (0 outside one). */
export function retryPct(content: Content, state: RunState): { atkPct: number; hpPct: number } {
  const retry = state.gateRetry ?? 0;
  const { atkPctPerRetry, hpPctPerRetry } = content.rules.finalGateRetry;
  return { atkPct: retry * atkPctPerRetry, hpPct: retry * hpPctPerRetry };
}

/** Creates one enemy at this lap's strength (not yet on the field). */
export function makeEnemy(content: Content, state: RunState, monsterId: string): EnemyState {
  const def = content.monsters[monsterId];
  if (!def) throw new Error(`unknown monster "${monsterId}"`);
  const scale = lapDef(content, state).enemyScale;
  const retry = retryPct(content, state);
  const hp = Math.max(1, Math.round(scaled(def.hp * scale, mod(content, state, 'enemyHpPct') + retry.hpPct)));
  const enemy: EnemyState = { uid: state.nextUid++, monsterId, hp, maxHp: hp, atk: Math.max(1, Math.round(scaled(def.atk * scale, retry.atkPct))), armor: def.armor, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0 };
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

/** Draws the wave the NEXT WAVE panel announces, and the elites it carries (none: the field is left out). */
export function drawNextWave(content: Content, state: RunState, rng: Rng): void {
  state.nextWave = drawWave(content, state, rng);
  const elites = rollElites(content, state, state.nextWave, rng);
  if (elites.length > 0) state.nextElites = elites;
  else delete state.nextElites;
}

/** Brings the announced wave (and its elites) onto the field and announces the one after it. */
export function spawnNextWave(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  freshField(state);
  const elites = state.nextElites ?? [];
  state.enemies = spawn(content, state, state.nextWave);
  drawNextWave(content, state, rng);
  const preview = state.nextElites ? { nextElites: state.nextElites.map((plan) => ({ ...plan, affixes: [...plan.affixes] })) } : {};
  events.push({ type: 'WaveSpawned', enemies: state.enemies.map((e) => ({ uid: e.uid, monsterId: e.monsterId, hp: e.hp })), nextWave: [...state.nextWave], ...preview });
  announceShields(state.enemies, events);
  for (const plan of elites) {
    const enemy = state.enemies[plan.index];
    if (enemy) makeElite(content, state, enemy, plan, events);
  }
  // A new fight: every team gauge starts over.
  resetTeamCharge(content, state, events);
}

export function spawnGate(content: Content, state: RunState, events: GameEvent[]): void {
  const gate = lapDef(content, state).gate;
  freshField(state);
  state.enemies = spawn(content, state, gate.monsters);
  // The boss oath (Bone Chip tree) makes boss gates hit and last harder.
  const bossPct = gate.kind === 'boss' ? mod(content, state, 'bossPowerPct') : 0;
  if (bossPct !== 0) {
    for (const enemy of state.enemies) {
      enemy.hp = enemy.maxHp = Math.max(1, Math.round(scaled(enemy.maxHp, bossPct)));
      enemy.atk = Math.max(1, Math.round(scaled(enemy.atk, bossPct)));
    }
  }
  events.push({ type: 'GateFightStarted', kind: gate.kind, enemies: state.enemies.map((e) => ({ uid: e.uid, monsterId: e.monsterId, hp: e.hp })) });
  // Gate leaders, bosses and pillars never come as elites.
  announceShields(state.enemies, events);
  resetTeamCharge(content, state, events);
}

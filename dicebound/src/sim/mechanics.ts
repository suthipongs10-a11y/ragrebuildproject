import type { Content } from '../data/content';
import type { MechanicsDef } from '../data/gameSchema';
import { gainDust, stealDust } from './forge';
import { burnUnit } from './monsterEffects';
import { castEnemyEffects } from './skills';
import { formation } from './team';
import type { EnemyState, GameEvent, RunState } from './types';

const PERCENT = 100;

/**
 * Monster mechanics (monsters.json `mechanics`, onDeath dust / pool) and the battle statuses they leave:
 * plates, guards, shelters, periodic moves, boss phase 2, fleeing thieves, chill and burning pools.
 * Monsters without mechanics never touch any of it, so other maps play exactly as before.
 */

export const mechanicsOf = (content: Content, enemy: EnemyState): MechanicsDef | undefined => content.monsters[enemy.monsterId]?.mechanics;

/** A freshly made enemy gets its starting plates. */
export function initMechanics(content: Content, enemy: EnemyState): void {
  const plates = mechanicsOf(content, enemy)?.plates;
  if (plates) enemy.plates = plates.count;
}

/** A new fight: chills and burning pools from the last one are gone. */
export function freshField(state: RunState): void {
  delete state.pool;
  for (const unit of state.team) delete unit.chill;
}

/**
 * The damage a team hit really does to `target` after its guard and shelter, or 0 when a plate swallows it.
 * `skill`: the hit came from a class skill (it breaks a guard that breaks on skills, and lands in full).
 */
export function mitigatedHit(content: Content, state: RunState, target: EnemyState, damage: number, skill: boolean, events: GameEvent[]): number {
  const m = mechanicsOf(content, target);
  if (!m || damage <= 0) return damage;
  if (skill && m.guard?.breakOnSkill && !target.guardBroken) target.guardBroken = true;
  let pct = 0;
  if (m.guard && !target.guardBroken && target.age < m.guard.untilRound) pct += m.guard.pct;
  const shelter = m.shelter;
  if (shelter && state.enemies.some((e) => e.hp > 0 && e.uid !== target.uid && e.monsterId === shelter.monster)) pct += shelter.pct;
  const dealt = pct > 0 ? Math.round((damage * (PERCENT - Math.min(PERCENT, pct))) / PERCENT) : damage;
  if ((target.plates ?? 0) > 0 && dealt > 0) {
    target.plates = (target.plates ?? 0) - 1;
    events.push({ type: 'PlatesChanged', uid: target.uid, plates: target.plates, reason: 'block' });
    return 0;
  }
  return dealt;
}

/** Below its threshold a boss enters phase 2 once: plates break, phase-2 moves take over. */
export function checkPhaseTwo(content: Content, enemy: EnemyState, events: GameEvent[]): void {
  const below = mechanicsOf(content, enemy)?.phase2BelowPct;
  if (below === undefined || enemy.phase2 || enemy.hp <= 0 || enemy.hp > (enemy.maxHp * below) / PERCENT) return;
  enemy.phase2 = true;
  events.push({ type: 'BossPhaseChanged', uid: enemy.uid, monsterId: enemy.monsterId, phase: 2 });
  if ((enemy.plates ?? 0) > 0) {
    enemy.plates = 0;
    events.push({ type: 'PlatesChanged', uid: enemy.uid, plates: 0, reason: 'break' });
  }
}

/** What a dying monster leaves for the team (dust) or against it (a burning pool, which refreshes rather than stacks). */
export function deathMechanics(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  const onDeath = content.monsters[enemy.monsterId]?.onDeath;
  if (onDeath?.dust) gainDust(state, onDeath.dust.kind, onDeath.dust.amount, 'kill', events);
  if (onDeath?.pool) {
    state.pool = { maxHpPct: onDeath.pool.maxHpPct, rounds: onDeath.pool.rounds };
    events.push({ type: 'PoolLaid', uid: enemy.uid, maxHpPct: onDeath.pool.maxHpPct, rounds: onDeath.pool.rounds });
  }
}

/**
 * A monster's turn, after its age went up: plates grow back on their beat, then its periodic moves on theirs.
 * `busy`: the turn already belongs to something else (a boss special), so only free moves happen.
 * Returns true when the turn is used up (busy, a move that is not free, or an idle monster).
 */
export function mechanicsTurn(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[], busy = false): boolean {
  const m = mechanicsOf(content, enemy);
  if (!m) return false;
  const plates = m.plates;
  if (plates && !enemy.phase2 && enemy.age % plates.regenEvery === 0 && (enemy.plates ?? 0) < plates.count) {
    enemy.plates = (enemy.plates ?? 0) + 1;
    events.push({ type: 'PlatesChanged', uid: enemy.uid, plates: enemy.plates, reason: 'regen' });
  }
  let used = m.idle === true || busy;
  for (const move of m.periodic ?? []) {
    if (used && !move.free) continue;
    const phase = enemy.phase2 ? 2 : 1;
    if ((move.phase !== undefined && move.phase !== phase) || enemy.age % move.every !== 0) continue;
    if (castEnemyEffects(content, state, enemy, move.id, move.effects, events) && !move.free) used = true;
    if (enemy.hp <= 0) return true;
  }
  return used;
}

/** A burning pool scorches every standing unit as a round begins, then has one round less to burn. */
export function poolTick(content: Content, state: RunState, events: GameEvent[]): void {
  const pool = state.pool;
  if (!pool) return;
  for (const unit of formation(content, state)) burnUnit(content, state, unit, pool.maxHpPct, 'pool', events);
  pool.rounds--;
  if (pool.rounds <= 0) delete state.pool;
}

/** End of a round: chills wear down by one round, and thieves whose time is up leave with the dust. */
export function endOfRound(content: Content, state: RunState, events: GameEvent[]): void {
  for (const unit of state.team) {
    if (!unit.chill) continue;
    unit.chill.rounds--;
    if (unit.chill.rounds <= 0) delete unit.chill;
  }
  for (const enemy of state.enemies) {
    const flee = mechanicsOf(content, enemy)?.flee;
    if (!flee || enemy.hp <= 0 || enemy.age < flee.afterRound) continue;
    enemy.hp = 0;
    enemy.fled = true;
    events.push({ type: 'MonsterFled', uid: enemy.uid });
    stealDust(state, enemy.uid, flee.stealDust, events);
  }
}

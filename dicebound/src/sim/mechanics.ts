import type { Content } from '../data/content';
import type { MechanicsDef } from '../data/gameSchema';
import type { PeriodicDef } from '../data/mechanicSchema';
import { affixMoves } from './eliteAffixes';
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

/** A freshly made enemy gets its starting plates (and an empty toll). */
export function initMechanics(content: Content, enemy: EnemyState): void {
  const m = mechanicsOf(content, enemy);
  if (m?.plates) enemy.plates = m.plates.count;
  if (m?.toll) enemy.toll = 0;
}

/** A new fight: chills, marks, burning pools and a reordered line from the last one are gone. */
export function freshField(state: RunState): void {
  delete state.pool;
  delete state.lineOrder;
  for (const unit of state.team) {
    delete unit.chill;
    delete unit.mark;
  }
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
  // A shell softens the round's first plain hit; skills go straight through it and leave it be.
  if (m.shell && !skill && !target.shellSpent) {
    target.shellSpent = true;
    pct += m.shell.pct;
  }
  // An exposed monster (a resurfaced diver) takes more.
  if (target.exposed) pct -= target.exposed.pct;
  const dealt = pct !== 0 ? Math.round((damage * (PERCENT - Math.min(PERCENT, pct))) / PERCENT) : damage;
  if ((target.plates ?? 0) > 0 && dealt > 0) {
    target.plates = (target.plates ?? 0) - 1;
    events.push({ type: 'PlatesChanged', uid: target.uid, plates: target.plates, reason: 'block' });
    return 0;
  }
  return dealt;
}

/** Below its threshold a boss enters phase 2 once: plates break, phase-2 moves take over. */
export function checkPhaseTwo(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  const m = mechanicsOf(content, enemy);
  const below = m?.phase2BelowPct;
  if (below === undefined || enemy.phase2 || enemy.hp <= 0 || enemy.hp > (enemy.maxHp * below) / PERCENT) return;
  enemy.phase2 = true;
  events.push({ type: 'BossPhaseChanged', uid: enemy.uid, monsterId: enemy.monsterId, phase: 2 });
  if (m?.onPhase2) castEnemyEffects(content, state, enemy, m.onPhase2.id, m.onPhase2.effects, events);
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
  const extra = affixMoves(content, enemy);
  if (!m && extra.length === 0) return false;
  const plates = m?.plates;
  if (plates && !enemy.phase2 && enemy.age % plates.regenEvery === 0 && (enemy.plates ?? 0) < plates.count) {
    enemy.plates = (enemy.plates ?? 0) + 1;
    events.push({ type: 'PlatesChanged', uid: enemy.uid, plates: enemy.plates, reason: 'regen' });
  }
  let used = m?.idle === true || busy;
  // An elite's affix moves (a ward, a rally) keep the same beat after the monster's own; each is announced as it lands.
  const moves: Array<{ move: PeriodicDef; affix?: string }> = [...(m?.periodic ?? []).map((move) => ({ move })), ...extra.map(({ affix, move }) => ({ move, affix: affix.id }))];
  for (const { move, affix } of moves) {
    if (used && !move.free) continue;
    const phase = enemy.phase2 ? 2 : 1;
    if ((move.phase !== undefined && move.phase !== phase) || enemy.age % move.every !== 0) continue;
    const at = events.length;
    const cast = castEnemyEffects(content, state, enemy, move.id, move.effects, events);
    if (cast && affix !== undefined) events.splice(at, 0, { type: 'EliteAffixTriggered', uid: enemy.uid, affix });
    if (cast && !move.free) used = true;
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
    delete unit.ccThisRound;
    if (unit.mark && --unit.mark.rounds <= 0) delete unit.mark;
    if (!unit.chill) continue;
    unit.chill.rounds--;
    if (unit.chill.rounds <= 0) delete unit.chill;
  }
  for (const enemy of state.enemies) {
    delete enemy.shellSpent;
    if (enemy.surge && --enemy.surge.rounds <= 0) delete enemy.surge;
    if (enemy.exposed && --enemy.exposed.rounds <= 0) delete enemy.exposed;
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

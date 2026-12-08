import type { Content } from '../data/content';
import type { MechanicsDef } from '../data/gameSchema';
import { mechanicsOf } from './mechanics';
import { fightAtFlood } from './tide';
import { formation, maxHp } from './team';
import type { EnemyState, GameEvent, RunState } from './types';

const PERCENT = 100;
/** A status set during a monster's turn: the round it lands in is counted on top of the rounds it lasts. */
const LANDING_ROUND = 1;

/**
 * Turn-taking monster mechanics of The Ebbing Reach (monsters.json `mechanics`): stuns, the toll and the dive.
 * Monsters without them never reach any of this.
 */

/** The toll stacks that ring the Great Toll in the fight being fought (fewer when it is fought at flood). */
export function tollMax(content: Content, state: RunState, toll: NonNullable<MechanicsDef['toll']>): number {
  return fightAtFlood(content, state) ? toll.floodAt : toll.at;
}

/** One more toll stack; at the fight's threshold the Great Toll hits every unit for a share of its max HP (shields absorb it). */
function tollStack(content: Content, state: RunState, enemy: EnemyState, toll: NonNullable<MechanicsDef['toll']>, events: GameEvent[]): void {
  const max = tollMax(content, state, toll);
  enemy.toll = (enemy.toll ?? 0) + 1;
  events.push({ type: 'TollChanged', uid: enemy.uid, toll: enemy.toll, max });
  if (enemy.toll < max) return;
  events.push({ type: 'GreatToll', uid: enemy.uid });
  for (const unit of formation(content, state)) {
    const raw = Math.max(1, Math.round((maxHp(content, state, unit) * toll.maxHpPct) / PERCENT));
    const absorbed = Math.min(unit.shield, raw);
    unit.shield -= absorbed;
    unit.hp = Math.max(0, unit.hp - (raw - absorbed));
    events.push({ type: 'UnitAttacked', side: 'enemy', source: enemy.uid, target: unit.uid, damage: raw - absorbed, absorbed, area: true });
    if (unit.hp === 0) events.push({ type: 'UnitDied', side: 'team', uid: unit.uid });
  }
  enemy.toll = 0;
  events.push({ type: 'TollChanged', uid: enemy.uid, toll: 0, max });
}

/** Dives out of reach and heals; it will resurface on its next turn. */
function dive(enemy: EnemyState, healPct: number, events: GameEvent[]): void {
  const healed = Math.min(enemy.maxHp - enemy.hp, Math.round((enemy.maxHp * healPct) / PERCENT));
  enemy.hp += healed;
  enemy.submerged = true;
  events.push({ type: 'MonsterDived', uid: enemy.uid, healed });
}

/**
 * The start of a monster's turn (after its age went up). 'lost': stunned, or resurfacing (stunned too), so the turn is
 * gone; 'dived': it just dived (only free moves may follow); 'free': nothing took the turn.
 */
export function reachTurn(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): 'lost' | 'dived' | 'free' {
  const m = mechanicsOf(content, enemy);
  if (!m) return 'free';
  if (enemy.submerged && m.dive) {
    delete enemy.submerged;
    enemy.exposed = { pct: m.dive.exposedPct, rounds: m.dive.exposedRounds + LANDING_ROUND };
    events.push({ type: 'MonsterSurfaced', uid: enemy.uid, pct: m.dive.exposedPct, rounds: m.dive.exposedRounds });
    enemy.stunned = true;
  }
  if (enemy.stunned) {
    // A stunned turn also holds the toll back by one.
    delete enemy.stunned;
    events.push({ type: 'MonsterStunned', uid: enemy.uid });
    return 'lost';
  }
  if (m.toll) tollStack(content, state, enemy, m.toll, events);
  if (formation(content, state).length === 0) return 'lost';
  const phase = enemy.phase2 ? 2 : 1;
  if (m.dive && m.dive.phase === phase && enemy.age % m.dive.every === 0) {
    dive(enemy, m.dive.healPct, events);
    return 'dived';
  }
  return 'free';
}

import type { Content } from '../data/content';
import { chargeUnit } from './charge';
import { enemyActs } from './enemyTurn';
import { mod } from './mods';
import { tryTeamCast } from './skills';
import { hitEnemy, livingEnemies, teamAttack } from './strike';
import { formation, maxHp, tierStats, unitDef } from './team';
import type { GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;

export type RoundOutcome = 'ongoing' | 'enemiesDead' | 'teamDead';

/** The plain action of each role: heal the most hurt ally, hit everyone, hit the back, or hit the front. */
function normalAction(content: Content, state: RunState, unit: UnitState, events: GameEvent[]): void {
  const def = unitDef(content, unit);
  const stats = tierStats(content, unit);
  const atk = teamAttack(content, state, unit);
  const targets = livingEnemies(state);

  if (def.role === 'healer' && stats.heal !== undefined) {
    const hurt = formation(content, state)
      .map((ally) => ({ ally, missing: maxHp(content, state, ally) - ally.hp, ratio: ally.hp / maxHp(content, state, ally) }))
      .filter((entry) => entry.missing > 0)
      .sort((a, b) => a.ratio - b.ratio || a.ally.uid - b.ally.uid)[0];
    if (hurt) {
      const amount = Math.min(hurt.missing, Math.round(stats.heal * (1 + mod(content, state, 'healPct') / PERCENT)));
      hurt.ally.hp += amount;
      events.push({ type: 'UnitHealed', source: unit.uid, target: hurt.ally.uid, amount });
      return;
    }
  }
  if (def.role === 'aoe') {
    for (const target of targets) hitEnemy(content, state, unit, target, atk * (def.aoeShare ?? 1), true, events);
    return;
  }
  const target = def.role === 'backline' ? targets[targets.length - 1] : targets[0];
  if (target) hitEnemy(content, state, unit, target, atk, false, events);
}

/** A full gauge fires the skill in place of the plain action; a plain action fills the gauge. */
function unitActs(content: Content, state: RunState, unit: UnitState, events: GameEvent[]): void {
  if (livingEnemies(state).length === 0) return;
  if (tryTeamCast(content, state, unit, events)) return;
  normalAction(content, state, unit, events);
  chargeUnit(content, unit, content.rules.skills.chargeOnAct, events);
}

/** Poison bites at the end of the round, ignoring armor and shields, then weakens by one. */
function tickPoison(state: RunState, events: GameEvent[]): void {
  for (const unit of state.team) {
    if (unit.hp <= 0 || unit.poison <= 0) continue;
    const damage = Math.min(unit.hp, unit.poison);
    unit.hp -= damage;
    unit.poison--;
    events.push({ type: 'PoisonTick', uid: unit.uid, damage });
    if (unit.hp === 0) {
      unit.poison = 0;
      events.push({ type: 'UnitDied', side: 'team', uid: unit.uid });
    }
  }
}

/** One combat round: the whole team acts front to back, then every surviving enemy, then poison. */
export function playRound(content: Content, state: RunState, round: number, events: GameEvent[]): RoundOutcome {
  events.push({ type: 'RoundStarted', round });
  for (const unit of formation(content, state)) {
    if (unit.hp > 0) unitActs(content, state, unit, events);
  }
  if (livingEnemies(state).length === 0) return 'enemiesDead';
  for (const enemy of livingEnemies(state)) {
    // Thorns or an ally's explosion can drop an enemy that was alive when the round's list was made.
    if (enemy.hp > 0) enemyActs(content, state, enemy, events);
  }
  tickPoison(state, events);
  if (formation(content, state).length === 0) return 'teamDead';
  if (livingEnemies(state).length === 0) return 'enemiesDead';
  return 'ongoing';
}

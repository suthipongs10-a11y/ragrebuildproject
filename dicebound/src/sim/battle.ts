import type { Content } from '../data/content';
import { chargeUnit } from './charge';
import { enemyActs } from './enemyTurn';
import { helpersTurn, resolveHelperDeaths } from './helperField';
import { hostAction } from './familiarField';
import { endOfRound, poolTick } from './mechanics';
import { mod } from './mods';
import type { Rng } from './rng';
import { tryTeamCast } from './skills';
import { pathAction, pathRoundEnd } from './pathField';
import { titheAttack, tryUltimate, vigilWatch, wickShield } from './pathCast';
import { pathEnemyAction, pathPlainFollowUp, pathPlainTarget, pathRoundStart } from './pathClasses';
import { affixTotal, unitStats } from './stats';
import { hitEnemy, livingEnemies, targetableEnemies, teamAttack, woundEnemy } from './strike';
import { formation, maxHp, tierStats, unitDef } from './team';
import type { GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;

export type RoundOutcome = 'ongoing' | 'enemiesDead' | 'teamDead';

/** The plain action of each role: heal the most hurt ally, hit everyone, hit the back, or hit the front. */
function normalAction(content: Content, state: RunState, unit: UnitState, events: GameEvent[], rng: Rng): void {
  const def = unitDef(content, unit);
  const stats = tierStats(content, unit);
  const atk = teamAttack(content, state, unit);
  const targets = targetableEnemies(state);
  if (titheAttack(content, state, unit, events, rng)) return;

  if (def.role === 'healer' && stats.heal !== undefined) {
    const hurt = formation(content, state)
      .map((ally) => ({ ally, missing: maxHp(content, state, ally) - ally.hp, ratio: ally.hp / maxHp(content, state, ally) }))
      .filter((entry) => entry.missing > 0)
      .sort((a, b) => a.ratio - b.ratio || a.ally.uid - b.ally.uid)[0];
    if (hurt) {
      // Magic strengthens plain heals as it does skills.
      const boost = 1 + (mod(content, state, 'healPct') + unitStats(content, state, unit).magic) / PERCENT;
      const amount = Math.min(hurt.missing, Math.round(stats.heal * boost));
      hurt.ally.hp += amount;
      events.push({ type: 'UnitHealed', source: unit.uid, target: hurt.ally.uid, amount });
      return;
    }
  }
  if (def.role === 'aoe') {
    for (const target of targets) if (target.hp > 0) hitEnemy(content, state, unit, target, atk * (def.aoeShare ?? 1), true, events, rng);
    return;
  }
  // A path may pick the target (a flyer, a marked foe) and add to the hit (spill, cleave, poison).
  const target = pathPlainTarget(content, state, unit) ?? (def.role === 'backline' ? targets[targets.length - 1] : targets[0]);
  if (!target) return;
  hitEnemy(content, state, unit, target, atk, false, events, rng);
  pathPlainFollowUp(content, state, unit, target, events, rng);
}

/** A full gauge fires the skill in place of the plain action; a plain action fills the gauge (more with focus gear). */
function unitActs(content: Content, state: RunState, unit: UnitState, events: GameEvent[], rng: Rng): void {
  // Nothing in reach (the last foe dived): the unit holds.
  if (targetableEnemies(state).length === 0) return;
  // A familiar on the unit watches the whole action as one attack (familiarField.ts).
  // A path hero's full ultimate gauge comes before everything else.
  hostAction(content, state, unit, events, () => pathAction(state, unit, () => {
    if (tryUltimate(content, state, unit, events, rng)) return;
    if (tryTeamCast(content, state, unit, events, rng)) return;
    normalAction(content, state, unit, events, rng);
    wickShield(content, state, unit, events);
    chargeUnit(content, unit, content.rules.skills.chargeOnAct + affixTotal(content, unit, 'charge_on_act'), events);
  }));
}

/** Speed gives a chance of one more plain action (one rng draw, only for units with speed). */
function maybeExtraAction(content: Content, state: RunState, unit: UnitState, events: GameEvent[], rng: Rng): void {
  const speed = unitStats(content, state, unit).speed;
  if (speed <= 0 || unit.hp <= 0 || targetableEnemies(state).length === 0) return;
  if (rng.next() * PERCENT >= speed) return;
  events.push({ type: 'ExtraAction', uid: unit.uid });
  hostAction(content, state, unit, events, () => pathAction(state, unit, () => {
    normalAction(content, state, unit, events, rng);
    wickShield(content, state, unit, events);
  }));
}

/** Gear that shields its wearer as each battle opens. */
function battleShields(content: Content, state: RunState, events: GameEvent[]): void {
  const amounts: Array<{ uid: number; amount: number }> = [];
  for (const unit of formation(content, state)) {
    const amount = Math.round((maxHp(content, state, unit) * affixTotal(content, unit, 'battle_shield')) / PERCENT);
    if (amount <= 0) continue;
    unit.shield += amount;
    amounts.push({ uid: unit.uid, amount });
  }
  if (amounts.length > 0) events.push({ type: 'TeamShielded', amounts });
}

/** Poison bites at the end of the round, ignoring armor and shields, then weakens by one. */
function tickPoison(content: Content, state: RunState, events: GameEvent[]): void {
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
  for (const enemy of livingEnemies(state)) {
    if (enemy.poison <= 0) continue;
    const damage = Math.min(enemy.hp, enemy.poison);
    enemy.poison--;
    events.push({ type: 'PoisonTick', uid: enemy.uid, damage });
    // A kill by poison still pays the bounty and sets off whatever the monster leaves behind.
    woundEnemy(content, state, enemy, damage, events);
  }
}

/**
 * One combat round: the whole team acts front to back, then the helpers (in the order the run gained them),
 * then every surviving enemy, then poison. A fallen helper's on-death effect goes off after the action that felled it.
 */
export function playRound(content: Content, state: RunState, round: number, events: GameEvent[], rng: Rng): RoundOutcome {
  events.push({ type: 'RoundStarted', round });
  if (round === 1) battleShields(content, state, events);
  poolTick(content, state, events);
  vigilWatch(content, state, events, rng);
  pathRoundStart(content, state, events);
  for (const unit of formation(content, state)) {
    if (unit.hp <= 0) continue;
    unitActs(content, state, unit, events, rng);
    maybeExtraAction(content, state, unit, events, rng);
    resolveHelperDeaths(content, state, events, rng);
  }
  helpersTurn(content, state, round, events, rng);
  if (livingEnemies(state).length === 0) return 'enemiesDead';
  for (const enemy of livingEnemies(state)) {
    // Thorns or an ally's explosion can drop an enemy that was alive when the round's list was made.
    if (enemy.hp > 0) pathEnemyAction(content, state, events, rng, () => enemyActs(content, state, enemy, events, rng));
    resolveHelperDeaths(content, state, events, rng);
  }
  tickPoison(content, state, events);
  pathRoundEnd(content, state, events);
  endOfRound(content, state, events);
  if (formation(content, state).length === 0) return 'teamDead';
  if (livingEnemies(state).length === 0) return 'enemiesDead';
  return 'ongoing';
}

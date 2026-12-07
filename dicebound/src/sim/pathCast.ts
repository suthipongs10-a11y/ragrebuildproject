import type { Content } from '../data/content';
import { unitSkill } from './charge';
import { pathShield, PLAIN_CAST } from './pathEffects';
import { emptyGauge, gaugeFull, pathTrigger } from './pathGauge';
import { hasTier, heroPath, heroTrait, levelPowerOf } from './paths';
import type { Rng } from './rng';
import { castPower, castTargets, lowestBy, teamPlan, tryTeamCast, unitCastLevel } from './skills';
import { hitEnemy, livingEnemies, targetableEnemies, teamAttack } from './strike';
import { formation, maxHp } from './team';
import { applyTeamEffect } from './teamEffects';
import type { GameEvent, RunState, UnitState } from './types';

/**
 * What a path changes about a hero's turn in a fight: the ultimate in place of an action, the Sunbrand's Tithe attack,
 * the Lanternkeeper's Watchful Wick shield and its Vigil cast. Nothing here runs without a fight's path field.
 */

const PERCENT = 100;

/** A full gauge fires the ultimate in place of the hero's action, once a fight. Returns whether it fired. */
export function tryUltimate(content: Content, state: RunState, unit: UnitState, events: GameEvent[], rng: Rng): boolean {
  const field = state.pathField;
  const path = field ? heroPath(content, state, unit) : undefined;
  if (!field || !path || field.fired.includes(unit.uid) || !hasTier(content, state, unit, 'ultimate') || !gaugeFull(content, state, unit.uid)) return false;
  const foes = targetableEnemies(state);
  if (foes.length === 0) return false;
  const ult = path.ultimate;
  const plan = teamPlan(content, state, unit, ult.effects, foes);
  const level = unitCastLevel(content, state, unit);
  const power = castPower(content, state, unit, levelPowerOf(ult.powerByLevel, level));
  field.fired.push(unit.uid);
  events.push({ type: 'UltimateFired', uid: unit.uid, pathId: path.id, ultimateId: ult.id, level, targets: castTargets(plan) });
  emptyGauge(content, state, unit, path.id, events);
  ult.effects.forEach((effect, i) => applyTeamEffect(content, state, unit, effect, plan[i] ?? [], ult.effects, power, PLAIN_CAST, events, rng));
  return true;
}

/**
 * Tithe of Light: the hero's plain action is an attack on the front foe that heals the weakest ally (more when the
 * foe is branded; the extra damage is pathDamageAmp's). Returns false when the hero has no Tithe.
 */
export function titheAttack(content: Content, state: RunState, unit: UnitState, events: GameEvent[], rng: Rng): boolean {
  const tithe = state.pathField ? heroTrait(content, state, unit, 'tithe') : undefined;
  const path = heroPath(content, state, unit);
  const target = targetableEnemies(state)[0];
  if (!tithe || !path || !target) return false;
  const branded = target.brand !== undefined;
  hitEnemy(content, state, unit, target, teamAttack(content, state, unit), false, events, rng);
  const ally = lowestBy(formation(content, state), (u) => u.hp / maxHp(content, state, u))[0];
  if (!ally) return true;
  const cap = maxHp(content, state, ally);
  const amount = Math.min(cap - ally.hp, Math.round((cap * (branded ? tithe.brandedHealPct : tithe.healPct)) / PERCENT));
  events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: tithe.id, targets: [target.uid, ally.uid], amount: Math.max(0, amount) });
  if (amount > 0) {
    ally.hp += amount;
    events.push({ type: 'UnitHealed', source: unit.uid, target: ally.uid, amount });
  }
  return true;
}

/** Watchful Wick: after each plain action of the hero, the weakest ally gains a small shield (within the path cap). */
export function wickShield(content: Content, state: RunState, unit: UnitState, events: GameEvent[]): void {
  const wick = state.pathField && unit.hp > 0 ? heroTrait(content, state, unit, 'watchful_wick') : undefined;
  const path = heroPath(content, state, unit);
  const ally = lowestBy(formation(content, state), (u) => u.hp / maxHp(content, state, u))[0];
  if (!wick || !path || !ally) return;
  const amount = pathShield(content, state, ally, Math.round((maxHp(content, state, ally) * wick.shieldPct) / PERCENT));
  if (amount <= 0) return;
  ally.shield += amount;
  events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: wick.id, targets: [ally.uid], amount });
  events.push({ type: 'TeamShielded', amounts: [{ uid: ally.uid, amount }] });
}

/**
 * Vigil (comes with Watchful Wick): as a round opens with a monster winding up its big move, each such hero casts its
 * path skill at once, gauge filled and the hurt rule ignored; once per telegraph. The cast pays the 'vigil' trigger.
 */
export function vigilWatch(content: Content, state: RunState, events: GameEvent[], rng: Rng): void {
  const field = state.pathField;
  if (!field) return;
  for (const enemy of livingEnemies(state)) {
    if (!enemy.windingUp) continue;
    for (const unit of formation(content, state)) {
      const skill = unitSkill(content, unit);
      const key = `${unit.uid}:${enemy.uid}:${enemy.age}`;
      if (!skill || unit.pathSkill === undefined || field.vigils.includes(key) || !heroTrait(content, state, unit, 'watchful_wick')) continue;
      field.vigils.push(key);
      events.push({ type: 'VigilCast', uid: unit.uid, telegraph: enemy.uid });
      if (unit.charge < skill.charge) {
        unit.charge = skill.charge;
        events.push({ type: 'UnitCharge', side: 'team', uid: unit.uid, charge: unit.charge, max: skill.charge });
      }
      if (tryTeamCast(content, state, unit, events, rng, true)) pathTrigger(content, state, unit.uid, 'vigil', events);
    }
  }
}

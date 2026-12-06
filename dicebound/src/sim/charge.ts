import type { Content } from '../data/content';
import type { MonsterSkillDef, UnitSkillDef } from '../data/gameSchema';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/** The skill the unit casts: the one the player picked, else its class's first. */
export function unitSkill(content: Content, unit: UnitState): UnitSkillDef | undefined {
  const skills = content.units[unit.unitId]?.skills ?? [];
  return skills.find((skill) => skill.id === unit.skillId) ?? skills[0];
}

export function enemySkill(content: Content, enemy: EnemyState): MonsterSkillDef | undefined {
  return content.monsters[enemy.monsterId]?.skill;
}

/** Fills a unit's gauge (never past full). Units without a skill have no gauge. */
export function chargeUnit(content: Content, unit: UnitState, amount: number, events: GameEvent[]): void {
  const max = unitSkill(content, unit)?.charge;
  if (max === undefined || unit.hp <= 0 || amount <= 0 || unit.charge >= max) return;
  unit.charge = Math.min(max, unit.charge + amount);
  events.push({ type: 'UnitCharge', side: 'team', uid: unit.uid, charge: unit.charge, max });
}

export function chargeEnemy(content: Content, enemy: EnemyState, amount: number, events: GameEvent[]): void {
  const max = enemySkill(content, enemy)?.charge;
  if (max === undefined || enemy.hp <= 0 || amount <= 0 || enemy.charge >= max) return;
  enemy.charge = Math.min(max, enemy.charge + amount);
  events.push({ type: 'UnitCharge', side: 'enemy', uid: enemy.uid, charge: enemy.charge, max });
}

/** Empties a caster's gauge as its skill goes off. */
export function spendCharge(side: 'team' | 'enemy', caster: UnitState | EnemyState, max: number, events: GameEvent[]): void {
  caster.charge = 0;
  events.push({ type: 'UnitCharge', side, uid: caster.uid, charge: 0, max });
}

/** A new fight starts every team gauge from empty. */
export function resetTeamCharge(content: Content, state: RunState, events: GameEvent[]): void {
  for (const unit of state.team) {
    const max = unitSkill(content, unit)?.charge;
    if (unit.charge === 0) continue;
    unit.charge = 0;
    if (max !== undefined) events.push({ type: 'UnitCharge', side: 'team', uid: unit.uid, charge: 0, max });
  }
}

import type { Content } from '../data/content';
import type { MonsterSkillDef, UnitSkillDef } from '../data/gameSchema';
import { mod } from './mods';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;

/** The skill the unit casts: its class's path skill once it walks one (paths.json), else the one the player picked, else its class's first. */
export function unitSkill(content: Content, unit: UnitState): UnitSkillDef | undefined {
  const path = unit.pathSkill === undefined ? undefined : content.paths.skills[unit.pathSkill];
  if (path) return path;
  const skills = content.units[unit.unitId]?.skills ?? [];
  return skills.find((skill) => skill.id === unit.skillId) ?? skills[0];
}

/** The skill a monster casts: a granted or second-phase skill (difficulties.json) over its own, its gauge cut by chargeCut down to the floor. */
export function enemySkill(content: Content, enemy: EnemyState): MonsterSkillDef | undefined {
  const skill = enemy.skillRef !== undefined ? content.difficulty.skills[enemy.skillRef] : content.monsters[enemy.monsterId]?.skill;
  const cut = enemy.chargeCut ?? 0;
  if (!skill || cut <= 0) return skill;
  return { ...skill, charge: Math.max(Math.min(skill.charge, content.difficulty.minSkillCharge), skill.charge - cut) };
}

/** Fills a unit's gauge (never past full). Units without a skill have no gauge. */
export function chargeUnit(content: Content, unit: UnitState, amount: number, events: GameEvent[]): void {
  const max = unitSkill(content, unit)?.charge;
  if (max === undefined || unit.hp <= 0 || amount <= 0 || unit.charge >= max) return;
  const gain = chilledGain(unit, amount);
  if (gain <= 0) return;
  unit.charge = Math.min(max, unit.charge + gain);
  events.push({ type: 'UnitCharge', side: 'team', uid: unit.uid, charge: unit.charge, max });
}

/** What a gain of `amount` is worth to a chilled unit (or a monster a path chilled); the fraction carries over to its next gain. */
function chilledGain(unit: { chill?: { pct: number; carry: number } }, amount: number): number {
  const chill = unit.chill;
  if (!chill) return amount;
  const total = (amount * (PERCENT - chill.pct)) / PERCENT + chill.carry;
  const whole = Math.floor(total);
  chill.carry = total - whole;
  return whole;
}

export function chargeEnemy(content: Content, enemy: EnemyState, amount: number, events: GameEvent[]): void {
  const max = enemySkill(content, enemy)?.charge;
  if (max === undefined || enemy.hp <= 0 || amount <= 0 || enemy.charge >= max) return;
  const gain = enemy.chill ? chilledGain(enemy, amount) : amount;
  if (gain <= 0) return;
  enemy.charge = Math.min(max, enemy.charge + gain);
  events.push({ type: 'UnitCharge', side: 'enemy', uid: enemy.uid, charge: enemy.charge, max });
}

/** Empties a caster's gauge as its skill goes off. */
export function spendCharge(side: 'team' | 'enemy', caster: UnitState | EnemyState, max: number, events: GameEvent[]): void {
  caster.charge = 0;
  events.push({ type: 'UnitCharge', side, uid: caster.uid, charge: 0, max });
}

/** A new fight starts every team gauge from empty, or from battleChargePct of full when charms say so. */
export function resetTeamCharge(content: Content, state: RunState, events: GameEvent[]): void {
  const startPct = Math.max(0, Math.min(PERCENT, mod(content, state, 'battleChargePct')));
  for (const unit of state.team) {
    const max = unitSkill(content, unit)?.charge;
    const start = max === undefined || unit.hp <= 0 ? 0 : Math.floor((max * startPct) / PERCENT);
    if (unit.charge === start) continue;
    unit.charge = start;
    if (max !== undefined) events.push({ type: 'UnitCharge', side: 'team', uid: unit.uid, charge: start, max });
  }
}

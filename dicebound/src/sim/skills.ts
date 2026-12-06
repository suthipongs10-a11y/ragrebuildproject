import type { Content } from '../data/content';
import type { MonsterSkillDef, SkillEffect, UnitSkillDef } from '../data/gameSchema';
import { enemySkill, spendCharge, unitSkill } from './charge';
import { mod } from './mods';
import { skillLevel } from './skillLevels';
import { enemyAttack, enemyTarget, hitEnemy, hitUnit, livingEnemies, teamAttack } from './strike';
import { formation, maxHp, poisonUnit } from './team';
import type { EnemyState, GameEvent, RunState, SkillTier, UnitState } from './types';

const PERCENT = 100;
/** Foe targets that reach more than one actor: their hits are area hits. */
const AREA_TARGETS = new Set(['foe_all', 'foe_rest']);

interface Actor { uid: number; hp: number }

/** Whom each effect reaches, worked out before anything lands (so SkillCast can name them first). */
function planTargets<A extends Actor, F extends Actor>(effects: SkillEffect[], caster: A, allies: A[], foes: F[], front: () => F | undefined, back: () => F | undefined): Array<Array<A | F>> {
  let primary: F[] | null = null;
  return effects.map((effect): Array<A | F> => {
    if (effect.kind === 'cleanse') return allies;
    if (effect.kind === 'taunt') return [caster];
    if (effect.target === 'self') return [caster];
    if (effect.target === 'ally_all') return allies;
    let reached: F[];
    if (effect.target === 'foe_front') reached = [front()].filter((f): f is F => f !== undefined);
    else if (effect.target === 'foe_back') reached = [back()].filter((f): f is F => f !== undefined);
    else if (effect.target === 'foe_all') reached = foes;
    else if (effect.target === 'foe_most_hp') reached = foes.reduce<F[]>((best, f) => (best[0] === undefined || f.hp > best[0].hp ? [f] : best), []);
    else reached = foes.filter((f) => !(primary ?? []).includes(f));
    if (effect.kind === 'damage' && primary === null) primary = reached;
    return reached;
  });
}

function uniqueUids(plan: Actor[][]): number[] {
  const out: number[] = [];
  for (const actor of plan.flat()) if (!out.includes(actor.uid)) out.push(actor.uid);
  return out;
}

const tierOf = (unit: UnitState): SkillTier => (unit.rarity === 'mythic' ? 'mythic' : unit.rarity === 'legendary' ? 'legendary' : 'normal');

function unitEffects(skill: UnitSkillDef, tier: SkillTier): SkillEffect[] {
  return [...skill.effects, ...(tier === 'mythic' ? skill.mythic : tier === 'legendary' ? skill.legendary : [])];
}

/** The level multiplier for a class skill; past the table, the last entry holds. */
function levelPower(skill: UnitSkillDef, level: number): number {
  return skill.powerByLevel[Math.min(level, skill.powerByLevel.length) - 1] ?? 1;
}

/** Casts the unit's skill if its gauge is full and the skill has something to do. Returns whether it cast. */
export function tryTeamCast(content: Content, state: RunState, caster: UnitState, events: GameEvent[]): boolean {
  const skill = unitSkill(content, caster);
  if (!skill || caster.charge < skill.charge) return false;
  const foes = livingEnemies(state);
  if (foes.length === 0) return false;
  const allies = formation(content, state);
  const tier = tierOf(caster);
  const effects = unitEffects(skill, tier);
  const plan = planTargets<UnitState, EnemyState>(effects, caster, allies, foes, () => foes[0], () => foes[foes.length - 1]);
  if (skill.castWhen === 'hurt') {
    const needed = effects.some((effect, i) =>
      (effect.kind === 'heal' && (plan[i] as UnitState[]).some((u) => u.hp < maxHp(content, state, u))) || (effect.kind === 'cleanse' && allies.some((u) => u.poison > 0)));
    if (!needed) return false;
  }
  const level = skillLevel(state, caster.unitId);
  const power = levelPower(skill, level);
  events.push({ type: 'SkillCast', side: 'team', source: caster.uid, skillId: skill.id, level, tier, targets: uniqueUids(plan) });
  spendCharge('team', caster, skill.charge, events);
  effects.forEach((effect, i) => applyTeamEffect(content, state, caster, effect, plan[i] ?? [], power, events));
  return true;
}

function applyTeamEffect(content: Content, state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, power: number, events: GameEvent[]): void {
  const units = targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0);
  switch (effect.kind) {
    case 'damage': {
      const raw = (teamAttack(content, state, caster) * effect.atkPct * power) / PERCENT;
      for (const target of targets) {
        if ('monsterId' in target && target.hp > 0) hitEnemy(content, state, caster, target, raw, AREA_TARGETS.has(effect.target), events);
      }
      return;
    }
    case 'heal': {
      const boost = 1 + mod(content, state, 'healPct') / PERCENT;
      for (const unit of units) {
        const cap = maxHp(content, state, unit);
        const amount = Math.min(cap - unit.hp, Math.round((cap * effect.maxHpPct * power * boost) / PERCENT));
        if (amount <= 0) continue;
        unit.hp += amount;
        events.push({ type: 'UnitHealed', source: caster.uid, target: unit.uid, amount });
      }
      return;
    }
    case 'shield': {
      const amounts = units.map((unit) => ({ uid: unit.uid, amount: Math.round((maxHp(content, state, unit) * effect.maxHpPct * power) / PERCENT) }));
      for (const { uid, amount } of amounts) {
        const unit = units.find((u) => u.uid === uid);
        if (unit) unit.shield += amount;
      }
      events.push({ type: 'TeamShielded', amounts });
      return;
    }
    case 'cleanse':
      for (const unit of units) unit.poison = 0;
      return;
    case 'taunt':
      caster.taunt = Math.max(caster.taunt, effect.attacks);
      events.push({ type: 'TauntApplied', uid: caster.uid, attacks: caster.taunt });
      return;
    default:
      // The schema keeps monster-only effects off class skills.
      return;
  }
}

/** Casts the monster's skill if its gauge is full and the skill has something to do. Returns whether it cast. */
export function tryEnemyCast(content: Content, state: RunState, caster: EnemyState, events: GameEvent[]): boolean {
  const skill: MonsterSkillDef | undefined = enemySkill(content, caster);
  if (!skill || caster.charge < skill.charge) return false;
  const line = formation(content, state);
  if (line.length === 0) return false;
  const allies = livingEnemies(state);
  const plan = planTargets<EnemyState, UnitState>(skill.effects, caster, allies, line, () => enemyTarget(line, false, false), () => enemyTarget(line, true, false));
  const healing = skill.effects.some((effect, i) => effect.kind === 'heal' && (plan[i] as EnemyState[]).some((e) => e.hp < e.maxHp));
  // A skill that only heals or enrages waits until it has someone to heal or enrage.
  const useful = skill.effects.some((effect, i) => (effect.kind === 'enrage' ? (plan[i] as EnemyState[]).some((e) => !e.enraged) : effect.kind !== 'heal'));
  if (skill.castWhen === 'hurt' ? !healing : !healing && !useful) return false;
  events.push({ type: 'SkillCast', side: 'enemy', source: caster.uid, skillId: skill.id, level: 1, tier: 'normal', targets: uniqueUids(plan) });
  spendCharge('enemy', caster, skill.charge, events);
  // A single-target cast spends one taunt draw, however many of its effects land on the taunter.
  const taunter = line.find((unit) => unit.taunt > 0);
  if (taunter && skill.effects.some((e) => 'target' in e && (e.target === 'foe_front' || e.target === 'foe_back'))) taunter.taunt--;
  skill.effects.forEach((effect, i) => applyEnemyEffect(content, state, caster, effect, plan[i] ?? [], events));
  return true;
}

function applyEnemyEffect(content: Content, state: RunState, caster: EnemyState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, events: GameEvent[]): void {
  const units = targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0);
  const monsters = targets.filter((t): t is EnemyState => 'monsterId' in t && t.hp > 0);
  switch (effect.kind) {
    case 'damage': {
      const raw = (enemyAttack(content, state, caster) * effect.atkPct) / PERCENT;
      for (const unit of units) if (unit.hp > 0 && caster.hp > 0) hitUnit(content, state, caster, unit, raw, AREA_TARGETS.has(effect.target), events);
      return;
    }
    case 'poison':
      for (const unit of units) poisonUnit(content, unit, effect.stacks, events);
      return;
    case 'heal':
      for (const monster of monsters) {
        const amount = Math.min(monster.maxHp - monster.hp, Math.round((monster.maxHp * effect.maxHpPct) / PERCENT));
        if (amount <= 0) continue;
        monster.hp += amount;
        events.push({ type: 'EnemyHealed', source: caster.uid, target: monster.uid, amount });
      }
      return;
    case 'enrage':
      for (const monster of monsters) {
        if (monster.enraged) continue;
        monster.enraged = true;
        monster.atk = Math.round(monster.atk * (1 + effect.atkPct / PERCENT));
        events.push({ type: 'EnemyEnraged', uid: monster.uid });
      }
      return;
    default:
      // The schema keeps team-only effects off monster skills.
      return;
  }
}

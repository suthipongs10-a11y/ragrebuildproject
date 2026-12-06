import type { Content } from '../data/content';
import type { MonsterSkillDef, SkillEffect, UnitSkillDef } from '../data/gameSchema';
import { enemySkill, spendCharge, unitSkill } from './charge';
import { flipWind } from './wind';
import { mod } from './mods';
import type { Rng } from './rng';
import { skillLevel } from './skillLevels';
import { affixTotal, unitStats } from './stats';
import { enemyAttack, hitEnemy, hitUnit, livingEnemies, poisonEnemy, summon, targetableEnemies, teamAttack } from './strike';
import { formation, maxHp, poisonUnit, unitAtk } from './team';
import { enemyPick, hitHelper, isFieldHelper, livingHelpers, singleTargetPool, type Foe } from './helperField';
import type { EnemyState, GameEvent, RunState, SkillTier, UnitState } from './types';
import { applyMonsterEffect } from './monsterEffects';

const PERCENT = 100;
/** Foe targets that reach more than one actor: their hits are area hits. */
const AREA_TARGETS = new Set(['foe_all', 'foe_rest']);

interface Actor { uid: number; hp: number }

/** How the plan finds the actors that need a position or a health share to be picked. */
interface Pickers<A, F> {
  front: () => F | undefined;
  back: () => F | undefined;
  /** Lowest share of max HP among the allies. */
  weakest: () => A | undefined;
  /** Foes a single most / least HP pick may choose from; omitted = all of them (flying helpers stay out of it). */
  single?: (() => F[]) | undefined;
  /** The living boss on the caster's side (monster skills only). */
  boss?: (() => A | undefined) | undefined;
  /** The foes in line, back to front (foe_rear / foe_last); omitted = the foes reversed. */
  rear?: (() => F[]) | undefined;
  /** A foe's attack, for foe_most_atk; omitted = 0 for everyone (the first foe is picked). */
  atk?: ((foe: F) => number) | undefined;
}

/** A foe's skill gauge; helpers have none. */
const chargeOf = (actor: Actor): number => ('charge' in actor && typeof actor.charge === 'number' ? actor.charge : 0);

export const lowestBy = <T>(list: T[], key: (item: T) => number): T[] => list.reduce<T[]>((best, item) => (best[0] === undefined || key(item) < key(best[0]) ? [item] : best), []);

/** Whom each effect reaches, worked out before anything lands (so SkillCast can name them first). */
export function planTargets<A extends Actor, F extends Actor>(effects: SkillEffect[], caster: A, allies: A[], foes: F[], pick: Pickers<A, F>): Array<Array<A | F>> {
  let primary: F[] | null = null;
  return effects.map((effect): Array<A | F> => {
    if (effect.kind === 'cleanse') return allies;
    if (effect.kind === 'taunt' || effect.kind === 'summon' || effect.kind === 'flip_wind' || effect.kind === 'reorder') return [caster];
    if (effect.target === 'self') return [caster];
    if (effect.target === 'ally_all') return allies;
    if (effect.target === 'ally_weakest') return [pick.weakest()].filter((a): a is A => a !== undefined);
    if (effect.target === 'ally_boss') return [pick.boss?.()].filter((a): a is A => a !== undefined);
    let reached: F[];
    if (effect.target === 'foe_front') reached = [pick.front()].filter((f): f is F => f !== undefined);
    else if (effect.target === 'foe_back') reached = [pick.back()].filter((f): f is F => f !== undefined);
    else if (effect.target === 'foe_all') reached = foes;
    else if (effect.target === 'foe_most_hp') reached = lowestBy(pick.single?.() ?? foes, (f) => -f.hp);
    else if (effect.target === 'foe_least_hp') reached = lowestBy(pick.single?.() ?? foes, (f) => f.hp);
    else if (effect.target === 'foe_most_charge') reached = lowestBy(pick.single?.() ?? foes, (f) => -chargeOf(f));
    else if (effect.target === 'foe_rear') reached = pick.rear?.() ?? [...foes].reverse();
    else if (effect.target === 'foe_last') reached = (pick.rear?.() ?? [...foes].reverse()).slice(0, 1);
    else if (effect.target === 'foe_most_atk') reached = lowestBy(pick.single?.() ?? foes, (f) => -(pick.atk?.(f) ?? 0));
    else reached = foes.filter((f) => !(primary ?? []).includes(f));
    if (effect.kind === 'damage' && effect.maxTargets !== undefined) reached = reached.slice(0, effect.maxTargets);
    if (effect.kind === 'damage' && primary === null) primary = reached;
    return reached;
  });
}

function uniqueUids(plan: Actor[][]): number[] {
  const out: number[] = [];
  for (const actor of plan.flat()) if (!out.includes(actor.uid)) out.push(actor.uid);
  return out;
}

/** The cast variant follows the rarity of the weapon in the caster's hand. */
export function skillTier(unit: UnitState): SkillTier {
  const rarity = unit.equipment.weapon?.rarity;
  return rarity === 'mythic' ? 'mythic' : rarity === 'legendary' ? 'legendary' : 'normal';
}

function unitEffects(skill: UnitSkillDef, tier: SkillTier): SkillEffect[] {
  return [...skill.effects, ...(tier === 'mythic' ? skill.mythic : tier === 'legendary' ? skill.legendary : [])];
}

/** The level multiplier for a class skill; past the table (gear can push a level there) each level adds the last step again. */
export function levelPower(skill: UnitSkillDef, level: number): number {
  const table = skill.powerByLevel;
  const top = table[table.length - 1] ?? 1;
  if (level <= table.length) return table[level - 1] ?? 1;
  const step = top - (table[table.length - 2] ?? top);
  return top + step * (level - table.length);
}

/** Casts the unit's skill if its gauge is full and the skill has something to do. Returns whether it cast. */
export function tryTeamCast(content: Content, state: RunState, caster: UnitState, events: GameEvent[], rng: Rng): boolean {
  const skill = unitSkill(content, caster);
  if (!skill || caster.charge < skill.charge) return false;
  const foes = targetableEnemies(state);
  if (foes.length === 0) return false;
  const allies = formation(content, state);
  const tier = skillTier(caster);
  const effects = unitEffects(skill, tier);
  const weakest = (): UnitState | undefined => lowestBy(allies, (u) => u.hp / maxHp(content, state, u))[0];
  const plan = planTargets<UnitState, EnemyState>(effects, caster, allies, foes, { front: () => foes[0], back: () => foes[foes.length - 1], weakest, atk: (foe) => foe.atk });
  if (skill.castWhen === 'hurt') {
    const needed = effects.some((effect, i) =>
      (effect.kind === 'heal' && (plan[i] as UnitState[]).some((u) => u.hp < maxHp(content, state, u))) || (effect.kind === 'cleanse' && allies.some((u) => u.poison > 0)));
    if (!needed) return false;
  }
  const level = skillLevel(state, caster.unitId) + affixTotal(content, caster, 'skill_level');
  // Magic raises every percentage of the skill, like a level does.
  const power = levelPower(skill, level) * (1 + unitStats(content, state, caster).magic / PERCENT);
  events.push({ type: 'SkillCast', side: 'team', source: caster.uid, skillId: skill.id, level, tier, targets: uniqueUids(plan) });
  spendCharge('team', caster, skill.charge, events);
  effects.forEach((effect, i) => applyTeamEffect(content, state, caster, effect, plan[i] ?? [], power, events, rng));
  return true;
}

function applyTeamEffect(content: Content, state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, power: number, events: GameEvent[], rng: Rng): void {
  const units = targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0);
  switch (effect.kind) {
    case 'damage': {
      const raw = (teamAttack(content, state, caster) * effect.atkPct * power) / PERCENT;
      for (const target of targets) {
        if ('monsterId' in target && target.hp > 0) hitEnemy(content, state, caster, target, raw, AREA_TARGETS.has(effect.target), events, rng, true);
      }
      return;
    }
    case 'poison':
      for (const target of targets) if ('monsterId' in target) poisonEnemy(content, target, effect.stacks, events);
      return;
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

/** Whom each of a monster's effects reaches; null when no unit stands. */
function enemyPlan(content: Content, state: RunState, caster: EnemyState, effects: SkillEffect[]): { plan: Array<Array<Foe | EnemyState>>; line: UnitState[] } | null {
  const line = formation(content, state);
  if (line.length === 0) return null;
  const allies = livingEnemies(state);
  // Helpers on the field can be reached too (area effects reach flying ones as well); without helpers `foes` is the line.
  const helpers = livingHelpers(state);
  const foes: Foe[] = helpers.length === 0 ? line : [...line, ...helpers];
  const plan = planTargets<EnemyState, Foe>(effects, caster, allies, foes, {
    front: () => enemyPick(content, state, line, false, false),
    back: () => enemyPick(content, state, line, true, false),
    weakest: () => lowestBy(allies, (e) => e.hp / e.maxHp)[0],
    single: helpers.length === 0 ? undefined : () => singleTargetPool(content, state, line),
    boss: () => allies.find((e) => content.monsters[e.monsterId]?.traits.includes('boss')),
    // Rear picks and attack picks look at the team's own line only (helpers are not part of it).
    rear: () => [...line].reverse(),
    atk: (foe) => ('unitId' in foe ? unitAtk(content, foe) : 0),
  });
  return { plan, line };
}

/** Announces and lands a monster's effects (a skill, or a periodic move); a single-target cast spends one taunt draw. */
function landEnemyEffects(content: Content, state: RunState, caster: EnemyState, skillId: string, effects: SkillEffect[], plan: Array<Array<Foe | EnemyState>>, line: UnitState[], events: GameEvent[], before: () => void = () => undefined): void {
  events.push({ type: 'SkillCast', side: 'enemy', source: caster.uid, skillId, level: 1, tier: 'normal', targets: uniqueUids(plan) });
  before();
  const taunter = line.find((unit) => unit.taunt > 0);
  if (taunter && effects.some((e) => 'target' in e && (e.target === 'foe_front' || e.target === 'foe_back'))) taunter.taunt--;
  effects.forEach((effect, i) => applyEnemyEffect(content, state, caster, effect, plan[i] ?? [], events));
}

/** Casts the monster's skill if its gauge is full and the skill has something to do. Returns whether it cast. */
export function tryEnemyCast(content: Content, state: RunState, caster: EnemyState, events: GameEvent[]): boolean {
  const skill: MonsterSkillDef | undefined = enemySkill(content, caster);
  if (!skill || caster.charge < skill.charge) return false;
  const planned = enemyPlan(content, state, caster, skill.effects);
  if (!planned) return false;
  const { plan, line } = planned;
  const healing = skill.effects.some((effect, i) => effect.kind === 'heal' && (plan[i] as EnemyState[]).some((e) => e.hp < e.maxHp));
  // A skill that only heals or enrages waits until it has someone to heal or enrage.
  const useful = skill.effects.some((effect, i) => (effect.kind === 'enrage' ? (plan[i] as EnemyState[]).some((e) => !e.enraged) : effect.kind !== 'heal'));
  if (skill.castWhen === 'hurt' ? !healing : !healing && !useful) return false;
  landEnemyEffects(content, state, caster, skill.id, skill.effects, plan, line, events, () => spendCharge('enemy', caster, skill.charge, events));
  return true;
}

/** A periodic move (monsters.json mechanics.periodic): no gauge; skipped when it would only heal and nobody is hurt. */
export function castEnemyEffects(content: Content, state: RunState, caster: EnemyState, skillId: string, effects: SkillEffect[], events: GameEvent[]): boolean {
  const planned = enemyPlan(content, state, caster, effects);
  if (!planned) return false;
  const { plan, line } = planned;
  const onlyHeals = effects.every((effect) => effect.kind === 'heal');
  if (onlyHeals && !effects.some((_, i) => (plan[i] as EnemyState[]).some((e) => 'monsterId' in e && e.hp < e.maxHp))) return false;
  landEnemyEffects(content, state, caster, skillId, effects, plan, line, events);
  return true;
}

function applyEnemyEffect(content: Content, state: RunState, caster: EnemyState, effect: SkillEffect, targets: Array<Foe | EnemyState>, events: GameEvent[]): void {
  const units = targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0);
  const monsters = targets.filter((t): t is EnemyState => 'monsterId' in t && t.hp > 0);
  switch (effect.kind) {
    case 'damage': {
      const raw = (enemyAttack(content, state, caster) * effect.atkPct) / PERCENT;
      const area = AREA_TARGETS.has(effect.target);
      const struck = targets.filter((t): t is Foe => ('unitId' in t || isFieldHelper(t)) && t.hp > 0);
      for (const foe of struck) {
        if (foe.hp <= 0 || caster.hp <= 0) continue;
        if (isFieldHelper(foe)) hitHelper(content, caster, foe, raw, area, events);
        else hitUnit(content, state, caster, foe, raw, area, events);
      }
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
    case 'empower':
      // Stacks on every cast, unlike enrage; shown as the same attack-up cue.
      for (const monster of monsters) {
        monster.atk = Math.round(monster.atk * (1 + effect.atkPct / PERCENT));
        events.push({ type: 'EnemyEnraged', uid: monster.uid });
      }
      return;
    case 'flip_wind':
      flipWind(state, events, 'boss');
      return;
    case 'drain_charge':
      for (const unit of units) {
        const max = unitSkill(content, unit)?.charge;
        if (max !== undefined && unit.charge > 0) spendCharge('team', unit, max, events);
      }
      return;
    case 'summon':
      for (const monsterId of effect.monsters) {
        const alive = livingEnemies(state).filter((e) => e.monsterId === monsterId).length;
        if (caster.hp > 0 && alive < effect.max) summon(content, state, caster, monsterId, events);
      }
      return;
    default:
      // Chill, rally, burn and blast live in monsterEffects.ts; the schema keeps team-only effects off monster skills.
      applyMonsterEffect(content, state, caster, effect, targets, events);
      return;
  }
}

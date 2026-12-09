import type { Content } from '../data/content';
import type { MonsterDef } from '../data/gameSchema';
import { chargeEnemy, chargeUnit } from './charge';
import { affixEnrage, affixSplit, capHit, drainLife, eliteSlain, reflectedDamage } from './eliteAffixes';
import { checkBossPhase } from './elites';
import { changeGold } from './instant';
import { critMultiplier, mod } from './mods';
import type { Rng } from './rng';
import { affixTotal, unitStats } from './stats';
import { formation, maxHp, unitAtk } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';
import { makeEnemy } from './waves';
import { hitHelper, livingHelpers } from './helperField';
import { checkPhaseTwo, deathMechanics, mitigatedHit } from './mechanics';
import { afterHostHit, familiarHit, hostFamiliar, sureCrit } from './familiarField';
import { brandEnemy } from './pathEffects';
import { pathCritBonus, pathDamageAmp, pathOnDeath, pathOnHit } from './pathField';
import { pathOnHurt } from './pathClasses';
import { hurtCut } from './pathKnight';
import { fatedPct, rallyPct } from './pathWarrior';

const PERCENT = 100;

/** The hit primitives every attack and skill goes through: damage, death, and the gauge a hit fills. */

export const livingEnemies = (state: RunState): EnemyState[] => state.enemies.filter((e) => e.hp > 0);
/** Living enemies the team can aim at: a diver under the water is alive but out of reach. */
export const targetableEnemies = (state: RunState): EnemyState[] => state.enemies.filter((e) => e.hp > 0 && e.submerged !== true);

export function monsterDef(content: Content, enemy: EnemyState): MonsterDef {
  const def = content.monsters[enemy.monsterId];
  if (!def) throw new Error(`unknown monster "${enemy.monsterId}"`);
  return def;
}

/** A unit's attack with this turn's team buffs and crit. */
export function teamAttack(content: Content, state: RunState, unit: UnitState): number {
  const critMult = state.turnState.crit ? critMultiplier(content, state) : 1;
  // A path surge on the hero (Lanternkeeper) and its rally stacks (Grudge Ledger, Bloodied Fury) count like a team buff.
  const path = (unit.surge?.pct ?? 0) + (state.pathField ? rallyPct(content, state, unit) : 0);
  return unitAtk(content, unit) * (1 + (mod(content, state, 'teamAtkPct') + state.turnState.teamAtkPct + path) / PERCENT) * critMult;
}

/** An enemy's attack with this turn's enemy buffs. */
export function enemyAttack(content: Content, state: RunState, enemy: EnemyState): number {
  return enemy.atk * (1 + (state.turnState.enemyAtkPct + mod(content, state, 'enemyAtkPct') + (enemy.atkBonusPct ?? 0) + (enemy.surge?.pct ?? 0)) / PERCENT);
}

/** Puts a new enemy on the field mid-fight, if there is room; `hpPct` starts it wounded (a split). */
export function summon(content: Content, state: RunState, source: EnemyState, monsterId: string, events: GameEvent[], hpPct = PERCENT): void {
  if (livingEnemies(state).length >= content.rules.maxEnemies) return;
  const enemy = makeEnemy(content, state, monsterId);
  if (hpPct < PERCENT) enemy.hp = Math.max(1, Math.round((enemy.maxHp * hpPct) / PERCENT));
  state.enemies.push(enemy);
  events.push({ type: 'MonsterSummoned', source: source.uid, enemy: { uid: enemy.uid, monsterId, hp: enemy.hp } });
  // A branded summoner passes a short brand to what it calls (only paths ever brand).
  if (source.brand) brandEnemy(content, enemy, content.paths.rules.brand.summonRounds, source.brand.source, events);
}

/** Takes HP off an enemy. On death: bounty, then whatever it leaves behind (spawn, explosion, next boss phase). */
export function woundEnemy(content: Content, state: RunState, target: EnemyState, damage: number, events: GameEvent[]): void {
  if (target.hp <= 0) return;
  target.hp = Math.max(0, target.hp - damage);
  const def = monsterDef(content, target);
  if (target.hp > 0) {
    const fromAffix = def.enrage ? undefined : affixEnrage(content, target);
    const enrage = def.enrage ?? fromAffix?.rule;
    if (enrage && !target.enraged && target.hp <= (target.maxHp * enrage.belowPct) / PERCENT) {
      target.enraged = true;
      target.atk = Math.round(target.atk * (1 + enrage.atkPct / PERCENT));
      if (fromAffix) events.push({ type: 'EliteAffixTriggered', uid: target.uid, affix: fromAffix.affix.id });
      events.push({ type: 'EnemyEnraged', uid: target.uid });
    }
    checkBossPhase(content, state, target, events);
    checkPhaseTwo(content, state, target, events);
    return;
  }
  events.push({ type: 'UnitDied', side: 'enemy', uid: target.uid });
  pathOnDeath(content, state, target, events);
  changeGold(content, state, def.gold, 'kill', events);
  if (def.onDeath?.explode !== undefined) {
    events.push({ type: 'MonsterExploded', uid: target.uid });
    for (const unit of formation(content, state)) hitUnit(content, state, target, unit, def.onDeath.explode, true, events);
    for (const helper of livingHelpers(state)) hitHelper(content, target, helper, def.onDeath.explode, true, events);
  }
  for (const monsterId of def.onDeath?.spawn ?? []) summon(content, state, target, monsterId, events);
  deathMechanics(content, state, target, events);
  if (target.affixes) {
    eliteSlain(content, state, target, events);
    const split = affixSplit(content, target, events);
    for (let i = 0; i < split.count; i++) summon(content, state, target, target.monsterId, events, split.hpPct);
  }
}

/** Poison stacks on a living enemy, up to the cap. */
export function poisonEnemy(content: Content, enemy: EnemyState, stacks: number, events: GameEvent[]): void {
  if (enemy.hp <= 0 || stacks <= 0) return;
  enemy.poison = Math.min(content.rules.poisonMax, enemy.poison + stacks);
  events.push({ type: 'PoisonApplied', uid: enemy.uid, stacks: enemy.poison });
}

/**
 * A unit's hit on an enemy. The unit's crit stat may make it critical (one rng draw, only for units that
 * have crit); its gear may heal it for a share of the damage (lifesteal) and poison the target (venom).
 * A familiar riding the unit (familiarField.ts) may make the hit critical and add to it.
 */
export function hitEnemy(content: Content, state: RunState, source: UnitState, target: EnemyState, raw: number, area: boolean, events: GameEvent[], rng: Rng, skill = false): boolean {
  const critChance = critChanceOf(content, state, source, skill);
  const familiar = hostFamiliar(state, source.uid);
  // A sure crit spends no rng draw; without a familiar the draw is exactly as before.
  const crit = sureCrit(familiar) || (critChance > 0 && rng.next() * PERCENT < critChance);
  // A Fated Strike (Fateblade's Fate Die) hits harder and past armor.
  const fated = state.pathField ? fatedPct(content, state, source, target, events) : 0;
  const base = fated > 0 ? (raw * fated) / PERCENT : raw;
  const boosted = familiar ? familiarHit(content, familiar, base, crit) : null;
  const armored = Math.max(content.rules.minDamage, Math.round(boosted ? boosted.raw : crit ? base * content.items.critMultiplier : base) - (fated > 0 ? 0 : target.armor));
  // Path marks, shatter and trait bonuses come after armor (no path on the field: none at all).
  const amp = pathDamageAmp(content, state, source, target, skill);
  const full = amp > 0 ? Math.round(armored * (1 + amp / PERCENT)) : armored;
  // An enemy shield (elite trait, run modifier) soaks the hit first.
  const absorbed = Math.min(target.shield ?? 0, full);
  if (absorbed > 0) target.shield = (target.shield ?? 0) - absorbed;
  // Guards, shelters and plates (monster mechanics) come after armor and shields; an ironbound elite caps what is left.
  const damage = capHit(content, target, mitigatedHit(content, state, target, full - absorbed, skill, events), events);
  events.push(crit ? { type: 'UnitAttacked', side: 'team', source: source.uid, target: target.uid, damage, absorbed, area, crit } : { type: 'UnitAttacked', side: 'team', source: source.uid, target: target.uid, damage, absorbed, area });
  const dealt = Math.min(target.hp, damage);
  woundEnemy(content, state, target, damage, events);
  // Thorned elites send back plain hits only: class skills are the answer to them.
  if (!skill) reflect(content, target, source, dealt, events);
  chargeEnemy(content, target, content.rules.skills.chargeOnHurt, events);
  const leech = Math.min(maxHp(content, state, source) - source.hp, Math.round((dealt * affixTotal(content, source, 'lifesteal')) / PERCENT));
  if (leech > 0 && source.hp > 0) {
    source.hp += leech;
    events.push({ type: 'UnitHealed', source: source.uid, target: source.uid, amount: leech });
  }
  poisonEnemy(content, target, affixTotal(content, source, 'poison_on_hit'), events);
  if (familiar && boosted) afterHostHit(content, familiar, target, crit, boosted.bonus, events);
  pathOnHit(content, state, source, target, crit, skill, events);
  return crit;
}

/** The unit's crit stat, plus what its path adds right now (capped); a fork arc cannot crit at all. */
function critChanceOf(content: Content, state: RunState, source: UnitState, skill: boolean): number {
  const base = unitStats(content, state, source).crit;
  const bonus = pathCritBonus(content, state, source, skill);
  if (bonus < 0) return 0;
  return bonus > 0 ? Math.min(content.paths.rules.critCapPct, base + bonus) : base;
}

/** `pierce`: the hit goes past the unit's flat armor (a boss's grinding move); its defense still counts. */
export function hitUnit(content: Content, state: RunState, source: EnemyState, target: UnitState, raw: number, area: boolean, events: GameEvent[], pierce = false): void {
  const stats = unitStats(content, state, target);
  const armor = pierce ? 0 : stats.armor;
  const def = stats.def;
  // A marked unit (monster mark effect) takes more from every hit.
  const marked = target.mark ? 1 + target.mark.pct / PERCENT : 1;
  // A knight taking a hit in an ally's place, or under The Last Gate, takes it softer.
  const cut = state.pathField ? 1 - hurtCut(state, target) / PERCENT : 1;
  const damage = Math.max(content.rules.minDamage, Math.round((Math.round(raw) - armor) * (1 - def / PERCENT) * marked * cut));
  const absorbed = Math.min(target.shield, damage);
  target.shield -= absorbed;
  const taken = Math.min(target.hp, damage - absorbed);
  target.hp -= taken;
  events.push({ type: 'UnitAttacked', side: 'enemy', source: source.uid, target: target.uid, damage: damage - absorbed, absorbed, area });
  if (target.hp === 0) events.push({ type: 'UnitDied', side: 'team', uid: target.uid });
  drainLife(content, source, taken, events);
  chargeUnit(content, target, content.rules.skills.chargeOnHurt, events);
  if (state.pathField) pathOnHurt(content, state, source, target, taken, absorbed, events);
  const thorns = mod(content, state, 'thorns') + affixTotal(content, target, 'thorns');
  if (thorns > 0 && source.hp > 0) {
    events.push({ type: 'ThornsDamage', source: target.uid, target: source.uid, damage: thorns });
    woundEnemy(content, state, source, thorns, events);
  }
}

/** A thorned elite sends part of a hit back at the unit that landed it (armor and shields do not help). */
function reflect(content: Content, enemy: EnemyState, unit: UnitState, dealt: number, events: GameEvent[]): void {
  if (unit.hp <= 0) return;
  const damage = Math.min(unit.hp, reflectedDamage(content, enemy, dealt, events));
  if (damage <= 0) return;
  unit.hp -= damage;
  events.push({ type: 'ThornsDamage', source: enemy.uid, target: unit.uid, damage });
  if (unit.hp === 0) events.push({ type: 'UnitDied', side: 'team', uid: unit.uid });
}

/**
 * Whom a single-target enemy attack lands on: a taunting unit first (spending one of its draws),
 * else the back row for flyers and the front for everyone else.
 */
export function enemyTarget(line: UnitState[], back: boolean, spendTaunt: boolean): UnitState | undefined {
  const taunting = line.find((unit) => unit.taunt > 0);
  if (taunting) {
    if (spendTaunt) taunting.taunt--;
    return taunting;
  }
  return back ? line[line.length - 1] : line[0];
}

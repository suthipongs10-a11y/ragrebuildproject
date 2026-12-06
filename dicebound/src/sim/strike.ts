import type { Content } from '../data/content';
import type { MonsterDef } from '../data/gameSchema';
import { chargeEnemy, chargeUnit } from './charge';
import { changeGold } from './instant';
import { critMultiplier, mod } from './mods';
import type { Rng } from './rng';
import { affixTotal, unitStats } from './stats';
import { formation, maxHp, unitAtk } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';
import { makeEnemy } from './waves';

const PERCENT = 100;

/** The hit primitives every attack and skill goes through: damage, death, and the gauge a hit fills. */

export const livingEnemies = (state: RunState): EnemyState[] => state.enemies.filter((e) => e.hp > 0);

export function monsterDef(content: Content, enemy: EnemyState): MonsterDef {
  const def = content.monsters[enemy.monsterId];
  if (!def) throw new Error(`unknown monster "${enemy.monsterId}"`);
  return def;
}

/** A unit's attack with this turn's team buffs and crit. */
export function teamAttack(content: Content, state: RunState, unit: UnitState): number {
  const critMult = state.turnState.crit ? critMultiplier(content, state) : 1;
  return unitAtk(content, unit) * (1 + (mod(content, state, 'teamAtkPct') + state.turnState.teamAtkPct) / PERCENT) * critMult;
}

/** An enemy's attack with this turn's enemy buffs. */
export function enemyAttack(content: Content, state: RunState, enemy: EnemyState): number {
  return enemy.atk * (1 + (state.turnState.enemyAtkPct + mod(content, state, 'enemyAtkPct')) / PERCENT);
}

/** Puts a new enemy on the field mid-fight, if there is room. */
export function summon(content: Content, state: RunState, source: EnemyState, monsterId: string, events: GameEvent[]): void {
  if (livingEnemies(state).length >= content.rules.maxEnemies) return;
  const enemy = makeEnemy(content, state, monsterId);
  state.enemies.push(enemy);
  events.push({ type: 'MonsterSummoned', source: source.uid, enemy: { uid: enemy.uid, monsterId, hp: enemy.hp } });
}

/** Takes HP off an enemy. On death: bounty, then whatever it leaves behind (spawn, explosion, next boss phase). */
export function woundEnemy(content: Content, state: RunState, target: EnemyState, damage: number, events: GameEvent[]): void {
  if (target.hp <= 0) return;
  target.hp = Math.max(0, target.hp - damage);
  const def = monsterDef(content, target);
  if (target.hp > 0) {
    if (def.enrage && !target.enraged && target.hp <= (target.maxHp * def.enrage.belowPct) / PERCENT) {
      target.enraged = true;
      target.atk = Math.round(target.atk * (1 + def.enrage.atkPct / PERCENT));
      events.push({ type: 'EnemyEnraged', uid: target.uid });
    }
    return;
  }
  events.push({ type: 'UnitDied', side: 'enemy', uid: target.uid });
  changeGold(content, state, def.gold, 'kill', events);
  if (def.onDeath?.explode !== undefined) {
    events.push({ type: 'MonsterExploded', uid: target.uid });
    for (const unit of formation(content, state)) hitUnit(content, state, target, unit, def.onDeath.explode, true, events);
  }
  for (const monsterId of def.onDeath?.spawn ?? []) summon(content, state, target, monsterId, events);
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
 */
export function hitEnemy(content: Content, state: RunState, source: UnitState, target: EnemyState, raw: number, area: boolean, events: GameEvent[], rng: Rng): void {
  const critChance = unitStats(content, state, source).crit;
  const crit = critChance > 0 && rng.next() * PERCENT < critChance;
  const damage = Math.max(content.rules.minDamage, Math.round(crit ? raw * content.items.critMultiplier : raw) - target.armor);
  events.push(crit ? { type: 'UnitAttacked', side: 'team', source: source.uid, target: target.uid, damage, absorbed: 0, area, crit } : { type: 'UnitAttacked', side: 'team', source: source.uid, target: target.uid, damage, absorbed: 0, area });
  const dealt = Math.min(target.hp, damage);
  woundEnemy(content, state, target, damage, events);
  chargeEnemy(content, target, content.rules.skills.chargeOnHurt, events);
  const leech = Math.min(maxHp(content, state, source) - source.hp, Math.round((dealt * affixTotal(content, source, 'lifesteal')) / PERCENT));
  if (leech > 0 && source.hp > 0) {
    source.hp += leech;
    events.push({ type: 'UnitHealed', source: source.uid, target: source.uid, amount: leech });
  }
  poisonEnemy(content, target, affixTotal(content, source, 'poison_on_hit'), events);
}

export function hitUnit(content: Content, state: RunState, source: EnemyState, target: UnitState, raw: number, area: boolean, events: GameEvent[]): void {
  const { armor, def } = unitStats(content, state, target);
  const damage = Math.max(content.rules.minDamage, Math.round((Math.round(raw) - armor) * (1 - def / PERCENT)));
  const absorbed = Math.min(target.shield, damage);
  target.shield -= absorbed;
  target.hp = Math.max(0, target.hp - (damage - absorbed));
  events.push({ type: 'UnitAttacked', side: 'enemy', source: source.uid, target: target.uid, damage: damage - absorbed, absorbed, area });
  if (target.hp === 0) events.push({ type: 'UnitDied', side: 'team', uid: target.uid });
  chargeUnit(content, target, content.rules.skills.chargeOnHurt, events);
  const thorns = mod(content, state, 'thorns') + affixTotal(content, target, 'thorns');
  if (thorns > 0 && source.hp > 0) {
    events.push({ type: 'ThornsDamage', source: target.uid, target: source.uid, damage: thorns });
    woundEnemy(content, state, source, thorns, events);
  }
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

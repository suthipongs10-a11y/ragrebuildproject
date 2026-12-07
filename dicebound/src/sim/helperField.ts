import type { Content } from '../data/content';
import type { HelperDef } from '../data/helperSchema';
import { chargeEnemy } from './charge';
import { capHit, reflectedDamage } from './eliteAffixes';
import { helperDef, helpersOf, helperUid, starMultiplier } from './helpers';
import type { Rng } from './rng';
import { lowestBy, planTargets } from './skills';
import { enemyTarget, poisonEnemy, targetableEnemies, teamAttack, woundEnemy } from './strike';
import { formation, maxHp } from './team';
import { mitigatedHit } from './mechanics';
import type { EnemyState, FieldHelper, GameEvent, OwnedHelper, RunState, UnitState } from './types';

const PERCENT = 100;
/** Foe targets that reach more than one actor: their hits are area hits (as for skills). */
const AREA_TARGETS = new Set(['foe_all', 'foe_rest']);

/** What an enemy attack can land on: a unit, or a helper on the field. */
export type Foe = UnitState | FieldHelper;
export const isFieldHelper = (actor: object): actor is FieldHelper => 'helperId' in actor;

/** Helpers on the field and still standing (none outside a fight). */
export const livingHelpers = (state: RunState): FieldHelper[] => (state.helperField ?? []).filter((h) => h.hp > 0);

/**
 * HP and ATK of a helper for a fight: shares of the average max HP and attack (with this turn's team buffs, as the
 * battle uses it) of the living real units, raised by its stars. Null when no unit stands.
 */
export function helperStats(content: Content, state: RunState, owned: OwnedHelper): { hp: number; atk: number } | null {
  const line = formation(content, state);
  if (line.length === 0) return null;
  const def = helperDef(content, owned.helperId);
  const avgHp = line.reduce((sum, unit) => sum + maxHp(content, state, unit), 0) / line.length;
  const avgAtk = line.reduce((sum, unit) => sum + teamAttack(content, state, unit), 0) / line.length;
  const stars = starMultiplier(content, owned.stars);
  return { hp: Math.max(1, Math.round((avgHp * def.hpPct * stars) / PERCENT)), atk: Math.round((avgAtk * def.atkPct * stars) / PERCENT) };
}

/** Every owned helper takes the field at full HP as a fight opens (one that fell last fight is back). No-op without helpers. */
export function fieldHelpers(content: Content, state: RunState, events: GameEvent[]): void {
  const field: FieldHelper[] = [];
  for (const owned of helpersOf(state)) {
    const stats = helperStats(content, state, owned);
    if (!stats) continue;
    field.push({ uid: helperUid(content, owned.helperId), helperId: owned.helperId, hp: stats.hp, maxHp: stats.hp, atk: stats.atk, hits: 0, burstDue: false });
  }
  if (field.length === 0) return;
  state.helperField = field;
  events.push({ type: 'HelpersSummoned', helpers: field.map((h) => ({ uid: h.uid, helperId: h.helperId, hp: h.hp, stars: helpersOf(state).find((o) => o.helperId === h.helperId)?.stars ?? 1 })) });
}

/** A lost fight sends the helpers still standing away. */
export function helpersLeave(state: RunState, events: GameEvent[]): void {
  const standing = livingHelpers(state);
  if (standing.length > 0) events.push({ type: 'HelpersLeft', uids: standing.map((h) => h.uid) });
}

/** The fight is over: the field goes (helpers keep no HP between fights). */
export function clearField(state: RunState): void {
  delete state.helperField;
}

/**
 * The line enemies see, front to back: frontline helpers, the real units (their own order), then the other ground
 * helpers. Flying helpers join only when nothing on the ground stands.
 */
function groundLine(content: Content, state: RunState, line: UnitState[]): Foe[] {
  const helpers = livingHelpers(state);
  const ground = helpers.filter((h) => !helperDef(content, h.helperId).flying);
  const front = ground.filter((h) => helperDef(content, h.helperId).frontline);
  const rear = ground.filter((h) => !helperDef(content, h.helperId).frontline);
  const all: Foe[] = [...front, ...line, ...rear];
  return all.length > 0 ? all : helpers;
}

/**
 * Whom a single-target enemy attack lands on with helpers about: a taunting unit first, else the back (flyers) or
 * front of the ground line. Without helpers this is exactly `enemyTarget`.
 */
export function enemyPick(content: Content, state: RunState, line: UnitState[], back: boolean, spendTaunt: boolean): Foe | undefined {
  if (livingHelpers(state).length === 0) return enemyTarget(line, back, spendTaunt);
  const taunting = line.find((unit) => unit.taunt > 0);
  if (taunting) return enemyTarget(line, back, spendTaunt);
  const pool = groundLine(content, state, line);
  return back ? pool[pool.length - 1] : pool[0];
}

/** Targets single-target enemy picks (most / least HP) may choose from: the ground line. */
export const singleTargetPool = (content: Content, state: RunState, line: UnitState[]): Foe[] => groundLine(content, state, line);

/** An enemy's hit on a helper: no armor, shield, gauge or thorns. A fallen helper's on-death effect waits for `resolveHelperDeaths`. */
export function hitHelper(content: Content, source: EnemyState, target: FieldHelper, raw: number, area: boolean, events: GameEvent[]): void {
  if (target.hp <= 0) return;
  const damage = Math.max(content.rules.minDamage, Math.round(raw));
  target.hp = Math.max(0, target.hp - damage);
  events.push({ type: 'UnitAttacked', side: 'enemy', source: source.uid, target: target.uid, damage, absorbed: 0, area });
  if (target.hp === 0) fallHelper(content, target, events);
}

function fallHelper(content: Content, helper: FieldHelper, events: GameEvent[]): void {
  events.push({ type: 'UnitDied', side: 'team', uid: helper.uid });
  helper.burstDue = helperDef(content, helper.helperId).onDeath !== undefined;
}

/** A helper's hit on an enemy, the plain-hit rules of a unit without gear: armor, enemy shield, elite thorns, the enemy gauge. */
function strikeEnemy(content: Content, state: RunState, helper: FieldHelper, def: HelperDef, target: EnemyState, raw: number, area: boolean, events: GameEvent[]): void {
  const crit = def.firstHitCrit && helper.hits === 0;
  helper.hits++;
  const full = Math.max(content.rules.minDamage, Math.round(crit ? raw * content.items.critMultiplier : raw) - target.armor);
  const absorbed = Math.min(target.shield ?? 0, full);
  if (absorbed > 0) target.shield = (target.shield ?? 0) - absorbed;
  const damage = capHit(content, target, mitigatedHit(content, state, target, full - absorbed, false, events), events);
  events.push(crit ? { type: 'UnitAttacked', side: 'team', source: helper.uid, target: target.uid, damage, absorbed, area, crit } : { type: 'UnitAttacked', side: 'team', source: helper.uid, target: target.uid, damage, absorbed, area });
  const dealt = Math.min(target.hp, damage);
  woundEnemy(content, state, target, damage, events);
  chargeEnemy(content, target, content.rules.skills.chargeOnHurt, events);
  const back = helper.hp > 0 ? Math.min(helper.hp, reflectedDamage(content, target, dealt, events)) : 0;
  if (back > 0 && helper.hp > 0) {
    helper.hp -= back;
    events.push({ type: 'ThornsDamage', source: target.uid, target: helper.uid, damage: back });
    if (helper.hp === 0) fallHelper(content, helper, events);
  }
}

/** The effects a helper uses in `round`: its special on every `special.every`-th round, its plain ones otherwise. */
export function helperEffectsFor(def: HelperDef, round: number): { effects: HelperDef['effects']; special: boolean } {
  if (def.special && round % def.special.every === 0) return { effects: def.special.effects, special: true };
  return { effects: def.effects, special: false };
}

/** One helper's round: its effects planned like a skill (targets first), then each one landing. */
function helperActs(content: Content, state: RunState, helper: FieldHelper, round: number, events: GameEvent[]): void {
  const foes = targetableEnemies(state);
  if (foes.length === 0 || helper.hp <= 0) return;
  const def = helperDef(content, helper.helperId);
  const { effects, special } = helperEffectsFor(def, round);
  const allies = formation(content, state);
  const weakest = (): UnitState | undefined => lowestBy(allies, (u) => u.hp / maxHp(content, state, u))[0];
  const plan = planTargets<Foe, EnemyState>(effects, helper, allies, foes, { front: () => foes[0], back: () => foes[foes.length - 1], weakest });
  if (special) events.push({ type: 'HelperSpecial', uid: helper.uid, helperId: helper.helperId, round });
  effects.forEach((effect, i) => {
    const targets = plan[i] ?? [];
    if (effect.kind === 'damage') {
      const raw = (helper.atk * effect.atkPct) / PERCENT;
      for (const target of targets) if (!isFieldHelper(target) && 'monsterId' in target && target.hp > 0) strikeEnemy(content, state, helper, def, target, raw, AREA_TARGETS.has(effect.target), events);
    } else if (effect.kind === 'poison') {
      for (const target of targets) if ('monsterId' in target) poisonEnemy(content, target, effect.stacks, events);
    } else if (effect.kind === 'shield') {
      shieldUnits(content, state, targets, effect.maxHpPct, events);
    } else {
      for (const target of targets) {
        if (!('unitId' in target) || target.hp <= 0) continue;
        const cap = maxHp(content, state, target);
        const amount = Math.min(cap - target.hp, Math.round((cap * effect.maxHpPct) / PERCENT));
        if (amount <= 0) continue;
        target.hp += amount;
        events.push({ type: 'UnitHealed', source: helper.uid, target: target.uid, amount });
      }
    }
  });
}

/** The unit shield mechanic: each living real unit reached gains a shield of `pct` of its max HP (helpers are never reached). */
function shieldUnits(content: Content, state: RunState, targets: Array<Foe | EnemyState>, pct: number, events: GameEvent[]): void {
  const units = targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0);
  if (units.length === 0) return;
  const amounts = units.map((unit) => ({ uid: unit.uid, amount: Math.round((maxHp(content, state, unit) * pct) / PERCENT) }));
  units.forEach((unit, i) => (unit.shield += amounts[i]?.amount ?? 0));
  events.push({ type: 'TeamShielded', amounts });
}

/**
 * Helpers act on the player's side after every real unit, in the order the run gained them (`state.helpers`).
 * Each acts once a round; a fallen one's on-death effect goes off right after the action that felled it.
 */
export function helpersTurn(content: Content, state: RunState, round: number, events: GameEvent[], rng: Rng): void {
  for (const helper of livingHelpers(state)) {
    helperActs(content, state, helper, round, events);
    resolveHelperDeaths(content, state, events, rng);
  }
}

/** On-death effects of helpers that fell since the last check: damage to one random living enemy (seeded rng). */
export function resolveHelperDeaths(content: Content, state: RunState, events: GameEvent[], rng: Rng): void {
  for (const helper of state.helperField ?? []) {
    if (!helper.burstDue) continue;
    helper.burstDue = false;
    const burst = helperDef(content, helper.helperId).onDeath;
    const foes = targetableEnemies(state);
    const target = foes[rng.int(0, foes.length - 1)];
    if (!burst || !target) continue;
    const def = helperDef(content, helper.helperId);
    strikeEnemy(content, state, helper, { ...def, firstHitCrit: false }, target, (helper.atk * burst.atkPct) / PERCENT, false, events);
  }
}

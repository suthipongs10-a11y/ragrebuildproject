import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import { chillEnemy } from './pathEffects';
import { gainGauge, pathTrigger } from './pathGauge';
import { heroPath, heroTrait } from './paths';
import type { ClassPathField } from './pathTypes';
import type { Rng } from './rng';
import { hitEnemy, poisonEnemy, teamAttack, woundEnemy } from './strike';
import { formation, maxHp } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/**
 * The knight's paths in a fight. Gatewarden: Intercept pips pull single-target monster attacks meant for an ally onto
 * the knight (Watchlight keeps one up each round, Kindled Guard softens them, The Last Gate takes every one for a few
 * rounds). Thornoath: Thorns repay direct hits, the Grudge Ledger stacks attack (pathWarrior.ts keeps the rally), and
 * the damage the knight takes is the debt its ultimate repays.
 */

const PERCENT = 100;
/** A status lands mid-round: the round it lands in counts on top (pathEffects.ts does the same). */
const LANDING_ROUND = 1;
/** Monster targets that reach one hero: their damage can be intercepted. */
const SINGLE = new Set(['foe_front', 'foe_back', 'foe_most_hp', 'foe_least_hp', 'foe_most_charge', 'foe_last', 'foe_most_atk', 'foe_other_atk']);

export const kwaField = (state: RunState): ClassPathField | undefined => state.pathField?.kwa;

function counter(content: Content, state: RunState, unit: UnitState, value: number, events: GameEvent[]): void {
  const path = heroPath(content, state, unit);
  if (path) events.push({ type: 'PathCounter', uid: unit.uid, pathId: path.id, counter: 'pips', value });
}

function setPips(content: Content, state: RunState, kwa: ClassPathField, unit: UnitState, pips: number, events: GameEvent[]): void {
  const guard = (kwa.guard[String(unit.uid)] ??= { pips: 0, chillPct: 0, chillRounds: 0 });
  const value = Math.min(content.paths.rules.maxPips, Math.max(0, pips));
  if (value === guard.pips) return;
  guard.pips = value;
  counter(content, state, unit, value, events);
}

/** Intercept {pips}: the caster holds that many more (guard_chill in the same cast arms them with a chill). */
export function layIntercept(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'intercept' }>, all: SkillEffect[], events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (!kwa || caster.hp <= 0) return;
  const chill = all.find((e): e is Extract<SkillEffect, { kind: 'guard_chill' }> => e.kind === 'guard_chill');
  setPips(content, state, kwa, caster, (kwa.guard[String(caster.uid)]?.pips ?? 0) + effect.pips, events);
  const guard = kwa.guard[String(caster.uid)];
  if (guard && chill) Object.assign(guard, { chillPct: chill.pct, chillRounds: chill.rounds });
}

/** The Last Gate: every single-target monster attack lands on the caster for `rounds`, `cutPct`% softer. */
export function layGate(state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'gate' }>, events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (!kwa || caster.hp <= 0) return;
  kwa.gate[String(caster.uid)] = { rounds: effect.rounds + LANDING_ROUND, cutPct: effect.cutPct };
  events.push({ type: 'PathStatusApplied', side: 'team', uid: caster.uid, status: 'guard', pct: effect.cutPct, rounds: effect.rounds, source: caster.uid });
}

/** Thorns on the caster: a recast keeps the higher % and the longer time, and every add-on any of them had. */
export function layThorns(state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'thorns' }>, power: number, events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (!kwa || caster.hp <= 0) return;
  const was = kwa.thorns[String(caster.uid)];
  const atkPct = effect.atkPct * power;
  kwa.thorns[String(caster.uid)] = {
    atkPct: Math.max(was?.atkPct ?? 0, atkPct),
    rounds: Math.max(was?.rounds ?? 0, effect.rounds + LANDING_ROUND),
    shielded: (was?.shielded ?? false) || effect.shielded === true,
    poison: Math.max(was?.poison ?? 0, effect.poison ?? 0),
    burn: (was?.burn ?? false) || effect.burn === true,
  };
  events.push({ type: 'PathStatusApplied', side: 'team', uid: caster.uid, status: 'thorns', pct: atkPct, rounds: effect.rounds, source: caster.uid });
}

/**
 * Whom a single-target monster attack meant for `target` lands on: a knight under The Last Gate takes it, else the
 * first knight with a pip spends one (never for an attack a taunt pulled). The Intercepted events go to `out`.
 */
export function interceptTarget(content: Content, state: RunState, attacker: EnemyState, target: UnitState, taunted: boolean, out: GameEvent[]): UnitState {
  const kwa = kwaField(state);
  if (!kwa) return target;
  const line = formation(content, state);
  if (kwa.gate[String(target.uid)] || (kwa.guard[String(target.uid)]?.pips ?? 0) > 0) return target;
  const gated = line.find((u) => u.uid !== target.uid && kwa.gate[String(u.uid)]);
  if (gated) {
    out.push({ type: 'Intercepted', uid: gated.uid, ally: target.uid, source: attacker.uid, pips: null });
    kwa.redirected = { uid: gated.uid, cutPct: 0 };
    return gated;
  }
  const knight = taunted ? undefined : line.find((u) => u.uid !== target.uid && (kwa.guard[String(u.uid)]?.pips ?? 0) > 0);
  const guard = knight ? kwa.guard[String(knight.uid)] : undefined;
  if (!knight || !guard) return target;
  setPips(content, state, kwa, knight, guard.pips - 1, out);
  out.push({ type: 'Intercepted', uid: knight.uid, ally: target.uid, source: attacker.uid, pips: guard.pips });
  kwa.redirected = { uid: knight.uid, cutPct: heroTrait(content, state, knight, 'guard_cut')?.cutPct ?? 0 };
  if (guard.chillPct > 0) chillEnemy(attacker, guard.chillPct, guard.chillRounds, knight.uid, out);
  pathTrigger(content, state, knight.uid, 'intercept', out);
  return knight;
}

/** A monster cast with single-target damage on a hero: the hero it reached may be swapped for a guarding knight. */
export function interceptPlan<T extends object>(content: Content, state: RunState, caster: EnemyState, effects: SkillEffect[], plan: T[][], taunted: boolean, out: GameEvent[]): void {
  if (!kwaField(state)) return;
  const single = effects.map((e) => 'target' in e && SINGLE.has(e.target));
  const hit = plan.find((targets, i) => {
    const kind = effects[i]?.kind;
    return single[i] && (kind === 'damage' || kind === 'blast') && targets.length === 1 && targets[0] !== undefined && 'unitId' in targets[0];
  });
  const victim = hit?.[0];
  if (!victim) return;
  const guard = interceptTarget(content, state, caster, victim as unknown as UnitState, taunted, out) as unknown as T;
  if (guard === victim) return;
  plan.forEach((targets, i) => {
    if (single[i] && targets.length === 1 && targets[0] === victim) plan[i] = [guard];
  });
}

/** How much softer (percent) a monster hit on this hero lands: The Last Gate, or an intercepted hit (Kindled Guard). */
export function hurtCut(state: RunState, target: UnitState): number {
  const kwa = kwaField(state);
  if (!kwa) return 0;
  const gate = kwa.gate[String(target.uid)]?.cutPct ?? 0;
  const redirected = kwa.redirected?.uid === target.uid ? kwa.redirected.cutPct : 0;
  return Math.max(gate, redirected);
}

/** Thorns: a direct hit on the hero (one its shield took whole only with `shielded`) costs the attacker, a few times a round. */
export function thornsBack(content: Content, state: RunState, kwa: ClassPathField, hero: UnitState, attacker: EnemyState, taken: number, events: GameEvent[]): void {
  const thorns = kwa.thorns[String(hero.uid)];
  if (!thorns || attacker.hp <= 0 || (taken <= 0 && !thorns.shielded)) return;
  const key = `${hero.uid}:${attacker.uid}`;
  if ((kwa.thornProcs[key] ?? 0) >= content.paths.rules.thornsPerRound) return;
  kwa.thornProcs[key] = (kwa.thornProcs[key] ?? 0) + 1;
  const raw = Math.round((teamAttack(content, state, hero) * thorns.atkPct) / PERCENT);
  let damage = Math.max(content.rules.minDamage, raw - (thorns.burn ? 0 : attacker.armor));
  if (!thorns.burn) {
    const absorbed = Math.min(attacker.shield ?? 0, damage);
    if (absorbed > 0) attacker.shield = (attacker.shield ?? 0) - absorbed;
    damage -= absorbed;
  }
  events.push({ type: 'ThornsDamage', source: hero.uid, target: attacker.uid, damage });
  woundEnemy(content, state, attacker, damage, events);
  if (thorns.poison > 0) poisonEnemy(content, attacker, thorns.poison, events);
}

/** Damage taken this fight (HP and shield); each `debtStepPct` share of max HP pays the 'debt' trigger once. */
export function bookDebt(content: Content, state: RunState, kwa: ClassPathField, hero: UnitState, amount: number, events: GameEvent[]): void {
  if (amount <= 0) return;
  const key = String(hero.uid);
  kwa.taken[key] = (kwa.taken[key] ?? 0) + amount;
  const step = (maxHp(content, state, hero) * content.paths.rules.debtStepPct) / PERCENT;
  const due = Math.floor((kwa.taken[key] ?? 0) / step);
  while ((kwa.debtPaid[key] ?? 0) < due) {
    kwa.debtPaid[key] = (kwa.debtPaid[key] ?? 0) + 1;
    pathTrigger(content, state, hero.uid, 'debt', events);
  }
}

/** Debt: each foe reached takes `pct`% of what the caster took this fight, at most `capAtkPct`% of its attack. */
export function repayDebt(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'debt' }>, foes: EnemyState[], events: GameEvent[], rng: Rng): void {
  const kwa = kwaField(state);
  const owed = ((kwa?.taken[String(caster.uid)] ?? 0) * effect.pct) / PERCENT;
  const raw = Math.min(owed, (teamAttack(content, state, caster) * effect.capAtkPct) / PERCENT);
  if (raw <= 0) return;
  for (const foe of foes) if (foe.hp > 0 && caster.hp > 0) hitEnemy(content, state, caster, foe, raw, true, events, rng, true);
}

/** A round opens: Watchlight tops every such knight's pips up to its floor. */
export function knightRoundStart(content: Content, state: RunState, kwa: ClassPathField, events: GameEvent[]): void {
  for (const unit of formation(content, state)) {
    const watch = heroTrait(content, state, unit, 'watchlight');
    if (watch && (kwa.guard[String(unit.uid)]?.pips ?? 0) < watch.floorPips) setPips(content, state, kwa, unit, watch.floorPips, events);
  }
}

/** A round ends: The Last Gate and Thorns have one round less, and thorn payouts start over. */
export function knightRoundEnd(kwa: ClassPathField, events: GameEvent[], final = false): void {
  kwa.thornProcs = {};
  for (const [status, table] of [['guard', kwa.gate], ['thorns', kwa.thorns]] as const) {
    for (const [key, entry] of Object.entries(table)) {
      if (!final && --entry.rounds > 0) continue;
      delete table[key];
      events.push({ type: 'PathStatusExpired', side: 'team', uid: Number(key), status });
    }
  }
}

/** Steady Footing pays: pips and skill charge as the fight opens. */
export function footing(content: Content, state: RunState, heroes: UnitState[], pips: number, events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (!kwa) return;
  for (const hero of heroes) setPips(content, state, kwa, hero, (kwa.guard[String(hero.uid)]?.pips ?? 0) + pips, events);
}

/** Blood Up on a gate fight: the ultimate gauge gets a head start. */
export function gateHeadStart(content: Content, state: RunState, heroes: UnitState[], pips: number, events: GameEvent[]): void {
  for (const hero of heroes) gainGauge(content, state, hero, pips, 'synergy', events);
}

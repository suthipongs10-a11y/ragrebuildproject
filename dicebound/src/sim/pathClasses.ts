import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import type { PathDef, PathSynergyDef } from '../data/pathSchema';
import { chargeUnit } from './charge';
import { bloom, briarPoison, briarTarget, fireCounterShots, queueCounterShot, venomStart } from './pathArcher';
import { bookDebt, footing, gateHeadStart, knightRoundEnd, knightRoundStart, kwaField, layGate, layIntercept, layThorns, repayDebt, thornsBack } from './pathKnight';
import { heroTrait } from './paths';
import { addRally, advanceFate, bloodiedSpin, isBloodied, leech, rallyFull, setFate, warriorHurt } from './pathWarrior';
import type { Rng } from './rng';
import { hitEnemy, targetableEnemies, teamAttack } from './strike';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/**
 * The knight, warrior and archer paths' hooks into the fight (battle.ts, strike.ts, teamEffects.ts, pathField.ts call
 * them). Each does nothing without a fight's path field, so a run without these paths plays exactly as before.
 */

const PERCENT = 100;

const foesOf = (targets: Array<UnitState | EnemyState>): EnemyState[] => targets.filter((t): t is EnemyState => 'monsterId' in t);

/** Lands one of the class path blocks; false for any other kind. `scale`: the dice synergy's damage scale. */
export function applyClassEffect(content: Content, state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, all: SkillEffect[], power: number, scale: number, events: GameEvent[], rng: Rng): boolean {
  switch (effect.kind) {
    case 'intercept':
      layIntercept(content, state, caster, effect, all, events);
      return true;
    case 'gate':
      layGate(state, caster, effect, events);
      return true;
    case 'thorns':
      layThorns(state, caster, effect, power, events);
      return true;
    case 'debt':
      repayDebt(content, state, caster, effect, foesOf(targets), events, rng);
      return true;
    case 'leech':
      leech(content, state, caster, effect, foesOf(targets).length, power, events);
      return true;
    case 'bloodied_spin':
      bloodiedSpin(content, state, caster, effect, foesOf(targets), power, scale, events, rng);
      return true;
    case 'fate_advance':
      advanceFate(content, state, caster, effect.steps, events);
      return true;
    case 'bloom':
      bloom(content, state, caster, effect, foesOf(targets), power, events);
      return true;
    case 'guard_chill':
    case 'fated_first':
      // Add-ons read by intercept and by the cast itself (pathCastMods).
      return true;
    default:
      return false;
  }
}

/** A monster hit on a hero landed (`taken` off HP, `absorbed` by its shield): thorns, rally, debt, Bloodied, Crosswind. */
export function pathOnHurt(content: Content, state: RunState, source: EnemyState, hero: UnitState, taken: number, absorbed: number, events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (!kwa) return;
  // A dead source is an explosion: not a direct attack.
  const direct = source.hp > 0;
  bookDebt(content, state, kwa, hero, taken + absorbed, events);
  warriorHurt(content, state, kwa, hero, direct, events);
  if (!direct) return;
  if (hero.hp > 0) thornsBack(content, state, kwa, hero, source, taken, events);
  if (taken + absorbed > 0) queueCounterShot(content, state, kwa, hero, source);
}

/** Whom a hero's plain attack goes for, when its path picks (Watchlight: the front flyer; Briar-Tipped: a marked foe). */
export function pathPlainTarget(content: Content, state: RunState, unit: UnitState): EnemyState | undefined {
  if (!kwaField(state)) return undefined;
  if (heroTrait(content, state, unit, 'watchlight')) return targetableEnemies(state).find((foe) => content.monsters[foe.monsterId]?.traits.includes('flying'));
  return briarTarget(content, state, unit);
}

/** After a hero's plain hit on `target`: Grudge spill at full stacks, a Bloodied cleave, a Briar poison. */
export function pathPlainFollowUp(content: Content, state: RunState, unit: UnitState, target: EnemyState, events: GameEvent[], rng: Rng): void {
  if (!kwaField(state) || unit.hp <= 0) return;
  briarPoison(content, state, unit, target, events);
  const foes = targetableEnemies(state);
  const grudge = heroTrait(content, state, unit, 'grudge');
  const next = foes.find((foe) => foe.uid !== target.uid);
  if (grudge && next && rallyFull(content, state, unit)) hitEnemy(content, state, unit, next, (teamAttack(content, state, unit) * grudge.spillPct) / PERCENT, false, events, rng);
  const fury = heroTrait(content, state, unit, 'fury');
  const rear = targetableEnemies(state).at(-1);
  if (fury && rear && rear.uid !== target.uid && unit.hp > 0 && isBloodied(content, state, unit)) hitEnemy(content, state, unit, rear, (teamAttack(content, state, unit) * fury.cleavePct) / PERCENT, false, events, rng);
}

/** A round opens (Watchlight pips). */
export function pathRoundStart(content: Content, state: RunState, events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (kwa) knightRoundStart(content, state, kwa, events);
}

/** A round ends: timed hero statuses tick, per-round limits start over, queued shots that never landed are dropped. */
export function classRoundEnd(state: RunState, events: GameEvent[], final = false): void {
  const kwa = kwaField(state);
  if (!kwa) return;
  knightRoundEnd(kwa, events, final);
  kwa.counters = [];
  kwa.counterQueue = [];
}

/** One monster's action: whatever it took in someone's place ends with it, and Crosswind answers after it. */
export function pathEnemyAction(content: Content, state: RunState, events: GameEvent[], rng: Rng, act: () => void): void {
  act();
  const kwa = kwaField(state);
  if (!kwa) return;
  kwa.redirected = null;
  fireCounterShots(content, state, events, rng);
}

type ClassSynergy = Extract<PathSynergyDef, { kind: 'footing' | 'grudge' | 'fate' | 'venom' | 'tailwind' }>;
const CLASS_SYNERGIES = new Set(['footing', 'grudge', 'fate', 'venom', 'tailwind']);
const isClassSynergy = (syn: PathSynergyDef): syn is ClassSynergy => CLASS_SYNERGIES.has(syn.kind);

/** The number a class synergy primes for the next fight, or undefined for the other kinds. */
export function classSynergyValue(syn: PathSynergyDef): number | undefined {
  if (!isClassSynergy(syn)) return undefined;
  switch (syn.kind) {
    case 'footing':
      return syn.pips;
    case 'grudge':
    case 'venom':
      return syn.stacks;
    case 'fate':
      return syn.dieFace;
    case 'tailwind':
      return syn.charge;
  }
}

/** A primed class synergy pays as the fight opens (the PathSynergy 'fired' event is pathField.ts's). */
export function classSynergyStart(content: Content, state: RunState, path: PathDef, heroes: UnitState[], value: number, gate: boolean, events: GameEvent[]): void {
  const syn = path.synergy;
  const kwa = kwaField(state);
  if (!isClassSynergy(syn) || !kwa) return;
  if (syn.kind === 'footing') {
    footing(content, state, heroes, value, events);
    for (const hero of heroes) chargeUnit(content, hero, syn.charge, events);
  } else if (syn.kind === 'grudge') {
    for (const hero of heroes) addRally(content, state, kwa, hero, value, events);
    if (gate && syn.gatePips !== undefined) gateHeadStart(content, state, heroes, syn.gatePips, events);
  } else if (syn.kind === 'fate') setFate(content, state, heroes, value, events);
  else if (syn.kind === 'venom') venomStart(content, state, value, events);
  else {
    for (const hero of heroes) chargeUnit(content, hero, value, events);
    kwa.tailwind.push(...heroes.map((h) => h.uid));
  }
}

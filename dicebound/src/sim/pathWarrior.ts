import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import { kwaField } from './pathKnight';
import { pathTrigger } from './pathGauge';
import { heroPath, heroTrait } from './paths';
import type { ClassPathField } from './pathTypes';
import type { Rng } from './rng';
import { hitEnemy, teamAttack } from './strike';
import { maxHp } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/**
 * Rally stacks (the knight's Grudge Ledger and the warrior's Bloodied Fury), the warrior's Bloodied state and its
 * Bloodroar blocks, and Fateblade's Fate Die: a counter from 1 that steps once per hero action that lands a hit; the
 * hit that brings it to its last face is a Fated Strike (harder, past armor) and the die starts over.
 */

const PERCENT = 100;

/** The rally trait of a hero (grudge or fury), if its class level opened it. */
function rallyTrait(content: Content, state: RunState, unit: UnitState): { atkPct: number; max: number } | undefined {
  return heroTrait(content, state, unit, 'grudge') ?? heroTrait(content, state, unit, 'fury');
}

/** Attack (percent) a hero's rally stacks add right now; stacks only count once the trait is open. */
export function rallyPct(content: Content, state: RunState, unit: UnitState): number {
  const stacks = kwaField(state)?.rally[String(unit.uid)] ?? 0;
  if (stacks <= 0) return 0;
  const trait = rallyTrait(content, state, unit);
  return trait ? Math.min(stacks, trait.max) * trait.atkPct : 0;
}

/** Adds rally stacks up to the trait's cap (no trait: nothing). */
export function addRally(content: Content, state: RunState, kwa: ClassPathField, unit: UnitState, stacks: number, events: GameEvent[]): void {
  const trait = rallyTrait(content, state, unit);
  const path = heroPath(content, state, unit);
  if (!trait || !path) return;
  const key = String(unit.uid);
  const value = Math.min(trait.max, (kwa.rally[key] ?? 0) + stacks);
  if (value === (kwa.rally[key] ?? 0)) return;
  kwa.rally[key] = value;
  events.push({ type: 'PathCounter', uid: unit.uid, pathId: path.id, counter: 'rally', value });
}

/** Grudge stacks at full (the knight's spill opens). */
export function rallyFull(content: Content, state: RunState, unit: UnitState): boolean {
  const trait = rallyTrait(content, state, unit);
  return trait !== undefined && (kwaField(state)?.rally[String(unit.uid)] ?? 0) >= trait.max;
}

export function isBloodied(content: Content, state: RunState, unit: UnitState): boolean {
  return unit.hp > 0 && unit.hp * PERCENT <= maxHp(content, state, unit) * content.paths.rules.bloodiedPct;
}

/** A hero was hurt: Fury stacks on any hit, Grudge on a direct one; the first Bloodied moment of a fight pays its pip. */
export function warriorHurt(content: Content, state: RunState, kwa: ClassPathField, hero: UnitState, direct: boolean, events: GameEvent[]): void {
  if (heroTrait(content, state, hero, 'fury') || (direct && heroTrait(content, state, hero, 'grudge'))) addRally(content, state, kwa, hero, 1, events);
  if (heroPath(content, state, hero)?.trigger === 'bloodied' && !kwa.bloodied.includes(hero.uid) && isBloodied(content, state, hero)) {
    kwa.bloodied.push(hero.uid);
    pathTrigger(content, state, hero.uid, 'bloodied', events);
  }
}

/** Leech: the caster heals `maxHpPct`% of its max HP for each foe the effect reached (up to `maxHits`). */
export function leech(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'leech' }>, reached: number, power: number, events: GameEvent[]): void {
  if (caster.hp <= 0 || reached <= 0) return;
  const cap = maxHp(content, state, caster);
  const amount = Math.min(cap - caster.hp, Math.round((cap * effect.maxHpPct * power * Math.min(reached, effect.maxHits)) / PERCENT));
  if (amount <= 0) return;
  caster.hp += amount;
  events.push({ type: 'UnitHealed', source: caster.uid, target: caster.uid, amount });
}

/** A second spin while the caster is Bloodied (checked as it lands). */
export function bloodiedSpin(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'bloodied_spin' }>, foes: EnemyState[], power: number, scale: number, events: GameEvent[], rng: Rng): void {
  if (!isBloodied(content, state, caster)) return;
  const raw = (teamAttack(content, state, caster) * effect.atkPct * power * scale) / PERCENT;
  for (const foe of foes) if (foe.hp > 0 && caster.hp > 0) hitEnemy(content, state, caster, foe, raw, true, events, rng, true);
}

function showFace(content: Content, state: RunState, kwa: ClassPathField, unit: UnitState, face: number, events: GameEvent[]): void {
  kwa.fate[String(unit.uid)] = face;
  const path = heroPath(content, state, unit);
  if (path) events.push({ type: 'PathCounter', uid: unit.uid, pathId: path.id, counter: 'fate', value: face });
}

/**
 * The Fate Die on a hero's hit: the multiplier (percent) of a Fated Strike, or 0. Only the first hit of an action
 * counts; the ultimate's hits are all Fated and leave the die alone; the mythic add-on makes a cast's first hit Fated
 * without moving it. A Fated Strike pays the 'fated' trigger (never the ultimate's own).
 */
export function fatedPct(content: Content, state: RunState, unit: UnitState, target: EnemyState, events: GameEvent[]): number {
  const kwa = kwaField(state);
  const die = kwa ? heroTrait(content, state, unit, 'fate_die') : undefined;
  const path = heroPath(content, state, unit);
  if (!kwa || !die || !path) return 0;
  const fated = (): number => {
    events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: die.id, targets: [target.uid], amount: die.multPct });
    return die.multPct;
  };
  if (kwa.forceFate === unit.uid) return fated();
  const action = state.pathField?.action;
  if (action?.uid === unit.uid) {
    if (action.fateCounted) return 0;
    action.fateCounted = true;
    if (action.sureFate) return fated();
  }
  const face = (kwa.fate[String(unit.uid)] ?? 1) + 1;
  if (face < die.sides) {
    showFace(content, state, kwa, unit, face, events);
    return 0;
  }
  showFace(content, state, kwa, unit, 1, events);
  pathTrigger(content, state, unit.uid, 'fated', events);
  return fated();
}

/** fate_advance: the die steps on, stopping one short of its last face (the next hit is the Fated one). */
export function advanceFate(content: Content, state: RunState, unit: UnitState, steps: number, events: GameEvent[]): void {
  const kwa = kwaField(state);
  const die = kwa ? heroTrait(content, state, unit, 'fate_die') : undefined;
  if (!kwa || !die) return;
  const face = Math.min(die.sides - 1, (kwa.fate[String(unit.uid)] ?? 1) + steps);
  if (face !== (kwa.fate[String(unit.uid)] ?? 1)) showFace(content, state, kwa, unit, face, events);
}

/** Rolled Six: the die starts the fight on `face`. */
export function setFate(content: Content, state: RunState, heroes: UnitState[], face: number, events: GameEvent[]): void {
  const kwa = kwaField(state);
  if (!kwa) return;
  for (const hero of heroes) if (heroTrait(content, state, hero, 'fate_die')) showFace(content, state, kwa, hero, face, events);
}

/** Runs a fated barrage: every hit of `unit` is Fated while it lasts. */
export function withForcedFate(state: RunState, unit: UnitState, fated: boolean, run: () => void): void {
  const kwa = kwaField(state);
  if (!kwa || !fated) return run();
  kwa.forceFate = unit.uid;
  run();
  kwa.forceFate = null;
}

import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import { kwaField } from './pathKnight';
import { pathTrigger } from './pathGauge';
import { heroPath, heroTrait } from './paths';
import type { ClassPathField } from './pathTypes';
import type { Rng } from './rng';
import { hitEnemy, livingEnemies, poisonEnemy, targetableEnemies, teamAttack, woundEnemy } from './strike';
import { unitDef } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/**
 * The archer's paths in a fight. Bramble: Briar-Tipped plain shots go for a marked foe and poison it; Bloom cashes
 * poison stacks in past armor. Gale: Crosswind shoots back at a monster that hurts a hero past the front row; the shot
 * waits until that monster's action is over (the battle loop has the rng then).
 */

const PERCENT = 100;

/** Bloom: each poisoned foe takes `atkPct`% attack per stack (up to `maxStacks`) past armor (a monster shield still soaks it). */
export function bloom(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'bloom' }>, foes: EnemyState[], power: number, events: GameEvent[]): void {
  const per = (teamAttack(content, state, caster) * effect.atkPct * power) / PERCENT;
  for (const foe of foes) {
    if (foe.hp <= 0 || foe.poison <= 0) continue;
    const stacks = Math.min(foe.poison, effect.maxStacks);
    const full = Math.max(content.rules.minDamage, Math.round(per * stacks));
    const absorbed = Math.min(foe.shield ?? 0, full);
    if (absorbed > 0) foe.shield = (foe.shield ?? 0) - absorbed;
    events.push({ type: 'PoisonBloomed', uid: foe.uid, source: caster.uid, stacks, damage: full - absorbed, absorbed });
    foe.poison = Math.floor((foe.poison * effect.keepPct) / PERCENT);
    woundEnemy(content, state, foe, full - absorbed, events);
  }
}

/** Briar-Tipped: a plain shot goes for the first marked foe in reach. */
export function briarTarget(content: Content, state: RunState, unit: UnitState): EnemyState | undefined {
  if (!heroTrait(content, state, unit, 'briar')) return undefined;
  return targetableEnemies(state).find((foe) => foe.mark !== undefined);
}

/** Briar-Tipped: each plain shot poisons its target. */
export function briarPoison(content: Content, state: RunState, unit: UnitState, target: EnemyState, events: GameEvent[]): void {
  const briar = heroTrait(content, state, unit, 'briar');
  const path = heroPath(content, state, unit);
  if (!briar || !path || target.hp <= 0) return;
  events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: briar.id, targets: [target.uid], amount: briar.poison });
  poisonEnemy(content, target, briar.poison, events);
}

/** A monster's direct hit landed on `hero`: if it stands past the front row, each Crosswind archer may answer (once a round). */
export function queueCounterShot(content: Content, state: RunState, kwa: ClassPathField, hero: UnitState, attacker: EnemyState): void {
  if (attacker.hp <= 0 || unitDef(content, hero).row < 1) return;
  for (const archer of state.team) {
    const wind = archer.hp > 0 ? heroTrait(content, state, archer, 'crosswind') : undefined;
    if (!wind || kwa.counters.filter((uid) => uid === archer.uid).length >= wind.perRound) continue;
    kwa.counters.push(archer.uid);
    kwa.counterQueue.push({ uid: archer.uid, target: attacker.uid });
  }
}

/** The shots Crosswind queued during a monster's action: each lands now if both ends still stand. */
export function fireCounterShots(content: Content, state: RunState, events: GameEvent[], rng: Rng): void {
  const kwa = kwaField(state);
  if (!kwa || kwa.counterQueue.length === 0) return;
  const queue = kwa.counterQueue;
  kwa.counterQueue = [];
  for (const { uid, target } of queue) {
    const archer = state.team.find((u) => u.uid === uid);
    const foe = targetableEnemies(state).find((e) => e.uid === target);
    const wind = archer && archer.hp > 0 ? heroTrait(content, state, archer, 'crosswind') : undefined;
    const path = archer ? heroPath(content, state, archer) : undefined;
    if (!archer || !foe || !wind || !path) continue;
    events.push({ type: 'PathTraitTriggered', uid, pathId: path.id, traitId: wind.id, targets: [foe.uid], amount: wind.atkPct });
    hitEnemy(content, state, archer, foe, (teamAttack(content, state, archer) * wind.atkPct) / PERCENT, false, events, rng);
    pathTrigger(content, state, uid, 'counter_shot', events);
  }
}

/** A poisoned monster died: every Bramble archer gains its pip. */
export function poisonedDeath(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  if (enemy.poison <= 0) return;
  for (const hero of state.team) if (hero.hp > 0 && heroPath(content, state, hero)?.trigger === 'poisoned_death') pathTrigger(content, state, hero.uid, 'poisoned_death', events);
}

/** The Snake Bites First: every foe starts the fight poisoned. */
export function venomStart(content: Content, state: RunState, stacks: number, events: GameEvent[]): void {
  for (const foe of livingEnemies(state)) poisonEnemy(content, foe, stacks, events);
}

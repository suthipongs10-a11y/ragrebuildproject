import type { Content } from '../data/content';
import type { EliteAffixDef } from '../data/eliteSchema';
import type { PeriodicDef } from '../data/mechanicSchema';
import { eliteLevel } from './eliteRoll';
import { gainDust } from './forge';
import { changeGold } from './instant';
import type { ElitePlan, EnemyState, GameEvent, RunState } from './types';

const PERCENT = 100;

/**
 * What an elite's affixes do in a fight (elites.json). Each hook returns nothing special for a plain monster,
 * so fights without elites play exactly as before.
 */

/** The affixes an enemy carries, in roll order. */
export function affixesOf(content: Content, enemy: EnemyState): EliteAffixDef[] {
  const out: EliteAffixDef[] = [];
  for (const id of enemy.affixes ?? []) {
    const affix = content.elites.affixes[id];
    if (affix) out.push(affix);
  }
  return out;
}

const share = (value: number, pct: number): number => Math.round((value * pct) / PERCENT);

/** Turns a freshly spawned enemy into the elite its plan names: the level's HP and attack bonus, then the tag. */
export function makeElite(content: Content, state: RunState, enemy: EnemyState, plan: ElitePlan, events: GameEvent[]): void {
  const level = eliteLevel(content, state);
  enemy.maxHp = Math.max(1, Math.round(enemy.maxHp * (1 + level.hpPct / PERCENT)));
  enemy.hp = enemy.maxHp;
  enemy.atk = Math.max(1, Math.round(enemy.atk * (1 + level.atkPct / PERCENT)));
  enemy.affixes = [...plan.affixes];
  if (plan.minion !== undefined) enemy.minion = plan.minion;
  events.push({ type: 'EliteAppeared', uid: enemy.uid, affixes: [...plan.affixes], hp: enemy.hp, atk: enemy.atk });
}

const triggered = (enemy: EnemyState, affix: EliteAffixDef): GameEvent => ({ type: 'EliteAffixTriggered', uid: enemy.uid, affix: affix.id });

/** The enrage an affix gives (berserk), if any, with the affix it came from. */
export function affixEnrage(content: Content, enemy: EnemyState): { affix: EliteAffixDef; rule: NonNullable<EliteAffixDef['enrage']> } | undefined {
  for (const affix of affixesOf(content, enemy)) if (affix.enrage) return { affix, rule: affix.enrage };
  return undefined;
}

/** The plain copies a splitting elite leaves on death: how many and at what share of their HP (0 copies = none). */
export function affixSplit(content: Content, enemy: EnemyState, events: GameEvent[]): { count: number; hpPct: number } {
  for (const affix of affixesOf(content, enemy)) {
    if (!affix.split) continue;
    events.push(triggered(enemy, affix));
    return affix.split;
  }
  return { count: 0, hpPct: 0 };
}

/** Damage a thorned elite sends back for a plain hit of `dealt` (0 for anyone else); announces it. */
export function reflectedDamage(content: Content, enemy: EnemyState, dealt: number, events: GameEvent[]): number {
  if (dealt <= 0) return 0;
  for (const affix of affixesOf(content, enemy)) {
    if (affix.reflectPct === undefined) continue;
    events.push(triggered(enemy, affix));
    return Math.max(1, share(dealt, affix.reflectPct));
  }
  return 0;
}

/** An ironbound elite takes no more than its cap from one hit; announces when the cap bit. */
export function capHit(content: Content, enemy: EnemyState, damage: number, events: GameEvent[]): number {
  for (const affix of affixesOf(content, enemy)) {
    if (affix.hitCapPct === undefined) continue;
    const cap = Math.max(1, share(enemy.maxHp, affix.hitCapPct));
    if (damage <= cap) return damage;
    events.push(triggered(enemy, affix));
    return cap;
  }
  return damage;
}

/** A vampiric elite heals for a share of the HP its hit took off a unit (what a shield soaked does not count). */
export function drainLife(content: Content, enemy: EnemyState, hpTaken: number, events: GameEvent[]): void {
  if (hpTaken <= 0 || enemy.hp <= 0) return;
  for (const affix of affixesOf(content, enemy)) {
    if (affix.lifestealPct === undefined) continue;
    const amount = Math.min(enemy.maxHp - enemy.hp, share(hpTaken, affix.lifestealPct));
    if (amount <= 0) return;
    events.push(triggered(enemy, affix));
    enemy.hp += amount;
    events.push({ type: 'EnemyHealed', source: enemy.uid, target: enemy.uid, amount });
    return;
  }
}

/** Periodic moves the elite's affixes add (a ward, a rally), with the affix each belongs to. */
export function affixMoves(content: Content, enemy: EnemyState): Array<{ affix: EliteAffixDef; move: PeriodicDef }> {
  return affixesOf(content, enemy).flatMap((affix) => (affix.periodic ?? []).map((move) => ({ affix, move })));
}

/** The summon rule an affix gives, if the elite has a minion to call. */
export function affixSummon(content: Content, enemy: EnemyState): { affix: EliteAffixDef; rule: NonNullable<EliteAffixDef['summon']>; minion: string } | undefined {
  if (enemy.minion === undefined) return undefined;
  for (const affix of affixesOf(content, enemy)) if (affix.summon) return { affix, rule: affix.summon, minion: enemy.minion };
  return undefined;
}

/**
 * An elite died: dust of its first affix's kind and a gold bonus, and the wave's clear will drop for sure
 * (see waveDrop). Only a death counts: a monster that flees pays nothing.
 */
export function eliteSlain(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  const first = affixesOf(content, enemy)[0];
  if (!first) return;
  const level = eliteLevel(content, state);
  events.push({ type: 'EliteSlain', uid: enemy.uid, affixes: [...(enemy.affixes ?? [])], dust: first.dust, amount: level.rewardDust, gold: level.rewardGold });
  gainDust(state, first.dust, level.rewardDust, 'elite', events);
  changeGold(content, state, level.rewardGold, 'kill', events);
  state.eliteSpoils = (state.eliteSpoils ?? 0) + 1;
}

import type { Content } from '../data/content';
import type { EliteTraitDef } from '../data/difficultySchema';
import { enemySkill } from './charge';
import { difficultyDef, runRule } from './difficulty';
import type { Rng } from './rng';
import type { EnemyState, GameEvent, RunState } from './types';

const PERCENT = 100;

/**
 * What a difficulty does to monsters: granted skills, smaller gauges, entry shields, elites and boss
 * second phases. Every piece is an existing battle primitive (shield, poison, enrage, summon, thorns).
 */

/** The elite trait an enemy carries, if any. */
export function eliteTrait(content: Content, enemy: EnemyState): EliteTraitDef | undefined {
  return enemy.elite ? content.difficulty.eliteTraits[enemy.elite] : undefined;
}

const share = (value: number, pct: number): number => Math.round((value * pct) / PERCENT);

/** Fills in what the run's level gives a freshly made enemy (before it reaches the field). Nothing at all on Normal. */
export function prepareEnemy(content: Content, state: RunState, enemy: EnemyState): void {
  const level = difficultyDef(content, state.difficulty);
  const granted = content.difficulty.grantedSkills[enemy.monsterId];
  if (level.grantSkills && granted !== undefined && content.monsters[enemy.monsterId]?.skill === undefined) enemy.skillRef = granted;
  const cut = runRule(content, state, 'enemyChargeCut');
  if (cut > 0) enemy.chargeCut = cut;
  const shield = share(enemy.maxHp, runRule(content, state, 'enemyShieldPct'));
  if (shield > 0) enemy.shield = shield;
}

/** Announces the entry shields of freshly spawned enemies (iron_shells), if any; call before elites are made. */
export function announceShields(enemies: EnemyState[], events: GameEvent[]): void {
  const amounts = enemies.flatMap((e) => ((e.shield ?? 0) > 0 ? [{ uid: e.uid, amount: e.shield ?? 0 }] : []));
  if (amounts.length > 0) events.push({ type: 'EnemyShielded', amounts });
}

/** Turns an enemy into an elite with `traitId`: the level's extra HP, the trait's entry shield, and the tag. */
export function makeElite(content: Content, state: RunState, enemy: EnemyState, traitId: string, events: GameEvent[]): void {
  const trait = content.difficulty.eliteTraits[traitId];
  if (!trait) throw new Error(`unknown elite trait "${traitId}"`);
  const bonus = difficultyDef(content, state.difficulty).elite?.hpPct ?? 0;
  enemy.maxHp = Math.max(1, Math.round(enemy.maxHp * (1 + bonus / PERCENT)));
  enemy.hp = enemy.maxHp;
  enemy.elite = traitId;
  const shield = trait.shieldPct === undefined ? 0 : share(enemy.maxHp, trait.shieldPct);
  if (shield > 0) enemy.shield = (enemy.shield ?? 0) + shield;
  events.push({ type: 'EliteAppeared', uid: enemy.uid, trait: traitId, hp: enemy.hp, shield });
}

/**
 * A fresh wave may carry one elite (rules.eliteChancePct), any of its monsters; an elite gate's lead may
 * carry a trait too (rules.gateEliteChancePct). Draws nothing when the chance is zero, so Normal's dice never move.
 */
export function maybeElite(content: Content, state: RunState, rng: Rng, events: GameEvent[], gate = false): void {
  const chance = runRule(content, state, gate ? 'gateEliteChancePct' : 'eliteChancePct');
  const traits = difficultyDef(content, state.difficulty).elite?.traits ?? [];
  if (chance <= 0 || traits.length === 0 || state.enemies.length === 0) return;
  if (rng.next() * PERCENT >= chance) return;
  const enemy = gate ? state.enemies[0] : state.enemies[rng.int(0, state.enemies.length - 1)];
  const traitId = traits[rng.int(0, traits.length - 1)];
  if (enemy && traitId) makeElite(content, state, enemy, traitId, events);
}

/** Poison stacks a monster's plain attack adds on top of its own: elite venom and the venom_tide modifier. */
export function extraPoison(content: Content, state: RunState, enemy: EnemyState): number {
  return (eliteTrait(content, enemy)?.poison ?? 0) + runRule(content, state, 'enemyPoisonOnHit');
}

/** Damage a thorned elite sends back for a hit of `dealt` (0 for anyone else). */
export function reflectedDamage(content: Content, enemy: EnemyState, dealt: number): number {
  const pct = eliteTrait(content, enemy)?.reflectPct;
  return pct === undefined || dealt <= 0 ? 0 : Math.max(1, share(dealt, pct));
}

/** A boss below its phase threshold (on a level with phases) swaps skill and shrinks its gauge, once. */
export function checkBossPhase(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  const phase = content.difficulty.bossPhases[enemy.monsterId];
  if (!phase || enemy.phase2 || enemy.hp <= 0 || !difficultyDef(content, state.difficulty).bossPhases) return;
  if (enemy.hp > (enemy.maxHp * phase.belowPct) / PERCENT) return;
  const skill = content.difficulty.skills[phase.skill];
  if (!skill) return;
  enemy.phase2 = true;
  enemy.skillRef = phase.skill;
  enemy.chargeCut = (enemy.chargeCut ?? 0) + phase.chargeCut;
  events.push({ type: 'BossPhaseShift', uid: enemy.uid, skillId: skill.id, charge: enemySkill(content, enemy)?.charge ?? skill.charge });
}

/** undying_bosses: a boss mends a share of its max HP as its turn begins. */
export function bossRegen(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  const pct = runRule(content, state, 'bossHealPct');
  if (pct <= 0 || enemy.hp <= 0 || enemy.hp >= enemy.maxHp || !content.monsters[enemy.monsterId]?.traits.includes('boss')) return;
  const amount = Math.min(enemy.maxHp - enemy.hp, share(enemy.maxHp, pct));
  if (amount <= 0) return;
  enemy.hp += amount;
  events.push({ type: 'EnemyHealed', source: enemy.uid, target: enemy.uid, amount });
}

import type { Content } from '../data/content';
import { enemySkill } from './charge';
import { difficultyDef, runRule } from './difficulty';
import type { EnemyState, GameEvent, RunState } from './types';

const PERCENT = 100;

/**
 * What a difficulty does to monsters: granted skills, smaller gauges, entry shields and boss second phases.
 * Elites live in eliteRoll.ts (who) and eliteAffixes.ts (what their affixes do).
 */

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

/** Announces the entry shields of freshly spawned enemies (iron_shells), if any. */
export function announceShields(enemies: EnemyState[], events: GameEvent[]): void {
  const amounts = enemies.flatMap((e) => ((e.shield ?? 0) > 0 ? [{ uid: e.uid, amount: e.shield ?? 0 }] : []));
  if (amounts.length > 0) events.push({ type: 'EnemyShielded', amounts });
}

/** Poison stacks a monster's plain attack adds on top of its own (the venom_tide modifier). */
export function extraPoison(content: Content, state: RunState): number {
  return runRule(content, state, 'enemyPoisonOnHit');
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

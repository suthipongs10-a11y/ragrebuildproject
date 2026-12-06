import type { Content } from '../data/content';
import type { DifficultyDef, DifficultyId, RunRuleKey } from '../data/difficultySchema';
import type { LapDef, ModKey, Rarity } from '../data/gameSchema';
import { mapLaps } from './maps';
import type { Rng } from './rng';
import type { RunRewardBreakdown, RunState } from './types';

/** The level's definition (difficulties.json). */
export function difficultyDef(content: Content, id: DifficultyId): DifficultyDef {
  return content.difficulty.levels[id];
}

/** The lap list a level plays (laps.json for Normal). */
export function lapsFor(content: Content, id: DifficultyId): LapDef[] {
  return content.difficulty.laps[id];
}

/** The lap list this run plays (its map's own, else its level's): use it instead of content.laps for lap counts, acts and backdrops. */
export function runLaps(content: Content, state: RunState): LapDef[] {
  return mapLaps(content, state.map) ?? lapsFor(content, state.difficulty);
}

/** Every level, easiest first. */
export function difficultyOrder(content: Content): DifficultyId[] {
  return Object.keys(content.difficulty.levels) as DifficultyId[];
}

/** What the profile needs to remember for unlocks: wins per level. */
export interface DifficultyProgress {
  difficultyWins: Partial<Record<DifficultyId, number>>;
}

/** Whether a level may be picked: it needs no unlock, or the level that opens it has been won at least once. */
export function difficultyUnlocked(content: Content, progress: DifficultyProgress, id: DifficultyId): boolean {
  const opener = difficultyDef(content, id).unlockedBy;
  return opener === null || (progress.difficultyWins[opener] ?? 0) > 0;
}

/** One passive bonus from the level and every rolled run modifier (summed into mods.mod). */
export function difficultyMod(content: Content, state: RunState, key: ModKey): number {
  let total = difficultyDef(content, state.difficulty).mods[key] ?? 0;
  for (const id of state.modifiers) total += content.difficulty.modifiers[id]?.mods[key] ?? 0;
  return total;
}

/** One run rule from the level and every rolled run modifier; 0 when nothing sets it. */
export function runRule(content: Content, state: RunState, key: RunRuleKey): number {
  let total = difficultyDef(content, state.difficulty).rules[key] ?? 0;
  for (const id of state.modifiers) total += content.difficulty.modifiers[id]?.rules[key] ?? 0;
  return total;
}

/** Rolls the level's run modifiers: a count in [min, max], then that many distinct ids. No draw at all when the level has none. */
export function rollModifiers(content: Content, id: DifficultyId, rng: Rng): string[] {
  const [min, max] = difficultyDef(content, id).modifierCount;
  if (max <= 0) return [];
  const pool = Object.keys(content.difficulty.modifiers);
  const count = rng.int(min, max);
  const out: string[] = [];
  while (out.length < count && pool.length > 0) out.push(...pool.splice(rng.int(0, pool.length - 1), 1));
  return out;
}

/** Item rarity weights by source stars for this run's level. */
export function dropWeights(content: Content, state: RunState): Array<Record<Rarity, number>> {
  return difficultyDef(content, state.difficulty).dropWeightsByStars ?? content.items.drops.weightsByStars;
}

/** Laps whose won gate is followed by a charm offer, at this run's level. */
export function charmLaps(content: Content, state: RunState): number[] {
  return difficultyDef(content, state.difficulty).charmAfterGateLaps ?? content.charmOffer.afterGateLaps;
}

export interface RunReward {
  shards: number;
  breakdown: RunRewardBreakdown;
}

/** The currency a run banks when it ends on `lap` (a won run cleared every lap; a lost one, the laps before). */
export function runShards(content: Content, id: DifficultyId, won: boolean, lap: number): RunReward {
  const { perLap, winBonus } = content.difficulty.shards;
  const multiplier = difficultyDef(content, id).shardMultiplier;
  const laps = won ? lapsFor(content, id).length : Math.max(0, lap - 1);
  const bonus = won ? winBonus : 0;
  return { shards: Math.round((laps * perLap + bonus) * multiplier), breakdown: { laps, perLap, winBonus: bonus, multiplier } };
}

/** runShards for a finished run. */
export function runReward(content: Content, state: RunState): RunReward {
  return runShards(content, state.difficulty, state.result === 'won', state.lap);
}

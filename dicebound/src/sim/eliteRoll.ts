import type { Content } from '../data/content';
import type { AffixClash, EliteAffixDef, EliteLevelDef } from '../data/eliteSchema';
import type { MonsterDef } from '../data/gameSchema';
import { runLaps, runRule } from './difficulty';
import type { Rng } from './rng';
import type { ElitePlan, RunState } from './types';

const PERCENT = 100;

/**
 * When a regular wave carries elites, which of its monsters, and with which affixes (elites.json). The roll
 * happens as the wave is announced, so the NEXT WAVE panel shows the elites before they spawn. No rng is drawn
 * while the chance is zero or the wave has no monster that may be elite: runs without elites play as before.
 */

export const eliteLevel = (content: Content, state: RunState): EliteLevelDef => content.elites.levels[state.difficulty];

/** Chance (percent) that a regular wave drawn now carries an elite: 0 before the level's first elite lap. */
export function eliteChance(content: Content, state: RunState): number {
  const level = eliteLevel(content, state);
  if (state.lap < level.fromLap) return 0;
  const base = Math.min(level.maxChancePct, level.chancePct + level.perLapPct * (state.lap - level.fromLap));
  return base <= 0 ? 0 : Math.min(PERCENT, base + runRule(content, state, 'eliteChancePct'));
}

/** How many affixes an elite rolled on `lap` carries (the last step of the level that has begun). */
export function affixCount(level: EliteLevelDef, lap: number): number {
  return level.affixes.reduce((count, step) => (lap >= step.fromLap ? step.count : count), 0);
}

/** Bosses, gate leaders, pillars and fleeing thieves never come as elites (nor do monsters not in the table). */
export function canBeElite(content: Content, def: MonsterDef | undefined): def is MonsterDef {
  if (!def) return false;
  const { excludeTraits, excludeMechanics } = content.elites;
  if (def.traits.some((trait) => excludeTraits.includes(trait))) return false;
  return !excludeMechanics.some((mechanic) => def.mechanics?.[mechanic] !== undefined);
}

/** What a base monster already does that an affix may clash with. */
export function monsterClashes(def: MonsterDef): Set<AffixClash> {
  const moves = [...(def.skill?.effects ?? []), ...(def.mechanics?.periodic ?? []).flatMap((move) => move.effects)];
  const out = new Set<AffixClash>();
  if (def.summon || moves.some((effect) => effect.kind === 'summon')) out.add('summon');
  if ((def.onDeath?.spawn?.length ?? 0) > 0 || def.onDeath?.explode !== undefined) out.add('onDeath');
  if (def.enrage) out.add('enrage');
  if (def.healAllies !== undefined || moves.some((effect) => effect.kind === 'heal')) out.add('healer');
  return out;
}

/** The weakest monster of this lap's wave pool that is weaker than `def` and does nothing on death or by summoning. */
export function minionFor(content: Content, state: RunState, def: MonsterDef): string | undefined {
  const lap = runLaps(content, state)[state.lap - 1];
  const pool = lap ? content.wavePools[lap.wavePool] : undefined;
  const ids = [...new Set((pool?.waves ?? []).flat())].sort();
  let best: MonsterDef | undefined;
  for (const id of ids) {
    const m = content.monsters[id];
    if (!canBeElite(content, m) || m.hp >= def.hp) continue;
    const clash = monsterClashes(m);
    if (clash.has('summon') || clash.has('onDeath')) continue;
    if (!best || m.hp < best.hp) best = m;
  }
  return best?.id;
}

/** One pick by weight (a single rng draw). */
function weighted(options: EliteAffixDef[], rng: Rng): EliteAffixDef | undefined {
  const total = options.reduce((sum, a) => sum + a.weight, 0);
  let roll = rng.next() * total;
  for (const option of options) {
    roll -= option.weight;
    if (roll < 0) return option;
  }
  return options[options.length - 1];
}

/** The affixes `monsterId` comes with (never two of one tag, none that clash with what it already does), or null. */
function planElite(content: Content, state: RunState, monsterId: string, index: number, count: number, rng: Rng): ElitePlan | null {
  const def = content.monsters[monsterId];
  if (!def) return null;
  const clash = monsterClashes(def);
  const minion = minionFor(content, state, def);
  const chosen: EliteAffixDef[] = [];
  for (let i = 0; i < count; i++) {
    const options = Object.values(content.elites.affixes).filter(
      (affix) => !affix.clashes.some((c) => clash.has(c)) && !chosen.some((taken) => taken.tag === affix.tag) && (affix.summon === undefined || minion !== undefined),
    );
    const pick = options.length > 0 ? weighted(options, rng) : undefined;
    if (!pick) break;
    chosen.push(pick);
  }
  if (chosen.length === 0) return null;
  const plan: ElitePlan = { index, affixes: chosen.map((a) => a.id) };
  if (minion !== undefined && chosen.some((a) => a.summon)) plan.minion = minion;
  return plan;
}

/** The elites of a freshly drawn regular wave: each one up to the level's cap takes the chance again. */
export function rollElites(content: Content, state: RunState, wave: string[], rng: Rng): ElitePlan[] {
  const chance = eliteChance(content, state);
  const open = wave.flatMap((monsterId, i) => (canBeElite(content, content.monsters[monsterId]) ? [i] : []));
  if (chance <= 0 || open.length === 0) return [];
  const level = eliteLevel(content, state);
  const plans: ElitePlan[] = [];
  while (plans.length < level.maxPerWave && open.length > 0) {
    if (rng.next() * PERCENT >= chance) break;
    const index = open.splice(rng.int(0, open.length - 1), 1)[0];
    const monsterId = index === undefined ? undefined : wave[index];
    if (index === undefined || monsterId === undefined) break;
    const plan = planElite(content, state, monsterId, index, affixCount(level, state.lap), rng);
    if (plan) plans.push(plan);
  }
  return plans.sort((a, b) => a.index - b.index);
}

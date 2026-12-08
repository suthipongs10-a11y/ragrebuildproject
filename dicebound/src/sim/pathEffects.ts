import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import { chargeUnit, enemySkill, unitSkill } from './charge';
import type { Rng } from './rng';
import { applyClassEffect } from './pathClasses';
import { withForcedFate } from './pathWarrior';
import { hitEnemy, targetableEnemies, teamAttack, woundEnemy } from './strike';
import { formation, maxHp } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/**
 * The hero blocks of the skill paths (skillSchema.ts heroEffects) and the statuses they leave on monsters. Every
 * status here is only ever laid by a path skill, trait or ultimate, so a run without paths never meets any of it.
 */

const PERCENT = 100;
/** A status lands mid-round: the round it lands in is counted on top of the rounds it lasts (as monster chill does). */
const LANDING_ROUND = 1;

/** What a dice synergy does to one cast: damage times `damageScale`, brands `brandExtra` rounds longer. */
export interface CastMods {
  damageScale: number;
  brandExtra: number;
}
export const PLAIN_CAST: CastMods = { damageScale: 1, brandExtra: 0 };

/** Bosses and elites (a trait, or elite affixes) take the softer side of every path status. */
export function isBossOrElite(content: Content, enemy: EnemyState): boolean {
  const traits = content.monsters[enemy.monsterId]?.traits ?? [];
  return traits.includes('boss') || traits.includes('elite') || (enemy.affixes?.length ?? 0) > 0;
}

const living = (targets: Array<UnitState | EnemyState>): EnemyState[] => targets.filter((t): t is EnemyState => 'monsterId' in t && t.hp > 0);

/** A team hit as a skill (area): the crit chance of the cast in progress comes from state.pathField.castCrit. */
function strike(content: Content, state: RunState, caster: UnitState, target: EnemyState, raw: number, events: GameEvent[], rng: Rng): boolean {
  return hitEnemy(content, state, caster, target, raw, true, events, rng, true);
}

/** Lands one hero block on its targets. Damage, heal, shield, cleanse and taunt stay in skills.ts. */
export function applyHeroEffect(content: Content, state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, all: SkillEffect[], power: number, mods: CastMods, events: GameEvent[], rng: Rng): void {
  switch (effect.kind) {
    case 'scorch':
      for (const enemy of living(targets)) scorch(enemy, effect.pct * power, effect.rounds, caster.uid, events);
      return;
    case 'chill':
      for (const enemy of living(targets)) chillEnemy(enemy, isBossOrElite(content, enemy) ? (('bossPct' in effect ? effect.bossPct : undefined) ?? effect.pct) : effect.pct, effect.rounds, caster.uid, events);
      return;
    case 'mark':
      for (const enemy of living(targets)) {
        enemy.mark = { pct: Math.max(enemy.mark?.pct ?? 0, effect.pct), rounds: Math.max(enemy.mark?.rounds ?? 0, effect.rounds + LANDING_ROUND) };
        events.push({ type: 'PathStatusApplied', side: 'enemy', uid: enemy.uid, status: 'mark', pct: effect.pct, rounds: effect.rounds, source: caster.uid });
      }
      return;
    case 'brand':
      for (const enemy of living(targets)) brandEnemy(content, enemy, effect.rounds + mods.brandExtra, caster.uid, events);
      return;
    case 'burn': {
      const bossPct = 'bossMaxHpPct' in effect ? effect.bossMaxHpPct : undefined;
      for (const enemy of living(targets)) burnEnemy(content, state, enemy, isBossOrElite(content, enemy) ? (bossPct ?? effect.maxHpPct) : effect.maxHpPct, 'burn', events);
      return;
    }
    case 'drain_charge': {
      const bossCharge = 'bossCharge' in effect ? effect.bossCharge : undefined;
      const bossPct = 'bossPct' in effect ? effect.bossPct : undefined;
      for (const enemy of living(targets)) {
        // A boss or elite only loses the stated part (a fixed amount, or a share of what it holds); others lose it all.
        const part = bossCharge ?? (bossPct === undefined ? enemy.charge : Math.floor((enemy.charge * bossPct) / PERCENT));
        drain(content, enemy, isBossOrElite(content, enemy) ? part : enemy.charge, events);
      }
      return;
    }
    case 'freeze':
      for (const enemy of living(targets)) freeze(content, enemy, effect, caster.uid, events);
      return;
    case 'surge':
      for (const unit of targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0)) {
        const pct = effect.atkPct * power;
        unit.surge = { pct: Math.max(unit.surge?.pct ?? 0, pct), rounds: Math.max(unit.surge?.rounds ?? 0, effect.rounds + LANDING_ROUND) };
        events.push({ type: 'PathStatusApplied', side: 'team', uid: unit.uid, status: 'surge', pct, rounds: effect.rounds, source: caster.uid });
      }
      return;
    case 'bolt':
      bolt(content, state, caster, effect, all, power * mods.damageScale, events, rng);
      return;
    case 'barrage':
      barrage(content, state, caster, effect, power * mods.damageScale, events, rng);
      return;
    default:
      // The knight, warrior and archer blocks; bolt_jumps / bolt_charge are read by the bolt itself.
      applyClassEffect(content, state, caster, effect, targets, all, power, mods.damageScale, events, rng);
      return;
  }
}

/** Scorch keeps the higher % and the longer time; it ticks in pathRoundEnd. */
export function scorch(enemy: EnemyState, pct: number, rounds: number, source: number, events: GameEvent[], from?: number): void {
  if (enemy.hp <= 0) return;
  enemy.scorch = { pct: Math.max(enemy.scorch?.pct ?? 0, pct), rounds: Math.max(enemy.scorch?.rounds ?? 0, rounds), source };
  events.push({ type: 'PathStatusApplied', side: 'enemy', uid: enemy.uid, status: 'scorch', pct, rounds, source, ...(from === undefined ? {} : { from }) });
}

/** Chill on a monster: its gauge fills `pct`% slower; refreshed to the stronger, never stacked. */
export function chillEnemy(enemy: EnemyState, pct: number, rounds: number, source: number, events: GameEvent[]): void {
  enemy.chill = { pct: Math.max(enemy.chill?.pct ?? 0, pct), rounds: Math.max(enemy.chill?.rounds ?? 0, rounds + LANDING_ROUND), carry: enemy.chill?.carry ?? 0 };
  events.push({ type: 'PathStatusApplied', side: 'enemy', uid: enemy.uid, status: 'chill', pct, rounds, source });
}

export function brandEnemy(content: Content, enemy: EnemyState, rounds: number, source: number, events: GameEvent[]): void {
  const capped = Math.min(content.paths.rules.brand.maxRounds, rounds);
  enemy.brand = { rounds: Math.max(enemy.brand?.rounds ?? 0, capped + LANDING_ROUND), source };
  events.push({ type: 'PathStatusApplied', side: 'enemy', uid: enemy.uid, status: 'brand', pct: 0, rounds: capped, source });
}

/** Armor- and shield-free damage worth `pct`% of the monster's max HP (at least 1). */
export function burnEnemy(content: Content, state: RunState, enemy: EnemyState, pct: number, cause: 'burn' | 'hearthbrand', events: GameEvent[]): number {
  if (enemy.hp <= 0) return 0;
  const damage = Math.min(enemy.hp, Math.max(1, Math.round((enemy.maxHp * pct) / PERCENT)));
  events.push({ type: 'EnemyBurned', uid: enemy.uid, damage, cause });
  woundEnemy(content, state, enemy, damage, events);
  return damage;
}

/** Takes `amount` charge off a monster's skill gauge (monsters without a skill have none). */
function drain(content: Content, enemy: EnemyState, amount: number, events: GameEvent[]): void {
  const max = enemySkill(content, enemy)?.charge;
  if (max === undefined || enemy.charge <= 0 || amount <= 0) return;
  const before = enemy.charge;
  enemy.charge = Math.max(0, before - amount);
  events.push({ type: 'ChargeDrained', uid: enemy.uid, before, after: enemy.charge });
  events.push({ type: 'UnitCharge', side: 'enemy', uid: enemy.uid, charge: enemy.charge, max });
}

/** Frozen, or on a boss or elite the effect's stand-in (a drain, a chill). A monster just thawed is immune for a while. */
function freeze(content: Content, enemy: EnemyState, effect: Extract<SkillEffect, { kind: 'freeze' }>, source: number, events: GameEvent[]): void {
  if (isBossOrElite(content, enemy)) {
    if (effect.bossDrain !== undefined) drain(content, enemy, effect.bossDrain, events);
    if (effect.bossChill) chillEnemy(enemy, effect.bossChill.pct, effect.bossChill.rounds, source, events);
    return;
  }
  if (enemy.frozen || (enemy.freezeImmune ?? 0) > 0) return;
  enemy.frozen = { source };
  events.push({ type: 'PathStatusApplied', side: 'enemy', uid: enemy.uid, status: 'frozen', pct: content.paths.rules.frozen.shatterPct, rounds: 1, source });
}

/** A heal on a monster: as usual, unless it is branded, when the heal hurts it instead (a boss: only a share of it). */
export function mendEnemy(content: Content, state: RunState, source: EnemyState, target: EnemyState, amount: number, events: GameEvent[]): void {
  if (!target.brand) {
    target.hp += amount;
    events.push({ type: 'EnemyHealed', source: source.uid, target: target.uid, amount });
    return;
  }
  const share = isBossOrElite(content, target) ? content.paths.rules.brand.bossInvertPct : PERCENT;
  const damage = Math.round((amount * share) / PERCENT);
  events.push({ type: 'BrandInverted', uid: target.uid, heal: amount, damage });
  if (damage > 0) woundEnemy(content, state, target, damage, events);
}

/** Jumps from the front across distinct foes; each hit may crit (a crit forks a free arc and may charge an ally). */
function bolt(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'bolt' }>, all: SkillEffect[], power: number, events: GameEvent[], rng: Rng): void {
  const jumps = effect.jumps + all.reduce((sum, e) => sum + (e.kind === 'bolt_jumps' ? e.jumps : 0), 0);
  const charger = all.find((e): e is Extract<SkillEffect, { kind: 'bolt_charge' }> => e.kind === 'bolt_charge');
  const raw = (teamAttack(content, state, caster) * effect.atkPct * power) / PERCENT;
  let charged = 0;
  withCastCrit(state, caster.uid, effect.critPct, () => {
    for (const foe of targetableEnemies(state).slice(0, jumps)) {
      if (foe.hp <= 0 || caster.hp <= 0) continue;
      if (!strike(content, state, caster, foe, raw, events, rng)) continue;
      if (effect.forkAtkPct !== undefined) fork(content, state, caster, (teamAttack(content, state, caster) * effect.forkAtkPct * power) / PERCENT, events, rng);
      if (charger && charged < charger.max) charged += chargeFullest(content, state, caster, charger.perCrit, events);
    }
  });
}

function fork(content: Content, state: RunState, caster: UnitState, raw: number, events: GameEvent[], rng: Rng): void {
  const target = targetableEnemies(state).reduce<EnemyState | undefined>((low, e) => (low === undefined || e.hp < low.hp ? e : low), undefined);
  const field = state.pathField;
  if (!target || !field) return;
  field.noCrit = true;
  strike(content, state, caster, target, raw, events, rng);
  field.noCrit = false;
}

/** Charge for the ally (not the caster) with the fullest gauge that is not full yet. Returns 1 when one got it. */
function chargeFullest(content: Content, state: RunState, caster: UnitState, amount: number, events: GameEvent[]): number {
  const open = formation(content, state).filter((u) => u.uid !== caster.uid && u.charge < (unitSkill(content, u)?.charge ?? 0));
  const ally = open.reduce<UnitState | undefined>((best, u) => (best === undefined || u.charge > best.charge ? u : best), undefined);
  if (!ally) return 0;
  chargeUnit(content, ally, amount, events);
  return 1;
}

/** `hits` hits: down the line (extras on the toughest foe), or at random foes never twice running (alone: at loneFoePct). */
function barrage(content: Content, state: RunState, caster: UnitState, effect: Extract<SkillEffect, { kind: 'barrage' }>, power: number, events: GameEvent[], rng: Rng): void {
  const raw = (teamAttack(content, state, caster) * effect.atkPct * power) / PERCENT;
  const line = targetableEnemies(state);
  let last: number | null = null;
  withCastCrit(state, caster.uid, effect.critPct ?? 0, () => withForcedFate(state, caster, effect.fated === true, () => {
    for (let i = 0; i < effect.hits && caster.hp > 0; i++) {
      const pool = targetableEnemies(state);
      if (pool.length === 0) return;
      let target: EnemyState | undefined;
      let hit = raw;
      const next = line[i];
      if (effect.pick === 'top') target = pool.reduce((top, e) => (e.hp > top.hp ? e : top));
      else if (effect.pick === 'line') target = next && next.hp > 0 ? next : pool.reduce((top, e) => (e.hp > top.hp ? e : top));
      else if (pool.length === 1) {
        target = pool[0];
        hit = (raw * (effect.loneFoePct ?? PERCENT)) / PERCENT;
      } else {
        const choices = pool.filter((e) => e.uid !== last);
        target = choices[rng.int(0, choices.length - 1)];
      }
      if (!target) return;
      last = target.uid;
      strike(content, state, caster, target, hit, events, rng);
    }
  }));
}

function withCastCrit(state: RunState, uid: number, pct: number, run: () => void): void {
  const field = state.pathField;
  if (field) field.castCrit = { uid, pct };
  run();
  if (field) field.castCrit = null;
}

/** Shields from a path never take a hero past the cap (a share of its max HP). */
export function pathShield(content: Content, state: RunState, unit: UnitState, amount: number): number {
  const cap = Math.round((maxHp(content, state, unit) * content.paths.rules.shieldCapPct) / PERCENT);
  return Math.max(0, Math.min(amount, cap - unit.shield));
}

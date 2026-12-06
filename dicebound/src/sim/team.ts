import type { Content } from '../data/content';
import { RARITIES, type Rarity, type UnitDef } from '../data/gameSchema';
import { mod, scaled } from './mods';
import type { GameEvent, RunState, UnitState } from './types';

export function unitDef(content: Content, unit: UnitState): UnitDef {
  const def = content.units[unit.unitId];
  if (!def) throw new Error(`unknown unit "${unit.unitId}"`);
  return def;
}

export function tierStats(content: Content, unit: UnitState): UnitDef['tiers'][number] {
  const stats = unitDef(content, unit).tiers[unit.tier - 1];
  if (!stats) throw new Error(`unit "${unit.unitId}" has no tier ${unit.tier}`);
  return stats;
}

export function maxHp(content: Content, state: RunState, unit: UnitState): number {
  const base = scaled(tierStats(content, unit).hp, content.rules.rarity.bonus[unit.rarity].hpPct);
  return Math.round(scaled(base, mod(content, state, 'teamHpPct')));
}

/** Attack before team buffs and crits: the tier's attack raised by the unit's rarity. */
export function unitAtk(content: Content, unit: UnitState): number {
  return scaled(tierStats(content, unit).atk, content.rules.rarity.bonus[unit.rarity].atkPct);
}

/** What an omen of `omen` makes of a unit that is `current`: the higher of the two, or the awakened level when they meet at its gate. */
export function grantedRarity(content: Content, current: Rarity, omen: Rarity): Rarity {
  const { from, to } = content.rules.rarity.awaken;
  if (current === from && omen === from) return to;
  return RARITIES.indexOf(omen) > RARITIES.indexOf(current) ? omen : current;
}

/** Applies an omen to a unit; a living unit gains the added max HP. */
export function raiseRarity(content: Content, state: RunState, unit: UnitState, omen: Rarity, events: GameEvent[]): void {
  const rarity = grantedRarity(content, unit.rarity, omen);
  if (rarity === unit.rarity) return;
  const awakened = rarity === content.rules.rarity.awaken.to;
  const before = maxHp(content, state, unit);
  unit.rarity = rarity;
  if (unit.hp > 0) unit.hp += maxHp(content, state, unit) - before;
  events.push({ type: 'UnitRarityUp', uid: unit.uid, rarity, awakened });
}

export function tierForXp(content: Content, xp: number): number {
  let tier = 1;
  content.rules.unitXpForTier.forEach((needed, i) => {
    if (xp >= needed) tier = i + 1;
  });
  return tier;
}

/** Living units, front row first. */
export function formation(content: Content, state: RunState): UnitState[] {
  return state.team
    .filter((unit) => unit.hp > 0)
    .sort((a, b) => unitDef(content, a).row - unitDef(content, b).row || a.uid - b.uid);
}

/** Adds XP to one unit and promotes it when it crosses a tier threshold. */
export function addXp(content: Content, state: RunState, unit: UnitState, xp: number, events: GameEvent[]): void {
  const maxTier = content.rules.unitXpForTier.length;
  if (xp <= 0 || unit.tier >= maxTier) return;
  const before = maxHp(content, state, unit);
  unit.xp += xp;
  events.push({ type: 'UnitXpGained', uid: unit.uid, xp });
  const tier = tierForXp(content, unit.xp);
  if (tier > unit.tier) {
    unit.tier = tier;
    // A tier-up keeps damage taken but grants the extra max HP.
    if (unit.hp > 0) unit.hp += maxHp(content, state, unit) - before;
    events.push({ type: 'UnitTierUp', uid: unit.uid, tier });
  }
}

export function recruit(content: Content, state: RunState, unitId: string, events: GameEvent[]): UnitState | null {
  if (state.team.length >= content.rules.teamMax) return null;
  const unit: UnitState = { uid: state.nextUid++, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: RARITIES[0], charge: 0, taunt: 0 };
  state.team.push(unit);
  unit.hp = maxHp(content, state, unit);
  events.push({ type: 'UnitRecruited', uid: unit.uid, unitId, hp: unit.hp });
  return unit;
}

/**
 * Who takes a recruit tile of this class: a fallen unit (which stands back up), else the weakest
 * that can still grow, else 'recruit' if there is room, else nobody. Shared with the omen preview.
 */
export function tileTaker(content: Content, state: RunState, unitId: string): UnitState | 'recruit' | null {
  const maxTier = content.rules.unitXpForTier.length;
  const mine = state.team.filter((u) => u.unitId === unitId).sort((a, b) => a.xp - b.xp || a.uid - b.uid);
  const fallen = mine.find((u) => u.hp <= 0);
  if (fallen) return fallen;
  const growable = mine.find((u) => u.tier < maxTier);
  if (growable) return growable;
  return state.team.length < content.rules.teamMax ? 'recruit' : null;
}

/** Feeds a recruit tile's XP to its taker (see `tileTaker`) and returns that unit, or null. Mutates the draft state. */
export function gainUnitXp(content: Content, state: RunState, unitId: string, xp: number, events: GameEvent[]): UnitState | null {
  const taker = tileTaker(content, state, unitId);
  if (!taker) return null;
  let unit: UnitState;
  if (taker === 'recruit') {
    const fresh = recruit(content, state, unitId, events);
    if (!fresh) return null;
    unit = fresh;
    // The recruit itself is the first point of the tile's value.
    xp -= 1;
  } else {
    unit = taker;
    if (unit.hp <= 0) {
      // Landing on a class's tile first brings back one of its fallen, so a lost unit is something to aim for.
      unit.hp = Math.max(1, Math.round(maxHp(content, state, unit) * content.rules.tileReviveShare));
      unit.poison = 0;
      events.push({ type: 'UnitRevived', uid: unit.uid, hp: unit.hp });
    }
  }
  addXp(content, state, unit, xp, events);
  return unit;
}

export function healTeam(content: Content, state: RunState, share: number, events: GameEvent[]): void {
  const amounts: Array<{ uid: number; amount: number }> = [];
  for (const unit of state.team) {
    if (unit.hp <= 0) continue;
    const cap = maxHp(content, state, unit);
    const amount = Math.min(cap - unit.hp, Math.round(cap * share));
    // Healing also washes poison out.
    unit.poison = 0;
    if (amount > 0) {
      unit.hp += amount;
      amounts.push({ uid: unit.uid, amount });
    }
  }
  events.push({ type: 'TeamHealed', amounts });
}

export function reviveTeam(content: Content, state: RunState, events: GameEvent[]): void {
  for (const unit of state.team) {
    unit.hp = maxHp(content, state, unit);
    unit.poison = 0;
  }
  events.push({ type: 'TeamRevived' });
}

/** Runs `change` and then grants (never removes) any max HP it added to living units. */
export function keepHpShare(content: Content, state: RunState, change: () => void): void {
  const before = state.team.map((unit) => maxHp(content, state, unit));
  change();
  state.team.forEach((unit, i) => {
    const gain = maxHp(content, state, unit) - (before[i] ?? 0);
    if (unit.hp > 0 && gain > 0) unit.hp += gain;
  });
}

/** Adds poison stacks to a living unit, up to the cap. */
export function poisonUnit(content: Content, unit: UnitState, stacks: number, events: GameEvent[]): void {
  if (unit.hp <= 0 || stacks <= 0) return;
  unit.poison = Math.min(content.rules.poisonMax, unit.poison + stacks);
  events.push({ type: 'PoisonApplied', uid: unit.uid, stacks: unit.poison });
}

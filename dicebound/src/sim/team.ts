import type { Content } from '../data/content';
import { RARITIES } from '../data/gameSchema';
import { gearAtk, unitDef, unitStats } from './stats';
import type { Equipment, GameEvent, RunState, UnitState } from './types';
import { queueDuePaths, syncPathSkills } from './paths';

export { tierStats, unitDef } from './stats';

export function maxHp(content: Content, state: RunState, unit: UnitState): number {
  return unitStats(content, state, unit).maxHp;
}

/** Attack before team buffs and crits: the tier's attack raised by what the unit wears. */
export function unitAtk(content: Content, unit: UnitState): number {
  return gearAtk(content, unit);
}

/** A unit with nothing worn. */
export function emptyEquipment(): Equipment {
  return { weapon: null, armor: null, accessory: null };
}

export function tierForXp(content: Content, xp: number): number {
  let tier = 1;
  content.rules.unitXpForTier.forEach((needed, i) => {
    if (xp >= needed) tier = i + 1;
  });
  return tier;
}

/** Living units, front row first; a line a monster reordered this fight (state.lineOrder) keeps that order. */
export function formation(content: Content, state: RunState): UnitState[] {
  const line = state.team
    .filter((unit) => unit.hp > 0)
    .sort((a, b) => unitDef(content, a).row - unitDef(content, b).row || a.uid - b.uid);
  const order = state.lineOrder;
  if (!order) return line;
  // Units the reorder never saw (revived since) stand behind, in their usual order.
  const place = (unit: UnitState): number => {
    const at = order.indexOf(unit.uid);
    return at < 0 ? order.length : at;
  };
  return line.map((unit, i) => ({ unit, i })).sort((a, b) => place(a.unit) - place(b.unit) || a.i - b.i).map((entry) => entry.unit);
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
  const skillId = content.units[unitId]?.skills[0]?.id ?? null;
  const unit: UnitState = { uid: state.nextUid++, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: RARITIES[0], skillId, equipment: emptyEquipment(), charge: 0, taunt: 0 };
  state.team.push(unit);
  unit.hp = maxHp(content, state, unit);
  events.push({ type: 'UnitRecruited', uid: unit.uid, unitId, hp: unit.hp });
  // A recruit joins its class's path (duplicates share it), or brings a choice due at once (a class past Lv2).
  queueDuePaths(content, state);
  syncPathSkills(content, state);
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

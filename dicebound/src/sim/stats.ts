import type { Content } from '../data/content';
import type { UnitDef } from '../data/gameSchema';
import { ITEM_SLOTS, type ItemStat } from '../data/itemSchema';
import { mod, scaled } from './mods';

const PERCENT = 100;
import type { RunState, UnitState } from './types';

type AffixKind = Content['items']['affixes'][number]['kind'];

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

/** Sum of one stat over everything the unit wears. */
export function gearStat(unit: UnitState, stat: ItemStat): number {
  let total = 0;
  for (const slot of ITEM_SLOTS) total += unit.equipment[slot]?.stats[stat] ?? 0;
  return total;
}

/** Sum of one affix kind's values over the unit's worn items (each item's value at its own rarity). */
export function affixTotal(content: Content, unit: UnitState, kind: AffixKind): number {
  let total = 0;
  for (const slot of ITEM_SLOTS) {
    const item = unit.equipment[slot];
    const affix = item?.affix ? content.affixes[item.affix] : undefined;
    if (!item || affix?.kind !== kind) continue;
    if (item.rarity === 'legendary' || item.rarity === 'mythic') total += affix.value[item.rarity];
  }
  return total;
}

/** One stat summed over the unit's gear, held to its cap (items.json stats.<stat>.max). */
function capped(content: Content, unit: UnitState, stat: ItemStat): number {
  return Math.min(content.items.stats[stat].max ?? Infinity, gearStat(unit, stat));
}

/** The tier's attack raised by the gear's attack percent. */
export function gearAtk(content: Content, unit: UnitState): number {
  return tierStats(content, unit).atk * (1 + capped(content, unit, 'atk') / PERCENT);
}

/** Everything battle reads about a unit, before this turn's buffs: tier stats + passive mods + equipment. */
export interface UnitStats {
  maxHp: number;
  /** Before team buffs and crits. */
  atk: number;
  /** Flat damage taken off every hit (tier armor and passive mods). */
  armor: number;
  /** Percent of the damage left after armor that gear shrugs off. */
  def: number;
  /** Percent chance of a second plain action each round. */
  speed: number;
  /** Percent added to skill power and to plain heals. */
  magic: number;
  /** Percent chance that a hit is critical. */
  crit: number;
}

export function unitStats(content: Content, state: RunState, unit: UnitState): UnitStats {
  const tier = tierStats(content, unit);
  return {
    maxHp: Math.round(scaled(tier.hp * (1 + capped(content, unit, 'hp') / PERCENT), mod(content, state, 'teamHpPct'))),
    atk: gearAtk(content, unit),
    armor: tier.armor + mod(content, state, 'teamArmor'),
    def: capped(content, unit, 'def'),
    speed: capped(content, unit, 'speed'),
    magic: capped(content, unit, 'magic'),
    crit: capped(content, unit, 'crit'),
  };
}

/**
 * Runs `change` (to the unit's gear) and keeps its HP sane: a living unit gains or loses the max HP that
 * changed (so swapping gear back and forth never heals), stays alive and never stands above its max.
 */
export function keepUnitHp(content: Content, state: RunState, unit: UnitState, change: () => void): void {
  const before = unitStats(content, state, unit).maxHp;
  change();
  const after = unitStats(content, state, unit).maxHp;
  if (unit.hp <= 0) return;
  unit.hp = Math.max(1, Math.min(after, unit.hp + after - before));
}

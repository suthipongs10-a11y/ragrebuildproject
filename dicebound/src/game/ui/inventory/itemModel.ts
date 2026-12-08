import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import type { Rarity } from '../../../data/gameSchema';
import { ITEM_STATS, type DustId } from '../../../data/itemSchema';
import { canUpgrade, dustKind, dustOf, nextRarity, smeltYield, upgradeCost } from '../../../sim/forge';
import { canUse, itemBase, itemValueFor } from '../../../sim/items';
import { affixTotal, unitStats, type UnitStats } from '../../../sim/stats';
import type { ItemInstance, ItemStat, RunState, UnitState } from '../../../sim/types';

export interface StatRow {
  stat: ItemStat;
  /** The item's value (0 if it has none of this stat). */
  value: number;
  /** What the unit wears in that slot (0 if nothing or none of this stat). */
  worn: number;
  delta: number;
}

/** Every stat either item has, with the change the swap would make. `worn` null = the slot is empty. */
export function compareRows(item: ItemInstance, worn: ItemInstance | null): StatRow[] {
  return ITEM_STATS.flatMap((stat): StatRow[] => {
    const value = item.stats[stat] ?? 0;
    const was = worn?.stats[stat] ?? 0;
    return value === 0 && was === 0 ? [] : [{ stat, value, worn: was, delta: value - was }];
  });
}

/** The affix as the player reads it: its name and its description with this item's number. Null if the item has none. */
export function affixLines(content: Content, item: ItemInstance): { name: string; desc: string } | null {
  const def = item.affix ? content.affixes[item.affix] : undefined;
  if (!item.affix || !def || (item.rarity !== 'legendary' && item.rarity !== 'mythic')) return null;
  return { name: t(`affix.${item.affix}.name`), desc: t(`affix.${item.affix}.desc`, { n: def.value[item.rarity] }) };
}

/** "Only Warrior, Knight" or "Any class". */
export function classText(content: Content, item: ItemInstance): string {
  const classes = itemBase(content, item).classes;
  return classes.length === 0 ? t('inv.anyone') : t('inv.only', { classes: classes.map((id) => t(`unit.${id}.name`)).join(', ') });
}

export const itemName = (item: ItemInstance): string => t(`item.${item.baseId}.name`);

/** Whether `item` would beat what `unit` wears in its slot (by the same weighing the game uses to hand out drops). */
export function betterFor(content: Content, unit: UnitState, item: ItemInstance): boolean {
  return canUse(content, unit, item) && itemValueFor(content, unit, item) > itemValueFor(content, unit, unit.equipment[item.slot]);
}

/** True when the bag holds something better than what some team member wears: the BAG button's "!". */
export function bagHasUpgrade(content: Content, state: RunState): boolean {
  return state.inventory.some((item) => state.team.some((unit) => betterFor(content, unit, item)));
}

export type StatKey = 'atk' | 'maxHp' | 'def' | 'speed' | 'magic' | 'crit';
/** Order and suffix of the effective-stat list. */
export const STAT_LIST: ReadonlyArray<{ key: StatKey; label: string; suffix: string }> = [
  { key: 'atk', label: 'stat.atk', suffix: '' },
  { key: 'maxHp', label: 'stat.hp', suffix: '' },
  { key: 'def', label: 'stat.def', suffix: '%' },
  { key: 'speed', label: 'stat.speed', suffix: '%' },
  { key: 'magic', label: 'stat.magic', suffix: '%' },
  { key: 'crit', label: 'stat.crit', suffix: '%' },
];

export function statValues(content: Content, state: RunState, unit: UnitState): UnitStats {
  return unitStats(content, state, unit);
}

/** Skill level a unit casts at: the class level plus its weapon's mastery. */
export const masteryOf = (content: Content, unit: UnitState): number => affixTotal(content, unit, 'skill_level');

/** Numbers shown with at most one decimal and no trailing zero. */
export const num = (value: number): string => String(Math.round(value * 10) / 10);

/** What the forge offers for one item: the dust it smelts into and what raising it would cost. */
export interface ForgeInfo {
  dust: DustId;
  yield: number;
  next: Rarity | null;
  cost: number | null;
  have: number;
  canUpgrade: boolean;
}

export function forgeInfo(content: Content, state: RunState, item: ItemInstance): ForgeInfo {
  const dust = dustKind(content, item);
  return { dust, yield: smeltYield(content, item), next: nextRarity(item.rarity), cost: upgradeCost(content, item), have: dustOf(state)[dust], canUpgrade: canUpgrade(content, state, item.id) };
}

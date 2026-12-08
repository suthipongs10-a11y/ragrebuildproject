import { t } from '../../app/i18n';
import { itemEntryId } from '../../app/profile';
import type { Content } from '../../data/content';
import { RARITIES, type Rarity } from '../../data/gameSchema';
import { mainStatRange } from '../../sim/items';
import type { ItemInstance } from '../../sim/types';
import { classText } from '../ui/inventory/itemModel';

/** What an item entry needs to be drawn with the inventory's own tile. */
export interface ItemRef {
  baseId: string;
  rarity: Rarity;
  /** A stat-less stand-in: the tile and the class text only read base, slot and rarity. */
  sample: ItemInstance;
}

export interface Entry {
  id: string;
  icon: string;
  name: string;
  detail: string;
  /** Set on the Items tab: drawn as an ItemTile instead of a sprite. */
  item?: ItemRef;
  /** Colour of the heading line (items: their rarity). */
  headColor?: number;
}

/** One entry per base at each rarity: bases in data order, rarities low to high. */
export function itemEntries(content: Content): Entry[] {
  return content.items.bases.flatMap((base) =>
    RARITIES.map((rarity): Entry => {
      const sample: ItemInstance = { id: 0, baseId: base.id, slot: base.slot, rarity, stats: {}, affix: null };
      return { id: itemEntryId(base.id, rarity), icon: '', name: `${t(`item.${base.id}.name`)} · ${t(`rarity.${rarity}`)}`, detail: itemDetail(content, sample), item: { baseId: base.id, rarity, sample } };
    }),
  );
}

/** Slot and class, the main stat's range at lap 1, how many extra stats and whether it carries a special power. */
function itemDetail(content: Content, item: ItemInstance): string {
  const rules = content.items;
  const base = content.itemBases[item.baseId];
  if (!base) return '';
  const range = mainStatRange(content, item.baseId, item.rarity);
  const affix = rules.affixRarities.includes(item.rarity) ? t('codex.yes') : t('codex.no');
  return [
    `${t(`slot.${item.slot}`)} · ${classText(content, item)}`,
    t('codex.item_main', { stat: t(`stat.${base.main}`), min: range.min, max: range.max, pct: rules.budgetPerLapPct }),
    t('codex.item_extras', { n: rules.extraStats[item.rarity], affix }),
    t('codex.item_drops', { slot: t(`slot.${item.slot}`) }),
  ].join('\n');
}

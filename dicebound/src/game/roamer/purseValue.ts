import { t } from '../../app/i18n';
import type { DustId } from '../../data/itemSchema';
import type { BountyReward } from '../../sim/roamerTypes';

/** What the purse pays, read field by field: a reward from a sim without rerolls pays none of them. */
export interface PurseValue {
  gold: number;
  dust: number;
  dustKind: DustId;
  rerolls: number;
}

/** One entry of the purse's tag: an icon and its count ('' for a lone reroll: the icon says it). */
export interface TagPart {
  icon: string;
  text: string;
}

export function purseValue(reward: BountyReward): PurseValue {
  // Typed with `gold` too so the older reward (no rerolls) still counts as this shape.
  const extra: { readonly gold: number; readonly rerolls?: number } = reward;
  return { gold: reward.gold, dust: reward.dust, dustKind: reward.dustKind, rerolls: extra.rerolls ?? 0 };
}

/** The tag's entries, most precious first; gold only when the purse still pays any. */
export function purseParts(value: PurseValue): TagPart[] {
  const parts: TagPart[] = [];
  if (value.rerolls > 0) parts.push({ icon: 'icon_reroll', text: value.rerolls > 1 ? String(value.rerolls) : '' });
  if (value.dust > 0) parts.push({ icon: `icon_dust_${value.dustKind}`, text: String(value.dust) });
  if (value.gold > 0) parts.push({ icon: 'icon_gold', text: String(value.gold) });
  return parts;
}

/** "1 reroll, 4 Iron dust" for the log. */
export function payText(value: PurseValue): string {
  const parts: string[] = [];
  if (value.rerolls > 0) parts.push(t('purse.pay_reroll', { n: value.rerolls }));
  if (value.dust > 0) parts.push(t('purse.pay_dust', { n: value.dust, dust: t(`dust.${value.dustKind}`) }));
  if (value.gold > 0) parts.push(t('purse.pay_gold', { n: value.gold }));
  return parts.join(t('purse.pay_sep'));
}

/** The first thing that grew between two values, for the pop over the purse (null: nothing did). */
export function grownPart(before: PurseValue | null, after: PurseValue): { kind: 'rerolls' | 'dust' | 'gold'; n: number } | null {
  for (const kind of ['rerolls', 'dust', 'gold'] as const) {
    const n = after[kind] - (before?.[kind] ?? 0);
    if (n > 0) return { kind, n };
  }
  return null;
}

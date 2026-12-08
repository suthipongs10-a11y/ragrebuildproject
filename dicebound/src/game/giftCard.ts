import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { HareGift } from '../sim/roamerTypes';
import type { GameAssets } from './assets';
import { GIFT_ICON } from './anim/roamerArt';
import { ROAMER_TUNING } from './anim/roamerTuning';
import { RARITY_COLOR } from './theme';
import type { ChoiceCard } from './views/ChoiceOverlay';

/** One of a caught Glimmerhare's gifts as a choice card, in the hare's colour (an item in its rarity's). */
export function giftCard(_content: Content, assets: GameAssets, gift: HareGift, onPick: () => void): ChoiceCard {
  const color = ROAMER_TUNING.colors.glimmerhare;
  const base = { icon: assets.frame(GIFT_ICON[gift.kind]), tag: t('wanderer.glimmerhare.name'), tagColor: color, title: t(`gift.${gift.kind}.name`), footer: '', enabled: true, onPick, accent: color };
  if (gift.kind === 'item') return { ...base, tagColor: RARITY_COLOR[gift.rarity], accent: RARITY_COLOR[gift.rarity], body: t('gift.item.desc', { rarity: t(`rarity.${gift.rarity}`) }) };
  return { ...base, body: t(`gift.${gift.kind}.desc`, { n: gift.value }) };
}

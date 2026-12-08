import { isBlessing } from '../sim/spiritTypes';
import { blessingCard } from './blessingCard';
import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { campPrices } from '../sim/extras';
import type { Texture } from 'pixi.js';
import type { Action, RunState, ShopOffer } from '../sim/types';
import type { GameAssets } from './assets';
import { shopItemText } from './describe';
import { ROAMER_ART } from './anim/roamerArt';
import { ROAMER_TUNING } from './anim/roamerTuning';
import { SPIRIT_TUNING } from './anim/spiritTuning';
import { giftCard } from './giftCard';
import { rewardCard } from './rewardCard';
import type { ChoiceButton, ChoiceCard } from './views/ChoiceOverlay';

export interface PhaseChoice {
  title: string;
  subtitle?: string;
  cards: ChoiceCard[];
  buttons: ChoiceButton[];
  /** Who hosts the choice, standing by the title (Mossbell, the hare). A spirit hosts from its own stage instead. */
  mascot?: Texture;
  /** The title's colour when it is not the usual gold (a spirit's). */
  titleColor?: number;
}

/** Mossbell's offers wear his colour and show the price before his discount. */
function stallLook(content: Content, offer: ShopOffer): Partial<ChoiceCard> {
  if (!offer.stall) return {};
  const was = content.shopItems[offer.itemId]?.cost ?? offer.cost;
  const color = ROAMER_TUNING.colors.mossbell;
  return { tag: t('ui.stall_tag'), tagColor: color, accent: color, footer: offer.sold ? t('ui.sold') : was > offer.cost ? t('ui.stall_cost', { cost: offer.cost, was }) : t('ui.cost', { cost: offer.cost }) };
}

/** The card overlay for the shop, camp and hare-gift phases (the charm offer has its own screen); null for every other phase. */
export function phaseChoice(content: Content, assets: GameAssets, state: RunState, send: (action: Action) => void): PhaseChoice | null {
  if (state.phase === 'reward') {
    const prices = campPrices(content, state);
    const cards = state.rewardOptions.map((option, index): ChoiceCard => ({
      ...rewardCard(content, assets, option, () => send({ type: 'chooseReward', index })),
      footer: prices.reward === 0 ? t('ui.free') : t('ui.cost', { cost: prices.reward }),
      enabled: state.gold >= prices.reward,
    }));
    const buttons: ChoiceButton[] = [];
    if (prices.reroll !== null) buttons.push({ label: t('ui.redraw', { cost: prices.reroll }), enabled: state.gold >= prices.reroll, onPress: () => send({ type: 'rerollReward' }) });
    if (prices.heart !== null) buttons.push({ label: t('ui.buy_heart', { cost: prices.heart }), enabled: state.gold >= prices.heart, onPress: () => send({ type: 'buyHeart' }) });
    if (state.rewardsTaken > 0) buttons.push({ label: t('ui.leave_camp'), enabled: true, onPress: () => send({ type: 'leaveCamp' }) });
    // After the free pick the second screen is a paid extra: say so plainly and show price and purse.
    if (state.rewardsTaken > 0) return { title: t('ui.camp_more'), subtitle: t('ui.camp_more_sub', { cost: prices.reward, gold: state.gold }), cards, buttons };
    return { title: `${t('ui.camp')}   ·   ${t('ui.cost', { cost: state.gold })}`, cards, buttons };
  }
  if (state.phase === 'shop') {
    const cards = state.shop.map((offer, index): ChoiceCard => {
      const text = shopItemText(content, offer.itemId, offer.relicId, offer.unitId, state);
      const icon = offer.relicId ? content.relics[offer.relicId]?.icon : content.shopItems[offer.itemId]?.icon;
      return {
        icon: assets.frame(icon ?? ''),
        tag: t(`shop.${offer.itemId}.name`),
        title: text.name,
        body: text.body,
        footer: offer.sold ? t('ui.sold') : t('ui.cost', { cost: offer.cost }),
        enabled: !offer.sold && state.gold >= offer.cost,
        onPick: () => send({ type: 'buy', index }),
        ...stallLook(content, offer),
      };
    });
    // A shelf that is all Mossbell's is his stall; mixed with a bazaar it keeps the bazaar's name and gains him beside it.
    const stall = state.shop.some((offer) => offer.stall);
    const name = stall && state.shop.every((offer) => offer.stall) ? t('ui.stall') : t('ui.shop');
    const host = stall ? { mascot: assets.frame(ROAMER_ART.mossbell.react) } : {};
    return { title: `${name}   ·   ${t('ui.cost', { cost: state.gold })}`, cards, buttons: [{ label: t('ui.leave'), enabled: true, onPress: () => send({ type: 'leaveShop' }) }], ...host };
  }
  if (state.phase === 'gift') {
    const spirit = state.giftSource && state.giftSource !== 'hare' ? state.giftSource : null;
    const cards = state.giftOffer.map((gift, index) => {
      const pick = (): void => send({ type: 'chooseReward', index });
      return isBlessing(gift) ? blessingCard(content, assets, gift, pick, spirit) : giftCard(content, assets, gift, pick);
    });
    if (spirit) {
      const titleColor = SPIRIT_TUNING.looks[spirit].glow;
      return { title: t('spirit.offer_title', { name: t(`spirit.${spirit}.name`) }), subtitle: t('spirit.pick'), cards, buttons: [], titleColor };
    }
    return { title: t('gift.title'), subtitle: t('gift.picks', { n: state.giftPicks }), cards, buttons: [], mascot: assets.frame(ROAMER_ART.glimmerhare.idle[0]) };
  }
  return null;
}

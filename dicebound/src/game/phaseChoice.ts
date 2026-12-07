import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { campPrices } from '../sim/extras';
import type { Action, RunState } from '../sim/types';
import type { GameAssets } from './assets';
import { shopItemText } from './describe';
import { rewardCard } from './rewardCard';
import type { ChoiceButton, ChoiceCard } from './views/ChoiceOverlay';

export interface PhaseChoice {
  title: string;
  subtitle?: string;
  cards: ChoiceCard[];
  buttons: ChoiceButton[];
}

/** The card overlay for the shop and camp phases (the charm offer has its own screen); null for every other phase. */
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
      };
    });
    return { title: `${t('ui.shop')}   ·   ${t('ui.cost', { cost: state.gold })}`, cards, buttons: [{ label: t('ui.leave'), enabled: true, onPress: () => send({ type: 'leaveShop' }) }] };
  }
  return null;
}

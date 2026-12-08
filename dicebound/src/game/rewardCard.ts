import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { RewardOption } from '../sim/types';
import type { GameAssets } from './assets';
import { relicText, tileDropLine, tileEffectText, tileName } from './describe';
import type { ChoiceCard } from './views/ChoiceOverlay';

/** The card a gate reward option is shown as (price footer and enabled state are set by the caller). */
export function rewardCard(content: Content, assets: GameAssets, option: RewardOption, onPick: () => void): ChoiceCard {
  if (option.kind === 'relic') {
    const relic = content.relics[option.relicId];
    return { icon: assets.frame(relic?.icon ?? ''), tag: t('ui.reward_relic'), title: t(`relic.${option.relicId}.name`), body: relicText(content, option.relicId), footer: '', enabled: true, onPick };
  }
  if (option.kind === 'face') {
    const face = content.faces[option.faceId];
    return { icon: assets.frame(face?.icon ?? ''), tag: t('ui.reward_face'), title: t(`face.${option.faceId}.name`), body: t(`face.${option.faceId}.desc`), footer: '', enabled: true, onPick };
  }
  const tile = { tileId: option.tileId, stars: 1, hazard: null };
  return { icon: assets.frame(content.tiles[option.tileId]?.icon ?? ''), tag: t('ui.reward_tile'), title: tileName(tile), body: [tileEffectText(content, tile), tileDropLine(content, tile.tileId)].filter(Boolean).join('\n'), footer: '', enabled: true, onPick };
}

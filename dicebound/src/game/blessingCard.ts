import { t } from '../app/i18n';
import type { Blessing } from '../sim/spiritTypes';
import type { GameAssets } from './assets';
import { ROAMER_TUNING } from './anim/roamerTuning';
import { RARITY_COLOR } from './theme';
import type { ChoiceCard } from './views/ChoiceOverlay';

/** Icon per blessing kind; anything without its own icon shows the star. */
const BLESSING_ICON: Partial<Record<Blessing['kind'], string>> = {
  gold: 'icon_gold',
  heart: 'icon_heart',
  force_die: 'icon_force_die',
  rerolls: 'icon_reroll',
  item: 'ui_drop_badge_weapon',
};

/** The blessing's line, every number already worked out by the sim. */
function blessingBody(b: Blessing): string {
  switch (b.kind) {
    case 'skill_level':
      return b.classes.map((c) => t('blessing.skill_level.desc', { class: t(`unit.${c}.name`), value: b.value })).join(' · ');
    case 'item':
      return t('blessing.item.desc', { rarity: t(`rarity.${b.rarity}`) });
    case 'tile_upgrade':
      return t('blessing.tile_upgrade.desc', { value: b.tiles.length, tiles: b.tiles.map((i) => i + 1).join(', ') });
    case 'die_face':
      return t('blessing.die_face.desc', { face: t(`face.${b.faceId}.name`), value: b.face });
    case 'dust':
      return t('blessing.dust.desc', { value: b.value, dust: t(`dust.${b.dust}`) });
    case 'heart':
      return b.full ? t('blessing.heart.desc_full', { value: b.gold }) : t('blessing.heart.desc', { value: b.value });
    case 'relic':
      return t('blessing.relic.desc', { name: t(`relic.${b.relicId}.name`) });
    case 'charm':
      return t('blessing.charm.desc', { name: t(`charm.${b.charmId}.name`) });
    default:
      return t(`blessing.${b.kind}.desc`, { value: b.value });
  }
}

/** A fortune spirit's blessing as a plain choice card (the spirits view dresses it up). */
export function blessingCard(assets: GameAssets, blessing: Blessing, onPick: () => void): ChoiceCard {
  const color = blessing.kind === 'item' ? RARITY_COLOR[blessing.rarity] : ROAMER_TUNING.colors.glimmerhare;
  const icon = assets.frame(BLESSING_ICON[blessing.kind] ?? 'icon_star');
  return { icon, tag: '', tagColor: color, title: t(`blessing.${blessing.kind}.name`), body: blessingBody(blessing), footer: '', enabled: true, onPick, accent: color };
}

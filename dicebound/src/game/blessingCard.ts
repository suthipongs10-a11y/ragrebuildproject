import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { Blessing, SpiritId } from '../sim/spiritTypes';
import { SPIRIT_TUNING } from './anim/spiritTuning';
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
  heal_pct: 'icon_potion',
  nudges: 'icon_double_dice',
  skill_level: 'icon_action_upgrade',
  tile_upgrade: 'icon_star',
};

/** The picture a blessing shows: the relic's, charm's or face's own, a dust pile, else its kind's icon (the star when none is drawn). */
function iconOf(content: Content, assets: GameAssets, b: Blessing): string {
  const own = b.kind === 'relic' ? content.relics[b.relicId]?.icon : b.kind === 'charm' ? content.charms[b.charmId]?.icon : b.kind === 'die_face' ? content.faces[b.faceId]?.icon : b.kind === 'dust' ? `icon_dust_${b.dust}_pile` : BLESSING_ICON[b.kind];
  return own && assets.has(own) ? own : 'icon_star';
}

/** "9 (+1★), 16 (+2★)": a tile drawn twice gains two stars, so it is listed once with its total. */
function starsPerTile(tiles: number[]): string {
  const counts = new Map<number, number>();
  for (const i of tiles) counts.set(i, (counts.get(i) ?? 0) + 1);
  return [...counts].map(([i, n]) => t('blessing.tile_upgrade.entry', { tile: i + 1, n })).join(', ');
}

/** The blessing's line, every number already worked out by the sim. */
function blessingBody(b: Blessing): string {
  switch (b.kind) {
    case 'skill_level':
      return b.classes.map((c) => t('blessing.skill_level.desc', { class: t(`unit.${c}.name`), value: b.value })).join(' · ');
    case 'item':
      return t('blessing.item.desc', { rarity: t(`rarity.${b.rarity}`) });
    case 'tile_upgrade':
      return t('blessing.tile_upgrade.desc', { value: b.tiles.length, tiles: starsPerTile(b.tiles) });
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

/** A fortune spirit's blessing as a choice card in the spirit's colour (an item in its rarity's), tagged with who gives it. */
export function blessingCard(content: Content, assets: GameAssets, blessing: Blessing, onPick: () => void, spiritId: SpiritId | null = null): ChoiceCard {
  const own = spiritId ? SPIRIT_TUNING.looks[spiritId].color : ROAMER_TUNING.colors.glimmerhare;
  const color = blessing.kind === 'item' ? RARITY_COLOR[blessing.rarity] : own;
  const icon = assets.frame(iconOf(content, assets, blessing));
  const tag = spiritId ? t('spirit.card_tag', { name: t(`spirit.${spiritId}.name`) }) : '';
  return { icon, tag, tagColor: own, title: t(`blessing.${blessing.kind}.name`), body: blessingBody(blessing), footer: '', enabled: true, onPick, accent: color };
}

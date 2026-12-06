import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import { charmParams, type CharmDef } from '../../../data/charmSchema';
import type { Content } from '../../../data/content';
import type { GameAssets } from '../../assets';
import { RARITY_COLOR } from '../../theme';
import { txt } from '../inventory/kit';
import { CHARM } from './tuning';

const ICON_SHARE = 0.64;
const FALLBACK_SHARE = 0.36;

/** A charm's name and its description with the numbers filled in (locale `charm.<id>.name|desc`). */
export function charmText(content: Content, id: string): { name: string; desc: string } {
  const def = content.charms[id];
  return { name: t(`charm.${id}.name`), desc: def ? t(`charm.${id}.desc`, charmParams(def)) : '' };
}

/**
 * A charm as a round token: dark disc, its picture (a gem with the first letter when the art is missing),
 * and a ring in its rarity colour. Centred on (0,0) so it can be popped and spun in place.
 */
export function charmIcon(content: Content, assets: GameAssets, id: string, size: number): Container {
  const def: CharmDef | undefined = content.charms[id];
  const root = new Container();
  const color = def ? RARITY_COLOR[def.rarity] : RARITY_COLOR.common;
  const ring = CHARM.ringWidth[def?.rarity ?? 'common'];
  const radius = size / 2 - ring / 2;
  root.addChild(new Graphics().circle(0, 0, radius).fill(CHARM.color.back).stroke({ width: ring, color }));
  root.addChild(new Graphics().circle(0, 0, radius - ring).stroke({ width: 2, color: 0xffffff, alpha: 0.25 }));
  if (def && assets.has(def.icon)) {
    const sprite = new Sprite(assets.frame(def.icon));
    sprite.anchor.set(0.5);
    sprite.scale.set((size * ICON_SHARE) / Math.max(sprite.texture.width, sprite.texture.height));
    root.addChild(sprite);
  } else {
    // Missing art must still read as "a charm of this rarity", not as a hole.
    const gem = size * FALLBACK_SHARE;
    root.addChild(new Graphics().poly([0, -gem, gem * 0.8, 0, 0, gem, -gem * 0.8, 0]).fill(color).stroke({ width: 4, color: CHARM.color.ring, join: 'round' }));
    const letter = txt((t(`charm.${id}.name`)[0] ?? '?').toUpperCase(), Math.round(gem * 0.9), 0x1a0e22, { bold: true });
    letter.style.stroke = { color, width: 0 };
    letter.anchor.set(0.5);
    root.addChild(letter);
  }
  return root;
}

import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import type { SpireContent } from '../../data/spireContent';
import type { GameAssets } from '../assets';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import { itemDesc, itemName, RARITY_COLOR } from './spireText';

const BADGE = { icon: 52, innerShare: 0.74, gap: 10, border: 3, radius: 9, nameScale: 0.85, descScale: 0.68, descY: 15, nameY: -6, descLine: 26, emptyAlpha: 0.5 };

/** A rarity-framed square with the item's art inside; `size` is the outer edge. */
export function itemFrame(content: SpireContent, assets: GameAssets, id: string, size: number): Container {
  const def = content.items[id];
  const view = new Container();
  const frameId = `ui_item_frames_${def ? def.rarity : 'empty'}`;
  const framed = assets.has(frameId);
  if (framed) {
    // The frame art has an opaque dark well, so it goes under the icon.
    const border = new Sprite(assets.frame(frameId));
    border.width = size;
    border.height = size;
    view.addChild(border);
  } else {
    // Without the frame art, fall back to a drawn border in the rarity colour.
    view.addChild(new Graphics().roundRect(0, 0, size, size, BADGE.radius).fill({ color: UI_COLOR.black, alpha: 0.45 }).stroke({ width: BADGE.border, color: def ? RARITY_COLOR[def.rarity] : UI_COLOR.panelLine }));
  }
  if (def && assets.has(def.icon)) {
    const art = new Sprite(assets.frame(def.icon));
    const inner = size * BADGE.innerShare;
    art.scale.set(Math.min(inner / art.texture.width, inner / art.texture.height));
    art.anchor.set(0.5);
    art.position.set(size / 2, size / 2);
    view.addChild(art);
  }
  return view;
}

/** Item icon, name and one-line description for a hero panel; a dim empty frame when the hero holds nothing. */
export function itemBadge(content: SpireContent, assets: GameAssets, id: string | null, width: number): Container {
  const view = new Container();
  const def = id ? content.items[id] : undefined;
  if (!id || !def) {
    const empty = itemFrame(content, assets, '', BADGE.icon);
    empty.alpha = BADGE.emptyAlpha;
    const none = label(t('spire.ui.item_none'), TEXT.small, UI_COLOR.dim);
    none.scale.set(BADGE.nameScale);
    none.position.set(BADGE.icon + BADGE.gap, (BADGE.icon - none.height) / 2);
    view.addChild(empty, none);
    return view;
  }
  const textX = BADGE.icon + BADGE.gap;
  const name = label(itemName(id), TEXT.small, RARITY_COLOR[def.rarity], true);
  name.scale.set(BADGE.nameScale);
  name.position.set(textX, BADGE.nameY);
  const desc = label(itemDesc(id), TEXT.small, UI_COLOR.text);
  desc.scale.set(BADGE.descScale);
  desc.style.wordWrap = true;
  desc.style.breakWords = true;
  desc.style.lineHeight = BADGE.descLine;
  desc.style.wordWrapWidth = (width - textX) / BADGE.descScale;
  desc.position.set(textX, BADGE.descY);
  view.addChild(itemFrame(content, assets, id, BADGE.icon), name, desc);
  return view;
}

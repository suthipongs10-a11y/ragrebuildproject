import { Container, Graphics, type Text } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import { itemBase } from '../../sim/items';
import type { ItemInstance } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import { hasRarityFrame } from '../ui/inventory/ItemIcon';
import { DropIcon } from './dropAnchors';

const CARD = TUNING.drop.card;
const OUTLINE = 0x120818;
const OUTLINE_ALPHA = 0.7;
const WHITE = 0xffffff;
const RIM_ALPHA = 0.85;
const RIM_SHARE = 0.35;

/** Shrinks a text that would run past `max` so a long name or stat line never leaves the plate. */
function fit(text: Text, max: number): void {
  text.scale.set(1);
  if (text.width > max) text.scale.set(max / text.width);
}

/** The line a card shows under the rarity: the item's main stat, plus its special power if it has one. */
export function mainStatLine(content: Content, item: ItemInstance): string {
  const main = itemBase(content, item).main;
  const stat = t(`stat.${main}.fmt`, { n: item.stats[main] ?? 0 });
  return item.affix ? `${stat}  +  ${t(`affix.${item.affix}.name`)}` : stat;
}

/** One drop shown as a card: icon, name, rarity and main stat. Built once and refilled for every drop. */
export class ItemCard extends Container {
  private readonly plate = new Graphics();
  private readonly disc = new Graphics();
  private readonly icon = new DropIcon();
  private readonly title = label('', CARD.name, UI_COLOR.text, true);
  private readonly rarity = label('', CARD.rarity, UI_COLOR.text, true);
  private readonly stat = label('', CARD.stat, UI_COLOR.text, true);

  constructor() {
    super();
    this.eventMode = 'none';
    const textX = -CARD.width / 2 + CARD.pad * 2 + CARD.disc * 2;
    for (const [text, y] of [[this.title, -62], [this.rarity, 2], [this.stat, 58]] as const) {
      text.anchor.set(0, 0.5);
      text.position.set(textX, y);
    }
    this.disc.position.set(-CARD.width / 2 + CARD.pad + CARD.disc, 0);
    this.icon.position.copyFrom(this.disc.position);
    this.addChild(this.plate, this.disc, this.icon, this.title, this.rarity, this.stat);
  }

  /** Wings and other light go behind the plate, never over the words. */
  attachBehind(node: Container): void {
    this.addChildAt(node, 0);
  }

  set(content: Content, item: ItemInstance): void {
    const color = RARITY_COLOR[item.rarity];
    const { width, height, radius, border, back, disc } = CARD;
    this.plate.clear();
    this.plate.roundRect(-width / 2, -height / 2, width, height, radius).fill({ color: UI_COLOR.panel, alpha: back });
    this.plate.roundRect(-width / 2 - 3, -height / 2 - 3, width + 6, height + 6, radius + 3).stroke({ width: border + 6, color: OUTLINE, alpha: OUTLINE_ALPHA });
    this.plate.roundRect(-width / 2, -height / 2, width, height, radius).stroke({ width: border, color });
    this.plate.roundRect(-width / 2, -height / 2, width, height, radius).stroke({ width: border * RIM_SHARE, color: WHITE, alpha: RIM_ALPHA });
    this.disc.clear();
    // With the pack 09 frame the art brings its own border and aura; the drawn disc is only the fallback.
    if (hasRarityFrame(item.rarity)) {
      this.icon.showItem(item.rarity, item.baseId, disc * 2, true);
    } else {
      this.disc.circle(0, 0, disc).fill({ color: OUTLINE, alpha: 0.85 }).circle(0, 0, disc).fill({ color, alpha: CARD.plateShade });
      this.disc.circle(0, 0, disc).stroke({ width: border * 0.7, color });
      this.icon.showItem(item.rarity, item.baseId, CARD.icon);
    }
    const max = width / 2 - CARD.pad - (-width / 2 + CARD.pad * 2 + disc * 2);
    this.title.text = t(`item.${item.baseId}.name`);
    this.title.style.fill = UI_COLOR.text;
    this.rarity.text = t(`rarity.${item.rarity}`);
    this.rarity.style.fill = color;
    this.stat.text = mainStatLine(content, item);
    this.stat.style.fill = UI_COLOR.heal;
    for (const text of [this.title, this.rarity, this.stat]) fit(text, max);
  }
}

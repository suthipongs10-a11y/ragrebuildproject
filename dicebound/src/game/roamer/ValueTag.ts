import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import type { GameAssets } from '../assets';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import type { TagPart } from './purseValue';

const T = ROAMER_TUNING.tag;
/** The most entries a tag shows (reroll, dust, gold). */
const SLOTS = 3;

/**
 * A small value plate by a roamer: icon and count per entry (what the purse pays, the gold in Tollgnaw's sack) with
 * optional pips along its bottom edge (the purse's growth stacks). Its slots are built once; redrawn only on change.
 */
export class ValueTag extends Container {
  private readonly plate = new Graphics();
  private readonly icons: Sprite[] = [];
  private readonly texts: Text[] = [];
  private readonly pips = new Graphics();
  private shown = '';

  constructor(
    private readonly assets: GameAssets,
    private readonly color: number,
  ) {
    super();
    this.eventMode = 'none';
    this.addChild(this.plate);
    for (let i = 0; i < SLOTS; i++) {
      const icon = new Sprite();
      icon.anchor.set(0, 0.5);
      const text = label('', T.font, UI_COLOR.gold, true);
      text.anchor.set(0, 0.5);
      this.icons.push(icon);
      this.texts.push(text);
      this.addChild(icon, text);
    }
    this.addChild(this.pips);
  }

  /** `parts` left to right (none hides the tag); `filled` of `max` pips (max 0 draws none). */
  set(parts: readonly TagPart[], filled = 0, max = 0): void {
    this.visible = parts.length > 0;
    let key = `${filled}/${max}`;
    for (const part of parts) key += `|${part.icon}:${part.text}`;
    if (key === this.shown) return;
    this.shown = key;
    const h = T.icon + T.padY * 2;
    let x = 0;
    for (let i = 0; i < SLOTS; i++) {
      const part = parts[i];
      const icon = this.icons[i];
      const text = this.texts[i];
      if (!icon || !text) continue;
      icon.visible = part !== undefined && this.assets.has(part.icon);
      text.visible = part !== undefined && part.text !== '';
      if (!part) continue;
      if (i > 0) x += T.partGap;
      if (icon.visible) {
        icon.texture = this.assets.frame(part.icon);
        icon.scale.set(T.icon / Math.max(icon.texture.width, icon.texture.height));
        icon.position.set(x, h / 2);
        x += T.icon;
      }
      if (text.visible) {
        text.text = part.text;
        if (icon.visible) x += T.iconGap;
        text.position.set(x, h / 2);
        x += text.width;
      }
    }
    // Everything was laid out from 0: centre it on the tag's origin.
    const w = x + T.padX * 2;
    const shift = -w / 2 + T.padX;
    for (let i = 0; i < SLOTS; i++) {
      const icon = this.icons[i];
      const text = this.texts[i];
      if (icon) icon.x += shift;
      if (text) text.x += shift;
    }
    this.plate.clear().roundRect(-w / 2, 0, w, h, T.radius).fill({ color: T.plate, alpha: T.plateAlpha }).stroke({ width: T.line, color: this.color });
    this.pips.clear();
    const first = -((max - 1) * T.pipGap) / 2;
    for (let i = 0; i < max; i++) this.pips.circle(first + i * T.pipGap, h + T.pipDrop, T.pip).fill({ color: i < filled ? this.color : T.pipOff }).stroke({ width: 1.5, color: UI_COLOR.black });
  }
}

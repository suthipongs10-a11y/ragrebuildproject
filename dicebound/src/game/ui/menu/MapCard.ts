import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import type { DifficultyId } from '../../../data/difficultySchema';
import { difficultyOrder, lapsFor } from '../../../sim/difficulty';
import { mapDef, mapLaps } from '../../../sim/maps';
import { artStore } from '../../artStore';
import { UI_COLOR } from '../../theme';
import { difficultyEmblem } from '../emblems';
import { label } from '../widgets';
import { coverPicture, lockMark, PickCard } from './PickCard';
import { MENU } from './tuning';

const WON_EMBLEM = 46;
const WON_GAP = 8;
const SMALL_MIN = 20;

/** The picture a map card shows: its own card art, else its first lap's backdrop, else null (a coloured panel is drawn). */
export function mapPictureId(content: Content, id: string): string | null {
  const art = artStore();
  const own = mapDef(content, id).art?.card;
  if (own && art?.hasImage(own)) return own;
  const lap = (mapLaps(content, id) ?? lapsFor(content, 'normal'))[0];
  const backdrop = lap ? `bg_${'backdrop' in lap && typeof lap.backdrop === 'string' ? lap.backdrop : lap.theme}` : null;
  return backdrop && art?.hasImage(backdrop) ? backdrop : null;
}

/** One map as a picture card: art, name, rule line, what has been cleared, and a lock with the unlock text while closed. */
export class MapCard extends PickCard {
  constructor(
    content: Content,
    readonly mapId: string,
    open: boolean,
    cleared: Partial<Record<DifficultyId, number>>,
    width: number,
    onPick: () => void,
    onHover: () => void,
  ) {
    super(width, MENU.card.height, onPick, onHover);
    const { pad, pictureH, radius } = MENU.card;
    const inner = width - pad * 2;
    this.locked = !open;
    const picId = mapPictureId(content, mapId);
    const art = artStore();
    const picture = new Container();
    picture.position.set(pad, pad);
    if (picId && art) picture.addChild(coverPicture(art.image(picId), inner, pictureH, radius - 4));
    else picture.addChild(new Graphics().roundRect(0, 0, inner, pictureH, radius - 4).fill(0x3b2750).stroke({ width: 3, color: UI_COLOR.panelLine }));
    const crest = mapDef(content, mapId).art?.emblem;
    if (crest && art?.has(crest)) {
      const icon = new Sprite(art.frame(crest));
      icon.anchor.set(0, 1);
      icon.scale.set(MENU.choice.emblem / Math.max(icon.texture.width, icon.texture.height));
      icon.position.set(10, pictureH - 6);
      picture.addChild(icon);
    }
    if (!open) {
      const shade = new Graphics().roundRect(0, 0, inner, pictureH, radius - 4).fill({ color: MENU.color.lockShade, alpha: MENU.card.dimAlpha });
      const lock = lockMark(MENU.card.lock.size);
      lock.position.set(inner / 2, pictureH / 2);
      picture.addChild(shade, lock);
    }
    this.content.addChild(picture);

    const name = label(t(`map.${mapId}.name`), MENU.card.nameSize, UI_COLOR.gold, true);
    name.anchor.set(0.5, 0);
    name.position.set(width / 2, pad + pictureH + 12);
    name.style.wordWrap = true;
    name.style.breakWords = true;
    name.style.wordWrapWidth = inner;
    name.style.align = 'center';
    for (let size = MENU.card.nameSize; name.height > MENU.card.nameSize * 1.5 && size > SMALL_MIN; size--) name.style.fontSize = size;
    const body = label(open ? t(`map.${mapId}.desc`) : t(`map.${mapId}.unlock`), MENU.card.descSize, open ? UI_COLOR.text : UI_COLOR.warn, !open);
    body.anchor.set(0.5, 0);
    body.position.set(width / 2, name.y + name.height + 6);
    body.style.wordWrap = true;
    body.style.breakWords = true;
    body.style.wordWrapWidth = inner;
    body.style.align = 'center';
    this.content.addChild(name, body);
    // The cleared row is pinned to the bottom: shrink the text until it clears it.
    const limit = this.h - MENU.card.pad - WON_EMBLEM - 14;
    for (let size = MENU.card.descSize; body.y + body.height > limit && size > SMALL_MIN; size--) body.style.fontSize = size;
    if (open) this.addCleared(content, mapId, cleared, width);
    this.paint();
  }

  /** A row of the difficulty emblems this map offers, bright where a run has been won, with a small caption. */
  private addCleared(content: Content, mapId: string, cleared: Partial<Record<DifficultyId, number>>, width: number): void {
    const art = artStore();
    const levels = difficultyOrder(content);
    const offered = levels.filter((level) => mapDef(content, mapId).difficulties.includes(level));
    const caption = label(t('setup.cleared'), MENU.card.tagSize, UI_COLOR.dim, true);
    caption.anchor.set(0, 0.5);
    const total = caption.width + 14 + offered.length * (WON_EMBLEM + WON_GAP) - WON_GAP;
    const y = this.h - MENU.card.pad - WON_EMBLEM / 2 - 4;
    let x = (width - total) / 2;
    caption.position.set(x, y);
    this.content.addChild(caption);
    x += caption.width + 14;
    for (const level of offered) {
      const won = (cleared[level] ?? 0) > 0;
      const frame = difficultyEmblem(levels.indexOf(level));
      if (art?.has(frame)) {
        const icon = new Sprite(art.frame(frame));
        icon.anchor.set(0, 0.5);
        icon.scale.set(WON_EMBLEM / Math.max(icon.texture.width, icon.texture.height));
        icon.position.set(x, y);
        icon.alpha = won ? 1 : MENU.card.dimAlpha / 2;
        if (!won) icon.tint = 0x777777;
        this.content.addChild(icon);
      }
      x += WON_EMBLEM + WON_GAP;
    }
  }
}

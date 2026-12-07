import { Container, Graphics, NineSliceSprite, Rectangle, Sprite, type Texture } from 'pixi.js';
import { artStore } from '../../artStore';
import { UI_COLOR } from '../../theme';
import type { Focusable } from './MenuButton';
import { MENU } from './tuning';

/** Frame id of the lock mark drawn over cards and segments that cannot be picked yet. */
export const LOCK_FRAME = 'ui_lock_badge';

/** A lock mark `size` wide centred on the origin: the lock art, or a drawn padlock while it is missing. */
export function lockMark(size: number): Container {
  const art = artStore();
  if (art?.has(LOCK_FRAME)) {
    const sprite = new Sprite(art.frame(LOCK_FRAME));
    sprite.anchor.set(0.5);
    sprite.scale.set(size / Math.max(sprite.texture.width, sprite.texture.height));
    return sprite;
  }
  const g = new Graphics();
  const unit = size / 10;
  g.roundRect(-4 * unit, -unit, 8 * unit, 6 * unit, unit).fill(UI_COLOR.gold).stroke({ width: 3, color: UI_COLOR.black });
  g.arc(0, -unit, 2.6 * unit, Math.PI, 0).stroke({ width: unit * 1.2, color: UI_COLOR.gold });
  return g;
}

/** The panel plate art stretched to `w` x `h` as a 9-slice, drawn at `MENU.plate.scale` so its frame stays slim; null while missing. */
export function panelPlate(w: number, h: number): NineSliceSprite | null {
  const art = artStore();
  const { id, slice, scale } = MENU.plate;
  if (!art?.has(id)) return null;
  const plate = new NineSliceSprite({ texture: art.frame(id), leftWidth: slice, rightWidth: slice, topHeight: slice, bottomHeight: slice });
  plate.scale.set(scale);
  plate.width = w / scale;
  plate.height = h / scale;
  return plate;
}

/** A picture scaled to cover a `w` x `h` window and clipped to it with `radius` rounding. */
export function coverPicture(texture: Texture, w: number, h: number, radius: number): Container {
  const holder = new Container();
  const sprite = new Sprite(texture);
  const scale = Math.max(w / texture.width, h / texture.height);
  sprite.scale.set(scale);
  sprite.position.set((w - texture.width * scale) / 2, (h - texture.height * scale) / 2);
  const mask = new Graphics().roundRect(0, 0, w, h, radius).fill(0xffffff);
  holder.addChild(sprite, mask);
  holder.mask = mask;
  return holder;
}

/**
 * The shell of a pick card (a map, a leader): a panel that lifts and turns gold when selected, shows a
 * focus ring for keyboard and gamepad, and selects on tap. Subclasses fill `content`.
 */
export abstract class PickCard extends Container implements Focusable {
  readonly view = this;
  protected readonly content = new Container();
  private readonly back = new Graphics();
  private readonly ring = new Graphics();
  /** The storybook panel art behind the card, or null while it is missing (a drawn panel stands in). */
  private readonly plate: NineSliceSprite | null;
  protected selected = false;
  protected focused = false;
  protected hover = false;

  constructor(protected readonly w: number, protected readonly h: number, private readonly onPick: () => void, onHover: () => void) {
    super();
    this.addChild(this.ring, this.content);
    this.plate = panelPlate(w, h);
    if (this.plate) this.content.addChild(this.plate);
    this.content.addChild(this.back);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new Rectangle(0, -MENU.card.selectedLift, w, h + MENU.card.selectedLift);
    this.on('pointertap', () => this.onPick());
    this.on('pointerover', () => {
      this.hover = true;
      onHover();
      this.paint();
    });
    this.on('pointerout', () => {
      this.hover = false;
      this.paint();
    });
  }

  box(): Rectangle {
    return new Rectangle(this.x, this.y, this.w, this.h);
  }

  press(): void {
    this.onPick();
  }

  isEnabled(): boolean {
    return true;
  }

  setSelected(on: boolean): void {
    this.selected = on;
    this.paint();
  }

  setFocused(on: boolean): void {
    this.focused = on;
    this.paint();
  }

  /** Whether the card is drawn as unavailable (still selectable, so its unlock text can be read). */
  protected locked = false;

  protected paint(): void {
    const { radius, line, selectedLift } = MENU.card;
    const lift = this.selected ? selectedLift : this.hover ? selectedLift / 3 : 0;
    this.content.y = -lift;
    this.back.clear().roundRect(0, 0, this.w, this.h, radius);
    if (this.plate) {
      if (this.selected) this.back.stroke({ width: line, color: MENU.color.selected });
    } else {
      this.back
        .fill(this.selected ? MENU.color.cardBackSelected : MENU.color.cardBack)
        .stroke({ width: this.selected ? line : line / 2, color: this.selected ? MENU.color.selected : MENU.color.idle });
    }
    const { pad, color, glowAlpha, line: ringLine } = MENU.focus;
    this.ring.clear();
    if (this.focused) this.ring.roundRect(-pad, -pad - lift, this.w + pad * 2, this.h + pad * 2, radius + pad).fill({ color, alpha: glowAlpha }).stroke({ width: ringLine, color });
  }
}

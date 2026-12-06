import { Container, Graphics, NineSliceSprite, Rectangle, Sprite, Text } from 'pixi.js';
import type { DustId } from '../../../data/itemSchema';
import { artStore, realFrame } from '../../artStore';
import { FONT_FAMILY, UI_COLOR } from '../../theme';
import { PlateFace, plateTexture, type PlateKind } from './plate';
import { INV } from './tuning';

export interface TextOpts {
  bold?: boolean;
  wrap?: number;
  align?: 'left' | 'center' | 'right';
}

/** One text style for the whole screen. Thai has no spaces, so wrapped text may break inside a word. */
export function txt(text: string, size: number, color: number = UI_COLOR.text, opts: TextOpts = {}): Text {
  const out = new Text({
    text,
    style: {
      fontFamily: FONT_FAMILY,
      fontSize: size,
      fill: color,
      fontWeight: opts.bold ? '800' : '600',
      stroke: { color: UI_COLOR.black, width: Math.ceil(size / 12) },
      wordWrap: opts.wrap !== undefined,
      wordWrapWidth: opts.wrap ?? 0,
      breakWords: true,
      align: opts.align ?? 'left',
      lineHeight: Math.round(size * 1.2),
    },
  });
  out.eventMode = 'none';
  return out;
}

const channel = (c: number, shift: number): number => (c >> shift) & 0xff;

/** `color` blended toward `other` by `k` (0 = color, 1 = other). */
export function mix(color: number, other: number, k: number): number {
  const part = (shift: number): number => Math.round(channel(color, shift) * (1 - k) + channel(other, shift) * k);
  return (part(16) << 16) | (part(8) << 8) | part(0);
}

export const darken = (color: number, k: number): number => mix(color, 0x000000, k);
export const lighten = (color: number, k: number): number => mix(color, 0xffffff, k);

export function roundBox(width: number, height: number, radius: number, fill: number, line: number, lineWidth: number, alpha = 1): Graphics {
  return new Graphics().roundRect(0, 0, width, height, radius).fill({ color: fill, alpha }).stroke({ width: lineWidth, color: line });
}

export type Tone = 'equip' | 'sell' | 'danger' | 'neutral' | 'forge';

/** A diamond of `size` (half-width) centred on the origin: the shape of every dust mark. */
export function drawDiamond(g: Graphics, size: number, color: number): Graphics {
  const edge = lighten(color, 0.45);
  return g.poly([0, -size, size * 0.8, 0, 0, size, -size * 0.8, 0]).fill(color).stroke({ width: Math.max(2, size / 7), color: edge });
}

/** A dust mark `size` wide centred on the origin: the `icon_dust_*` art, or the drawn diamond when it is missing. `pile` picks the sack art. */
export function dustMark(id: DustId, size: number, pile = false): Container {
  const tex = realFrame(pile ? `icon_dust_${id}_pile` : `icon_dust_${id}`);
  if (!tex) return drawDiamond(new Graphics(), size / 2, INV.dust.color[id]);
  const sprite = new Sprite(tex);
  sprite.anchor.set(0.5);
  sprite.scale.set(size / Math.max(tex.width, tex.height));
  sprite.eventMode = 'none';
  return sprite;
}

const ART_ID: Record<Tone, string> = { equip: 'btn_green', sell: 'btn_gold', forge: 'btn_gold', danger: 'btn_red', neutral: 'btn_purple' };

/** A big button: the HUD's 9-sliced pixel-art frames, with the old flat drawing as the fallback when the art is missing. */
export class Btn extends Container {
  private readonly face = new Graphics();
  private art: NineSliceSprite | null = null;
  private readonly caption: Text;
  private enabled = true;
  private down = false;
  private tone: Tone = 'neutral';
  private gem: Container = new Container();
  private hasGem = false;
  private plate: PlateKind | null = null;
  private plateFace: PlateFace | null = null;
  private text: string;

  constructor(private readonly w: number, private readonly h: number, text: string, private readonly onPress: () => void) {
    super();
    this.text = text;
    this.caption = txt(text, INV.text.body, UI_COLOR.text, { bold: true, align: 'center' });
    this.caption.anchor.set(0.5);
    this.addChild(this.face, this.caption, this.gem);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    // The whole face is the touch target, whatever the caption's size.
    this.hitArea = new Rectangle(0, 0, w, h);
    this.on('pointertap', () => {
      if (this.enabled) this.onPress();
    });
    this.on('pointerdown', () => this.press(true));
    for (const name of ['pointerup', 'pointerupoutside', 'pointerout'] as const) this.on(name, () => this.press(false));
    this.draw();
  }

  private press(down: boolean): void {
    if (this.down === down) return;
    this.down = down;
    this.draw();
  }

  /** The frame id for the current tone and state; red has no disabled art, so purple's stands in. */
  private frameId(): string {
    const base = ART_ID[this.tone];
    if (!this.enabled) return base === 'btn_red' ? 'btn_purple_disabled' : `${base}_disabled`;
    return this.down ? `${base}_pressed` : base;
  }

  /** Draws the button on an emblem plate (`btn_item_<kind>_*`); without that art it keeps its tone's look. */
  setPlate(kind: PlateKind | null): void {
    this.plate = kind;
    this.draw();
  }

  private drawPlate(kind: PlateKind): boolean {
    const state = !this.enabled ? 'disabled' : this.down ? 'pressed' : 'normal';
    const tex = plateTexture(kind, state);
    if (!tex) return false;
    if (!this.plateFace) {
      this.plateFace = new PlateFace(tex, this.w, this.h);
      this.addChildAt(this.plateFace, 0);
    }
    this.plateFace.setTexture(tex);
    this.plateFace.visible = true;
    this.face.visible = false;
    if (this.art) this.art.visible = false;
    this.alpha = 1;
    this.caption.alpha = this.enabled ? 1 : INV.button.disabledAlpha + 0.3;
    const { x0, x1 } = this.plateFace.textSpan;
    const iconRoom = this.hasGem ? INV.plate.icon + INV.plate.gap : 0;
    const drop = this.down && this.enabled ? INV.plate.pressDrop : 0;
    this.fit(x1 - x0 - iconRoom);
    // Icon and caption sit together, centred in the flat area.
    const start = x0 + (x1 - x0 - iconRoom - this.caption.width) / 2;
    const y = this.h / 2 - INV.button.textLift + drop;
    this.caption.position.set(start + iconRoom + this.caption.width / 2, y);
    this.gem.position.set(start + INV.plate.icon / 2, this.h / 2 + drop);
    this.gem.alpha = this.enabled ? 1 : INV.button.disabledAlpha + 0.3;
    return true;
  }

  private draw(): void {
    if (this.plate && this.drawPlate(this.plate)) return;
    if (this.plateFace) this.plateFace.visible = false;
    this.gem.alpha = 1;
    const store = artStore();
    const id = this.frameId();
    if (store?.has(id)) {
      const { slice } = INV.button;
      if (!this.art) {
        this.art = new NineSliceSprite({ texture: store.frame(id), leftWidth: slice, rightWidth: slice, topHeight: slice, bottomHeight: slice });
        this.art.width = this.w;
        this.art.height = this.h;
        this.addChildAt(this.art, 0);
      }
      this.art.texture = store.frame(id);
      this.art.visible = true;
      this.face.visible = false;
      this.alpha = 1;
      this.caption.alpha = this.enabled ? 1 : INV.button.disabledAlpha + 0.3;
    } else {
      const { color } = INV;
      const fill = { equip: color.equip, sell: color.sell, danger: color.danger, neutral: color.neutral, forge: color.forge }[this.tone];
      const edge = { equip: color.equipEdge, sell: color.sellEdge, danger: color.dangerEdge, neutral: color.neutralEdge, forge: color.forgeEdge }[this.tone];
      this.face.clear().roundRect(0, 0, this.w, this.h, INV.button.radius).fill(fill).stroke({ width: INV.button.line, color: edge });
      this.face.visible = true;
      this.alpha = this.enabled ? 1 : INV.button.disabledAlpha;
      this.caption.alpha = 1;
      if (this.art) this.art.visible = false;
    }
    const shift = this.hasGem ? INV.forge.captionShift : 0;
    this.caption.position.set(this.w / 2 + shift, this.h / 2 - INV.button.textLift);
    this.fit(this.w - 2 * INV.button.padX - Math.abs(shift) * 2);
  }

  /** Shrinks the caption to one line inside `room`; at the minimum size it wraps instead. */
  private fit(room: number): void {
    const style = this.caption.style;
    style.wordWrap = false;
    this.caption.text = this.text;
    let size = INV.text.body;
    style.fontSize = size;
    while (this.caption.width > room && size > INV.button.minText) {
      size -= 1;
      style.fontSize = size;
      style.lineHeight = Math.round(size * 1.2);
      style.stroke = { color: UI_COLOR.black, width: Math.ceil(size / 12) };
    }
    if (this.caption.width > room) {
      style.wordWrap = true;
      style.wordWrapWidth = room;
    }
  }

  /** Marks the button with a dust icon (the drawn diamond without that art); null removes it. */
  setGem(dust: DustId | null): void {
    this.hasGem = dust !== null;
    this.removeChild(this.gem).destroy({ children: true });
    this.gem = dust === null ? new Container() : dustMark(dust, this.plate ? INV.plate.icon : INV.forge.gemSize * 2);
    this.gem.position.set(INV.forge.gemInset, this.h / 2);
    this.addChild(this.gem);
    this.draw();
  }

  setText(text: string): void {
    this.text = text;
    this.draw();
  }

  setTone(tone: Tone): void {
    if (tone === this.tone) return;
    this.tone = tone;
    this.draw();
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.cursor = enabled ? 'pointer' : 'default';
    this.draw();
  }
}

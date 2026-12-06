import { Container, Graphics, Text } from 'pixi.js';
import { FONT_FAMILY, UI_COLOR } from '../../theme';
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

export type Tone = 'equip' | 'sell' | 'danger' | 'neutral';

/** A big flat button: drawn, not 9-sliced, so its text size and tone are free. */
export class Btn extends Container {
  private readonly face = new Graphics();
  private readonly caption: Text;
  private enabled = true;
  private tone: Tone = 'neutral';

  constructor(private readonly w: number, private readonly h: number, text: string, private readonly onPress: () => void) {
    super();
    this.caption = txt(text, INV.text.body, UI_COLOR.text, { bold: true, wrap: w - 24, align: 'center' });
    this.caption.anchor.set(0.5);
    this.addChild(this.face, this.caption);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', () => {
      if (this.enabled) this.onPress();
    });
    this.draw();
  }

  private draw(): void {
    const { color } = INV;
    const fill = { equip: color.equip, sell: color.sell, danger: color.danger, neutral: color.neutral }[this.tone];
    const edge = { equip: color.equipEdge, sell: color.sellEdge, danger: color.dangerEdge, neutral: color.neutralEdge }[this.tone];
    this.face.clear().roundRect(0, 0, this.w, this.h, INV.button.radius).fill(fill).stroke({ width: INV.button.line, color: edge });
    this.caption.position.set(this.w / 2, this.h / 2);
  }

  setText(text: string): void {
    this.caption.text = text;
  }

  setTone(tone: Tone): void {
    if (tone === this.tone) return;
    this.tone = tone;
    this.draw();
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.alpha = enabled ? 1 : INV.button.disabledAlpha;
    this.cursor = enabled ? 'pointer' : 'default';
  }
}

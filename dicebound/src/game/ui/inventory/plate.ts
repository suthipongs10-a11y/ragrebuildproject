import { Container, NineSliceSprite, Rectangle, Texture } from 'pixi.js';
import { realFrame } from '../../artStore';
import { INV } from './tuning';

export type PlateKind = 'equip' | 'unequip' | 'sell' | 'smelt' | 'upgrade';
export type PlateState = 'normal' | 'pressed' | 'disabled';

const trimmed = new Map<string, { base: Texture; cut: Texture }>();

/** The plate's texture without its empty side margins, or null when the art is missing. */
export function plateTexture(kind: PlateKind, state: PlateState): Texture | null {
  const id = `btn_item_${kind}_${state}`;
  const base = realFrame(id);
  if (!base) return null;
  const hit = trimmed.get(id);
  if (hit && hit.base === base) return hit.cut;
  const { trim, texW, texH } = INV.plate;
  const cut = new Texture({ source: base.source, frame: new Rectangle(base.frame.x + trim, base.frame.y, texW, texH) });
  trimmed.set(id, { base, cut });
  return cut;
}

/**
 * A button plate with an emblem socket at its left: scaled uniformly to the button's height, with only the flat middle
 * stretched, so the emblem stays round whatever the width.
 */
export class PlateFace extends Container {
  private readonly slice: NineSliceSprite;
  private readonly unit: number;

  constructor(texture: Texture, private readonly w: number, h: number) {
    super();
    const P = INV.plate;
    this.unit = h / P.texH;
    this.slice = new NineSliceSprite({ texture, leftWidth: P.left, rightWidth: P.right, topHeight: P.edge, bottomHeight: P.edge });
    this.slice.width = w / this.unit;
    this.slice.height = P.texH;
    this.scale.set(this.unit);
    this.addChild(this.slice);
  }

  setTexture(texture: Texture): void {
    this.slice.texture = texture;
  }

  /** The flat area right of the socket and left of the end cap, in the button's own pixels. */
  get textSpan(): { x0: number; x1: number } {
    const P = INV.plate;
    return { x0: P.socket * this.unit + P.gap, x1: this.w - (P.texW - P.capStart) * this.unit };
  }
}

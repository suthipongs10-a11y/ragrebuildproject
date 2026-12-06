import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { realFrame } from '../../artStore';
import type { Rarity } from '../../../data/gameSchema';
import { INV } from './tuning';

interface Spec {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  hx: number;
  hy: number;
  sy: number;
}

/**
 * The item card's border from `ui_item_card_<rarity>`: the four corners stay at their natural size, the edges and the
 * dark middle stretch, and the ornament in the middle of each edge (gems, leaves, wings) is cut out and kept unstretched.
 * Returns null when the art is missing.
 */
export function buildCardFrame(name: Rarity | 'plain', w: number, h: number): Container | null {
  const base = realFrame(`ui_item_card_${name}`);
  const spec: Spec | undefined = INV.cardFrame[name];
  if (!base || !spec) return null;
  const out = new Container();
  const piece = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number): void => {
    if (sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0) return;
    const tex = new Texture({ source: base.source, frame: new Rectangle(base.frame.x + spec.x + sx, base.frame.y + spec.y + sy, sw, sh) });
    const s = new Sprite(tex);
    s.position.set(Math.round(dx), Math.round(dy));
    s.width = Math.round(dw);
    s.height = Math.round(dh);
    out.addChild(s);
  };
  const { w: tw, h: th, cx, cy, hx, hy } = spec;
  const sideY = th / 2 + spec.sy;
  const mx = w / 2;
  const my = h / 2;
  piece(cx, cy, tw - 2 * cx, th - 2 * cy, cx, cy, w - 2 * cx, h - 2 * cy);
  piece(0, 0, cx, cy, 0, 0, cx, cy);
  piece(tw - cx, 0, cx, cy, w - cx, 0, cx, cy);
  piece(0, th - cy, cx, cy, 0, h - cy, cx, cy);
  piece(tw - cx, th - cy, cx, cy, w - cx, h - cy, cx, cy);
  // Top and bottom edges: strip, ornament, strip.
  for (const [sy, dy] of [[0, 0], [th - cy, h - cy]] as const) {
    if (hx === 0) {
      piece(cx, sy, tw - 2 * cx, cy, cx, dy, w - 2 * cx, cy);
      continue;
    }
    piece(cx, sy, tw / 2 - hx - cx, cy, cx, dy, mx - hx - cx, cy);
    piece(tw / 2 - hx, sy, hx * 2, cy, mx - hx, dy, hx * 2, cy);
    piece(tw / 2 + hx, sy, tw / 2 - hx - cx, cy, mx + hx, dy, w - mx - hx - cx, cy);
  }
  // Left and right edges.
  for (const [sx, dx] of [[0, 0], [tw - cx, w - cx]] as const) {
    if (hy === 0) {
      piece(sx, cy, cx, th - 2 * cy, dx, cy, cx, h - 2 * cy);
      continue;
    }
    piece(sx, cy, cx, sideY - hy - cy, dx, cy, cx, my - hy - cy);
    piece(sx, sideY - hy, cx, hy * 2, dx, my - hy, cx, hy * 2);
    piece(sx, sideY + hy, cx, th - cy - sideY - hy, dx, my + hy, cx, h - my - hy - cy);
  }
  return out;
}

import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import { realFrame } from '../../artStore';
import { INV } from './tuning';

export type HelperCardState = 'available' | 'owned' | 'locked';

/**
 * A helper card from `ui_helper_card_<state>` (360x560 art) at `w` x `h`: the arched window and its top stay at their natural
 * proportions, a slice of the straight window sides is cut out to save height, only the flat plain band under them stretches, and the bottom edge is kept. The owned art carries a printed
 * row of stars; it falls in the cut-away band, so the drawn stars are the only ones. Null when the art is missing.
 */
export function buildHelperCard(state: HelperCardState, w: number, h: number): Container | null {
  const base = realFrame(`ui_helper_card_${state}`);
  if (!base) return null;
  const F = INV.altar.frame;
  const u = w / base.width;
  const out = new Container();
  const band = (from: number, to: number, y: number, height: number): void => {
    const tex = new Texture({ source: base.source, frame: new Rectangle(base.frame.x, base.frame.y + from, base.width, to - from) });
    const s = new Sprite(tex);
    s.position.set(0, Math.round(y));
    s.width = w;
    s.height = Math.round(height);
    out.addChild(s);
  };
  const bottom = (base.height - F.bottomFrom) * u;
  const [cutFrom, cutTo] = F.cut;
  const top = (F.top - (cutTo - cutFrom)) * u;
  band(0, cutFrom, 0, cutFrom * u);
  band(cutTo, F.top, cutFrom * u - 1, top - cutFrom * u + 1);
  band(F.midFrom, F.bottomFrom, top - 1, h - bottom - top + 2);
  band(F.bottomFrom, base.height, h - bottom, bottom);
  return out;
}

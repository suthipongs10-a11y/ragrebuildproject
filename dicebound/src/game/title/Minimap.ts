import { Container, Graphics, Sprite } from 'pixi.js';
import { TITLE_ART } from '../anim/titleArt';
import { TITLE } from '../anim/titleTuning';
import { makeMarker, titleTexture } from './draw';
import type { TitleStop } from './realms';
import type { Beat } from './timeline';

const PANEL = { fill: 0x0a0410, fillAlpha: 0.6, line: 0xf2b134, lineAlpha: 0.7, lineWidth: 3, radius: 18, mapAlpha: 0.55, pathAlpha: 0.55, pathWidth: 3, dash: 10, gap: 10 };
const RING = { color: 0xfff1c9, width: 3, grow: 1.6 };
const CURRENT_LIFT = 1;

/** A small overview of the five realms in the corner: the pins, the road between them, and where the tour is now. */
export class Minimap extends Container {
  private readonly pins: Container[] = [];
  private readonly ring = new Graphics();

  constructor(private readonly stops: TitleStop[]) {
    super();
    const m = TITLE.mini;
    this.position.set(m.x, m.y);
    const panel = new Graphics().roundRect(0, 0, m.w, m.h, PANEL.radius).fill({ color: PANEL.fill, alpha: PANEL.fillAlpha });
    this.addChild(panel);
    const map = titleTexture(TITLE_ART.worldMap);
    if (map) {
      const sprite = new Sprite(map);
      sprite.width = m.w;
      sprite.height = m.h;
      sprite.alpha = PANEL.mapAlpha;
      const mask = new Graphics().roundRect(0, 0, m.w, m.h, PANEL.radius).fill(0xffffff);
      sprite.mask = mask;
      this.addChild(sprite, mask);
    }
    const at = (stop: TitleStop): { x: number; y: number } => ({ x: m.pad + stop.centre.x * (m.w - m.pad * 2), y: m.pad + stop.centre.y * (m.h - m.pad * 2) });
    const path = new Graphics();
    stops.forEach((stop, i) => {
      const a = at(stop);
      if (i === 0) return path.moveTo(a.x, a.y);
      dashTo(path, at(stops[i - 1] ?? stop), a);
    });
    path.stroke({ width: PANEL.pathWidth, color: PANEL.line, alpha: PANEL.pathAlpha });
    this.addChild(path, new Graphics().roundRect(0, 0, m.w, m.h, PANEL.radius).stroke({ width: PANEL.lineWidth, color: PANEL.line, alpha: PANEL.lineAlpha }), this.ring);
    for (const stop of stops) {
      const pin = makeMarker(stop.kind, m.pin);
      const p = at(stop);
      pin.position.set(p.x, p.y + m.pin / 2);
      this.pins.push(pin);
      this.addChild(pin);
    }
  }

  update(timeMs: number, beat: Beat, reduced: boolean): void {
    const m = TITLE.mini;
    this.pins.forEach((pin, i) => pin.scale.set(i === beat.stop ? m.pinCurrent / m.pin : 1));
    const stop = this.stops[beat.stop];
    const pin = this.pins[beat.stop];
    this.ring.clear();
    if (!stop || !pin || reduced) return;
    const p = ((timeMs % m.ringMs) / m.ringMs);
    this.ring.circle(pin.x, pin.y - m.pinCurrent * CURRENT_LIFT * 0.5, (m.pinCurrent / 2) * (1 + (RING.grow - 1) * p)).stroke({ width: RING.width, color: RING.color, alpha: 1 - p });
  }
}

/** A dashed line from `a` to `b` on a path that is already being drawn. */
function dashTo(g: Graphics, a: { x: number; y: number }, b: { x: number; y: number }): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const step = PANEL.dash + PANEL.gap;
  for (let d = 0; d < len; d += step) {
    const e = Math.min(len, d + PANEL.dash);
    g.moveTo(a.x + (dx * d) / len, a.y + (dy * d) / len).lineTo(a.x + (dx * e) / len, a.y + (dy * e) / len);
  }
}

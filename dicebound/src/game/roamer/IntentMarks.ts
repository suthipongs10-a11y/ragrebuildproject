import { Container, Graphics } from 'pixi.js';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { label } from '../ui/widgets';
import type { Point } from '../views/arcMath';

const I = ROAMER_TUNING.intent;
const B = I.badge;
const MAX_TILES = 16;

/**
 * A wanderer's next move, shown at all times: a pair of paw dots on every tile it means to step on, a ring where it
 * means to stop, and a badge over its head (the step count, or a short word for resting, sniffing, leaving...).
 * The dots live on `ground` (under the roamers), the badge on `badge` (over them). Everything is built once.
 */
export class IntentMarks {
  readonly ground = new Container();
  readonly badge = new Container();
  private readonly dots: Graphics[] = [];
  private readonly ring = new Graphics();
  private readonly plate = new Graphics();
  private readonly text = label('', B.font, 0xffffff, true);
  private shownText = '';
  private shownColor = -1;

  constructor() {
    this.ground.eventMode = 'none';
    this.badge.eventMode = 'none';
    this.ring.circle(0, 0, I.stopRing).stroke({ width: I.stopLine + I.dotLine * 2, color: 0x000000, alpha: 0.6 }).circle(0, 0, I.stopRing).stroke({ width: I.stopLine, color: 0xffffff });
    this.ring.alpha = I.stopAlpha;
    this.text.anchor.set(0.5);
    this.badge.addChild(this.plate, this.text);
    this.ground.addChild(this.ring);
  }

  private dot(i: number): Graphics {
    let g = this.dots[i];
    if (!g) {
      const half = I.pairGap / 2;
      // Two small pads side by side, one a step ahead of the other: reads as a footprint at any tile size.
      g = new Graphics().circle(-half, 2, I.dot).circle(half, -2, I.dot).fill({ color: 0xffffff }).stroke({ width: I.dotLine, color: 0x000000, alpha: 0.7 });
      this.dots[i] = g;
      this.ground.addChild(g);
    }
    return g;
  }

  /** Dots on `path` (tile centres), the stop ring on its last tile, and the badge text in `color`. */
  show(path: readonly Point[], color: number, text: string): void {
    const count = Math.min(path.length, MAX_TILES);
    for (let i = 0; i < Math.max(count, this.dots.length); i++) {
      const at = i < count ? path[i] : undefined;
      if (!at) {
        const g = this.dots[i];
        if (g) g.visible = false;
        continue;
      }
      const g = this.dot(i);
      g.visible = true;
      g.tint = color;
      g.alpha = I.alpha * (0.55 + (0.45 * (i + 1)) / count);
      g.position.set(at.x, at.y + I.dotDrop);
    }
    const stop = count > 0 ? path[count - 1] : undefined;
    this.ring.visible = stop !== undefined;
    if (stop) {
      this.ring.tint = color;
      this.ring.position.set(stop.x, stop.y + I.dotDrop);
    }
    this.setBadge(text, color);
    this.ground.visible = true;
    this.badge.visible = text !== '';
  }

  private setBadge(text: string, color: number): void {
    if (text === this.shownText && color === this.shownColor) return;
    this.shownText = text;
    this.shownColor = color;
    this.text.text = text;
    this.text.style.fill = color;
    const w = Math.max(this.text.width + B.padX * 2, this.text.height + B.padY * 2);
    const h = this.text.height + B.padY * 2;
    this.text.position.set(0, 0);
    this.plate.clear().roundRect(-w / 2, -h / 2, w, h, B.radius).fill({ color: B.plate, alpha: B.plateAlpha }).stroke({ width: B.line, color });
  }

  /** The badge by the wanderer standing with its feet at (x, y). */
  placeBadge(x: number, y: number): void {
    this.badge.position.set(x + B.dx, y + B.dy);
  }

  hide(): void {
    this.ground.visible = false;
    this.badge.visible = false;
  }
}

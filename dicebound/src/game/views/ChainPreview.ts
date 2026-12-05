import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { CHAIN_COLOR } from '../theme';
import type { Point } from './ChainBolt';

const TAU = Math.PI * 2;

/** The faint promise before a move: an outline on every tile that would chain, and a thin arc to it. */
export class ChainPreview extends Container {
  private readonly art = new Graphics();
  private clock = 0;

  constructor(private readonly tileHalf: number) {
    super();
    this.eventMode = 'none';
    this.addChild(this.art);
    this.visible = false;
  }

  /** Each link is the tile outlined plus the point its arc leaves from; `centre` bends arcs outward. */
  show(links: Array<{ at: Point; from: Point }>, centre: Point): void {
    const { outline, outlineAlpha, pad, radius, arc, arcAlpha, bulge, inset } = TUNING.combo.preview;
    this.art.clear();
    this.visible = links.length > 0;
    const half = this.tileHalf + pad;
    for (const { at, from } of links) {
      this.art.roundRect(at.x - half, at.y - half, half * 2, half * 2, radius).stroke({ width: outline, color: CHAIN_COLOR.glow, alpha: outlineAlpha });
      const dx = at.x - from.x;
      const dy = at.y - from.y;
      const length = Math.hypot(dx, dy) || 1;
      const ux = dx / length;
      const uy = dy / length;
      const a = { x: from.x + ux * inset, y: from.y + uy * inset };
      const b = { x: at.x - ux * inset, y: at.y - uy * inset };
      // Bend away from the middle of the board so the arc hugs the ring instead of cutting across the die.
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const side = (mid.x - centre.x) * -uy + (mid.y - centre.y) * ux >= 0 ? 1 : -1;
      this.art.moveTo(a.x, a.y).quadraticCurveTo(mid.x - uy * length * bulge * side, mid.y + ux * length * bulge * side, b.x, b.y).stroke({ width: arc, color: CHAIN_COLOR.glow, alpha: arcAlpha });
    }
  }

  hide(): void {
    this.visible = false;
    this.art.clear();
  }

  update(deltaMs: number): void {
    if (!this.visible) return;
    this.clock += deltaMs;
    const { pulsePeriod, pulseDepth } = TUNING.combo.preview;
    this.alpha = prefersReducedMotion() ? 1 : 1 - pulseDepth * (0.5 - 0.5 * Math.sin((this.clock / pulsePeriod) * TAU));
  }
}

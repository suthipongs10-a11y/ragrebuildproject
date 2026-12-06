import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { CHAIN_COLOR } from '../theme';
import { arcBetween, arcPoint, type Arc, type Point } from './arcMath';

const TAU = Math.PI * 2;
const MAX_DOTS = 16;
const GLOW_BANDS = 3;

/** One bright pulse: a soft halo under a white heart, built once. */
function pulseDot(): Graphics {
  const { dot, dotGlow, dotGlowAlpha } = TUNING.combo.preview;
  const g = new Graphics();
  for (let i = 0; i < GLOW_BANDS; i++) g.circle(0, 0, dot + (dotGlow * (GLOW_BANDS - i)) / GLOW_BANDS).fill({ color: CHAIN_COLOR.glow, alpha: dotGlowAlpha / GLOW_BANDS });
  g.circle(0, 0, dot).fill({ color: CHAIN_COLOR.core });
  g.blendMode = 'add';
  return g;
}

/** The promise before a move: every tile that would chain is outlined and washed, an arc runs to it, and pulses travel along the arcs. */
export class ChainPreview extends Container {
  private readonly art = new Graphics();
  private readonly dots: Graphics[] = [];
  private arcs: Arc[] = [];
  private clock = 0;

  constructor(private readonly tileHalf: number) {
    super();
    this.eventMode = 'none';
    this.addChild(this.art);
    for (let i = 0; i < MAX_DOTS; i++) {
      const dot = pulseDot();
      dot.visible = false;
      this.dots.push(dot);
      this.addChild(dot);
    }
    this.visible = false;
  }

  /** Each link is the tile outlined plus the point its arc leaves from; `centre` is where the arcs bow toward. */
  show(links: Array<{ at: Point; from: Point }>, centre: Point): void {
    const p = TUNING.combo.preview;
    this.art.clear();
    this.visible = links.length > 0;
    const half = this.tileHalf + p.pad;
    this.arcs = links.map(({ at, from }) => arcBetween(from, at, centre, p.bulge, p.bulgeMax, p.inset));
    // Arcs first so the tile outlines sit on top of where they end.
    for (const arc of this.arcs) {
      for (const [width, alpha, color] of [[p.arcGlow, p.arcGlowAlpha, CHAIN_COLOR.glow], [p.arc, p.arcAlpha, CHAIN_COLOR.glow], [p.coreWidth, 1, p.core]] as const) {
        this.art.moveTo(arc.a.x, arc.a.y).quadraticCurveTo(arc.c.x, arc.c.y, arc.b.x, arc.b.y).stroke({ width, color, alpha, cap: 'round' });
      }
    }
    for (const { at } of links) {
      this.art.roundRect(at.x - half, at.y - half, half * 2, half * 2, p.radius).fill({ color: CHAIN_COLOR.glow, alpha: p.wash });
      this.art.roundRect(at.x - half, at.y - half, half * 2, half * 2, p.radius).stroke({ width: p.outline, color: CHAIN_COLOR.glow, alpha: p.outlineAlpha });
      this.art.roundRect(at.x - half, at.y - half, half * 2, half * 2, p.radius).stroke({ width: p.coreWidth * 1.4, color: p.core, alpha: p.outlineAlpha });
    }
    this.dots.forEach((dot, i) => (dot.visible = !prefersReducedMotion() && i < this.arcs.length));
  }

  hide(): void {
    this.visible = false;
    this.art.clear();
    this.arcs = [];
    for (const dot of this.dots) dot.visible = false;
  }

  update(deltaMs: number): void {
    if (!this.visible) return;
    this.clock += deltaMs;
    const { pulsePeriod, pulseDepth, travel, travelStagger } = TUNING.combo.preview;
    const calm = prefersReducedMotion();
    this.art.alpha = calm ? 1 : 1 - pulseDepth * (0.5 - 0.5 * Math.sin((this.clock / pulsePeriod) * TAU));
    if (calm) return;
    this.arcs.forEach((arc, i) => {
      const dot = this.dots[i];
      if (!dot) return;
      const t = (this.clock / travel + i * travelStagger) % 1;
      const at = arcPoint(arc, t);
      dot.position.set(at.x, at.y);
      // Swells in the middle of the run, thin at both ends.
      dot.scale.set(0.5 + 0.8 * Math.sin(Math.PI * t));
    });
  }
}

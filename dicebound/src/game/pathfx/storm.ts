import { Graphics } from 'pixi.js';
import { PATH_FX } from '../anim/pathFxTuning';
import { aimAt, countOf, type PathFxCtx, type Spot } from './types';

const F = PATH_FX.storm;

/** A jagged line from `from` to `to`, nudged sideways at every joint. */
function zigzag(c: PathFxCtx, from: Spot, to: Spot, segments: number): Spot[] {
  const pts: Spot[] = [from];
  for (let i = 1; i < segments; i++) {
    const k = i / segments;
    pts.push({ x: from.x + (to.x - from.x) * k + (c.rand() - 0.5) * F.jitter * 2, y: from.y + (to.y - from.y) * k });
  }
  pts.push(to);
  return pts;
}

function strokeLine(g: Graphics, pts: Spot[], width: number, color: number, alpha: number): void {
  const [first, ...rest] = pts;
  if (!first) return;
  g.moveTo(first.x, first.y);
  for (const p of rest) g.lineTo(p.x, p.y);
  g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
}

/** Drumroll of the Sky Giants: forked bolts crack down on the foes one after another, each flickering out. */
export async function stormFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const n = countOf(c, F.bolts);
  const strikes = Array.from({ length: n }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(async () => {
      const to = aimAt(c, i, 40);
      const from = { x: to.x + (c.rand() - 0.5) * 220, y: F.startY };
      const main = zigzag(c, from, to, F.segments);
      const g = new Graphics();
      g.blendMode = 'add';
      strokeLine(g, main, F.glow, c.color, 0.45);
      strokeLine(g, main, F.core, F.bright, 1);
      if (c.rand() < F.forkChance) {
        const at = main[Math.floor(F.segments / 2)] as Spot;
        const end = { x: at.x + (c.rand() - 0.5) * 420, y: at.y + 180 + c.rand() * 120 };
        const fork = zigzag(c, at, end, F.forkLen);
        strokeLine(g, fork, F.glow * 0.6, c.color, 0.4);
        strokeLine(g, fork, F.core * 0.7, F.bright, 0.9);
      }
      kit.add(g);
      void kit.ring(to.x, to.y + 30, { ...F.ring, color: c.color, from: 0.3 });
      for (let k = 0; k < F.sparks; k++) {
        const a = (k / F.sparks) * Math.PI * 2;
        kit.parts.emit({ x: to.x, y: to.y, vx: Math.cos(a) * F.sparkSpeed, vy: Math.sin(a) * F.sparkSpeed, life: 300, size: 18, endSize: 3, color: F.bright, shape: 'spark', add: true });
      }
      if (i === 1 || n < 3) c.impact();
      await kit.life(g, F.life, (t) => (g.alpha = t < 0.5 ? 1 : 1 - (t - 0.5) * 2 + (c.rand() - 0.5) * F.flicker));
    }),
  );
  await Promise.all(strikes);
}

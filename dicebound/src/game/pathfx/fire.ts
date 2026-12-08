import { Graphics } from 'pixi.js';
import { PATH_FX } from '../anim/pathFxTuning';
import { easeIn } from '../anim/tween';
import type { FxKit } from '../skillfx/kit';
import { aimAt, centreOf, countOf, type PathFxCtx, type Spot } from './types';

const F = PATH_FX.fire;

/** A comet from up-left: a glowing head with a long tail, shedding embers as it falls. */
function comet(kit: FxKit, to: Spot, o: { r: number; fall: number; dx: number; dy: number; tail: number }, color: number): Promise<void> {
  const g = new Graphics();
  g.poly([0, -o.r * 0.9, -o.r * o.tail, 0, 0, o.r * 0.9]).fill({ color, alpha: 0.65 });
  g.circle(0, 0, o.r).fill(color);
  g.circle(0, 0, o.r * 0.6).fill(F.core);
  g.blendMode = 'add';
  g.rotation = Math.atan2(o.dy, o.dx);
  kit.add(g);
  return kit.life(g, o.fall, (t) => {
    const x = to.x - o.dx * (1 - t);
    const y = to.y - o.dy * (1 - t);
    g.position.set(x, y);
    if (t < 0.95) kit.parts.emit({ x, y, vx: -40, vy: 30, life: 280, size: o.r * 0.9, endSize: 2, color: F.hot, add: true });
  }, easeIn);
}

function landing(c: PathFxCtx, at: Spot, big: boolean): void {
  const { kit } = c;
  const ring = big ? F.bigRing : F.ring;
  void kit.ring(at.x, at.y + 30, { ...ring, color: c.color, from: 0.3 });
  void kit.star(at.x, at.y, { points: big ? 12 : 8, outer: big ? 150 : 56, inner: big ? 60 : 22, color: F.hot, time: big ? 380 : 240, spin: c.calm ? 0 : 1.2 });
  for (let i = 0; i < countOf(c, F.burst); i++) {
    const a = (i / F.burst) * Math.PI * 2;
    kit.parts.emit({ x: at.x, y: at.y, vx: Math.cos(a) * F.burstSpeed, vy: Math.sin(a) * F.burstSpeed * 0.7 - 60, gravity: 500, life: 520, size: big ? 22 : 14, endSize: 4, color: i % 2 ? F.hot : c.color, add: true });
  }
}

/** Starfall of Six Pips: five comets fall on the line, then a huge sixth lands in the middle and rings the whole side. */
export async function fireFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const small = Array.from({ length: countOf(c, F.comets) }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(() => comet(kit, aimAt(c, i, 50), { r: F.r, fall: F.fall, dx: F.dx, dy: F.dy, tail: F.tail }, c.color).then(() => landing(c, aimAt(c, i, 0), false))),
  );
  await kit.tweener.wait(F.comets * F.stagger);
  const mid = centreOf(c);
  const target = c.targets[0] ?? mid;
  await comet(kit, { x: (mid.x + target.x) / 2, y: target.y }, { r: F.big.r, fall: F.big.fall, dx: F.big.dx, dy: F.big.dy, tail: F.big.tail }, F.hot);
  c.impact();
  landing(c, { x: (mid.x + target.x) / 2, y: target.y }, true);
  // The scorch mark of a six-pip die, glowing on the ground.
  const pool = new Graphics();
  pool.ellipse(0, 0, F.scorch.rx, F.scorch.ry).fill({ color: c.color, alpha: 0.5 });
  pool.blendMode = 'add';
  pool.position.set(mid.x, target.y + 40);
  kit.add(pool);
  await Promise.all([...small, kit.life(pool, F.scorch.time, (t) => (pool.alpha = 1 - t))]);
}

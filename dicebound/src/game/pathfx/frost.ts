import { Graphics } from 'pixi.js';
import { PATH_FX } from '../anim/pathFxTuning';
import { easeIn } from '../anim/tween';
import { countOf, type PathFxCtx } from './types';

const F = PATH_FX.frost;

/** Winter's Last Roll: icicles rain over the side, each bursting into shards, then a frost wave rolls out. */
export async function frostFx(c: PathFxCtx): Promise<void> {
  const { kit, area } = c;
  const n = countOf(c, F.icicles);
  const falls = Array.from({ length: n }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(async () => {
      const x = area.x0 + ((i + c.rand() * 0.8) / n) * (area.x1 - area.x0);
      const y = area.y0 + 180 + c.rand() * (PATH_FX.ground - area.y0 - 180);
      const g = new Graphics();
      g.poly([0, F.len, -F.width / 2, 0, F.width / 2, 0]).fill(i % 3 ? F.ice : c.color).stroke({ width: 3, color: F.deep });
      g.poly([0, F.len, 0, 0, F.width / 2, 0]).fill({ color: 0xffffff, alpha: 0.35 });
      kit.add(g);
      await kit.life(g, F.fall, (t) => {
        g.position.set(x, F.startY + (y - F.startY) * t - F.len);
      }, easeIn);
      void kit.ring(x, y, { ...F.ring, color: F.ice, from: 0.3 });
      for (let k = 0; k < F.burst; k++) {
        const a = -Math.PI * (k / F.burst) - 0.1;
        kit.parts.emit({ x, y, vx: Math.cos(a) * F.burstSpeed, vy: Math.sin(a) * F.burstSpeed, gravity: 700, life: 460, size: 20, endSize: 4, color: k % 2 ? F.ice : c.color, shape: 'spark', add: true });
      }
      if (i === Math.floor(n * 0.4)) c.impact();
    }),
  );
  await kit.tweener.wait(F.stagger * n * 0.8);
  const mid = { x: (area.x0 + area.x1) / 2, y: PATH_FX.ground };
  void kit.ring(mid.x, mid.y, { ...F.wave, color: c.color, from: 0.3 });
  const haze = new Graphics().circle(0, 0, F.glow.size / 2).fill({ color: c.color, alpha: F.glow.alpha });
  haze.blendMode = 'add';
  haze.position.set(mid.x, mid.y - 120);
  kit.add(haze);
  await Promise.all([...falls, kit.life(haze, F.glow.time, (t) => (haze.alpha = 1 - t))]);
}

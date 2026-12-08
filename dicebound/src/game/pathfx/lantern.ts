import { Container, Graphics } from 'pixi.js';
import { PATH_FX } from '../anim/pathFxTuning';
import { easeOut } from '../anim/tween';
import { countOf, type PathFxCtx } from './types';

const F = PATH_FX.lantern;

function lanternNode(size: number, color: number): Container {
  const holder = new Container();
  const glow = new Graphics().circle(0, 0, size * 1.1).fill({ color, alpha: 0.35 });
  glow.blendMode = 'add';
  const body = new Graphics();
  body.roundRect(-size * 0.32, -size * 0.4, size * 0.64, size * 0.8, size * 0.2).fill(F.warm).stroke({ width: 3, color: F.deep });
  body.roundRect(-size * 0.22, -size * 0.55, size * 0.44, size * 0.15, 3).fill(F.deep);
  body.roundRect(-size * 0.22, size * 0.4, size * 0.44, size * 0.12, 3).fill(F.deep);
  body.ellipse(0, 0, size * 0.12, size * 0.22).fill({ color: 0xffffff, alpha: 0.9 });
  holder.addChild(glow, body);
  return holder;
}

/** Night of a Thousand Lanterns: lanterns drift up over the heroes in a warm glow, and a ring of light blooms under each. */
export async function lanternFx(c: PathFxCtx): Promise<void> {
  const { kit, area } = c;
  const n = countOf(c, F.count);
  const floats = Array.from({ length: n }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(() => {
      const x = area.x0 + ((i + 0.5) / n) * (area.x1 - area.x0);
      const node = lanternNode(F.size * (0.7 + c.rand() * 0.6), c.color);
      const phase = c.rand() * Math.PI * 2;
      kit.add(node);
      return kit.life(node, F.time, (t) => {
        node.position.set(x + Math.sin(t * 6 + phase) * F.sway, F.riseFrom + (F.riseTo - F.riseFrom) * t);
        node.alpha = t > 0.7 ? 1 - (t - 0.7) / 0.3 : Math.min(1, t * 6);
      }, easeOut);
    }),
  );
  await kit.tweener.wait(F.impactAt);
  c.impact();
  for (const hero of c.targets) {
    const glow = new Graphics().circle(0, 0, F.glowSize / 2).fill({ color: F.warm, alpha: F.glowAlpha });
    glow.blendMode = 'add';
    glow.position.set(hero.x, hero.y);
    kit.add(glow);
    void kit.life(glow, F.glowTime, (t) => (glow.alpha = (1 - t) * (t < 0.2 ? t / 0.2 : 1)));
    void kit.ring(hero.x, PATH_FX.ground + 20, { ...F.ring, color: c.color, from: 0.3 });
  }
  await Promise.all(floats);
}

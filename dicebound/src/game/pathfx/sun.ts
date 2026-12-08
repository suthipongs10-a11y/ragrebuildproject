import { Container, Graphics } from 'pixi.js';
import { PATH_FX } from '../anim/pathFxTuning';
import { easeIn, easeOut } from '../anim/tween';
import { centreOf, countOf, type PathFxCtx } from './types';

const F = PATH_FX.sun;
const S = F.seal;

/** The seal: two rings, a ring of rays and the six-pip die face (two columns of three) in the middle. */
function sealNode(color: number): Container {
  const holder = new Container();
  const g = new Graphics();
  g.circle(0, 0, S.radius).fill({ color: F.deep, alpha: 0.55 }).stroke({ width: S.ring, color });
  g.circle(0, 0, S.radius * 0.8).stroke({ width: S.ring / 2, color: F.white });
  for (let i = 0; i < S.rays; i++) {
    const a = (i / S.rays) * Math.PI * 2;
    const tip = (side: number): number[] => [Math.cos(a + side * 0.08) * S.radius * 0.8, Math.sin(a + side * 0.08) * S.radius * 0.8];
    g.poly([...tip(-1), Math.cos(a) * S.radius * 1.12, Math.sin(a) * S.radius * 1.12, ...tip(1)]).fill(color);
  }
  const pip = S.pipR;
  for (let i = 0; i < S.pips; i++) g.circle((i % 2 ? 1 : -1) * pip * 2.2, (Math.floor(i / 2) - 1) * pip * 2.6, pip).fill(F.white);
  g.blendMode = 'add';
  holder.addChild(g);
  return holder;
}

/** The Seventh Face: a golden die seal stamps down over the foes, a shockwave rolls out and beams of light rise. */
export async function sunFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const mid = centreOf(c);
  const seal = sealNode(F.gold);
  seal.position.set(mid.x, F.y);
  kit.add(seal);
  await kit.tweener.run(S.stamp, (t) => {
    seal.alpha = Math.min(1, t * 2);
    seal.scale.set(S.startScale + (1 - S.startScale) * t);
  }, easeIn);
  c.impact();
  void kit.ring(mid.x, PATH_FX.ground, { ...F.ring, color: F.gold, from: 0.3 });
  void kit.star(mid.x, F.y, { points: 16, outer: 330, inner: 150, color: F.white, time: 420, spin: c.calm ? 0 : 0.6 });
  const beams = countOf(c, F.beams);
  for (let i = 0; i < beams; i++) {
    const x = c.area.x0 + ((i + 0.5) / beams) * (c.area.x1 - c.area.x0);
    const beam = new Graphics().rect(-F.beamW / 2, -F.beamLen, F.beamW, F.beamLen).fill({ color: F.gold, alpha: 0.55 });
    beam.blendMode = 'add';
    beam.position.set(x, PATH_FX.ground + 30);
    kit.add(beam);
    void kit.life(beam, F.beamTime, (t) => {
      beam.scale.set(1 - t * 0.5, 0.4 + 0.6 * easeOut(Math.min(1, t * 2)));
      beam.alpha = 1 - t;
    });
  }
  await kit.tweener.run(S.hold, (t) => {
    if (!c.calm) seal.rotation = S.spin * t;
  });
  await kit.life(seal, S.fade, (t) => {
    seal.alpha = 1 - t;
    seal.scale.set(1 + t * 0.25);
  });
}

import { Graphics } from 'pixi.js';
import { PATH_FX } from '../anim/pathFxTuning';
import { easeIn, easeOut } from '../anim/tween';
import { aimAt, centreOf, countOf, type PathFxCtx } from './types';

const ADD = 'add';
const HALF = 0.5;

/** Stand-ins for the knight, warrior and archer ultimates (used until their `fx_ult_<class>_<key>` sheet is drawn). */

/** The Last Gate: a great arch of light rises over the team, a ring and a shield burst on every ally. */
export async function gateFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const F = PATH_FX.gate;
  const A = F.arch;
  const mid = centreOf(c);
  const arch = new Graphics();
  const path = (): Graphics => arch.moveTo(-A.w / 2, 0).lineTo(-A.w / 2, -A.h * 0.6).arc(0, -A.h * 0.6, A.w / 2, Math.PI, 0).lineTo(A.w / 2, 0);
  path().stroke({ width: A.pillar, color: c.color, join: 'round', cap: 'round' });
  path().stroke({ width: A.pillar * HALF, color: F.white, join: 'round', cap: 'round' });
  arch.blendMode = ADD;
  arch.position.set(mid.x, PATH_FX.ground);
  kit.add(arch);
  await kit.tweener.run(A.rise, (t) => {
    arch.alpha = Math.min(1, t * 2);
    arch.scale.set(A.startScale + (1 - A.startScale) * t);
  }, easeOut);
  c.impact();
  void kit.ring(mid.x, PATH_FX.ground, { ...F.ring, color: c.color, from: 0.3 });
  for (let i = 0; i < c.targets.length; i++) {
    const at = aimAt(c, i, 0);
    void kit.star(at.x, at.y, { points: 10, outer: 90, inner: 40, color: c.color, time: 420 });
    for (let k = 0; k < F.shards; k += 2) {
      const a = (k / F.shards) * Math.PI * 2;
      kit.parts.emit({ x: at.x, y: at.y, vx: Math.cos(a) * F.shardSpeed, vy: Math.sin(a) * F.shardSpeed, life: 460, size: 16, endSize: 3, color: k % 4 ? F.white : c.color, shape: 'spark', add: true });
    }
  }
  await kit.tweener.wait(A.hold);
  await kit.life(arch, A.fade, (t) => {
    arch.alpha = 1 - t;
  });
}

/** Debt Repaid in Thorns: crimson thorns erupt from the ground under the foes. */
export async function thornFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const F = PATH_FX.thorn;
  const n = countOf(c, F.spikes);
  const grows = Array.from({ length: n }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(async () => {
      const at = aimAt(c, i, F.width * 3);
      const len = F.len * (0.6 + c.rand() * 0.5);
      const g = new Graphics();
      g.poly([-F.width / 2, 0, 0, -len, F.width / 2, 0]).fill(i % 3 ? c.color : F.white).stroke({ width: 3, color: F.dark });
      g.poly([0, -len, 0, 0, F.width / 2, 0]).fill({ color: F.white, alpha: 0.35 });
      g.position.set(at.x, PATH_FX.ground);
      g.rotation = (c.rand() - HALF) * 0.5;
      g.blendMode = ADD;
      kit.add(g);
      void kit.ring(at.x, PATH_FX.ground, { ...F.ring, color: c.color, from: 0.3 });
      for (let k = 0; k < F.shards; k++) {
        const a = -Math.PI * (k / F.shards) - 0.2;
        kit.parts.emit({ x: at.x, y: PATH_FX.ground, vx: Math.cos(a) * F.shardSpeed, vy: Math.sin(a) * F.shardSpeed, gravity: 700, life: 420, size: 14, endSize: 3, color: c.color, shape: 'spark', add: true });
      }
      if (i === Math.floor(n * 0.4)) c.impact();
      await kit.tweener.run(F.rise, (t) => g.scale.set(1, easeOut(t)));
      await kit.tweener.wait(F.hold);
      await kit.life(g, F.fade, (t) => {
        g.alpha = 1 - t;
      }, easeIn);
    }),
  );
  await Promise.all(grows);
}

/** Moonsplitter Rampage: a blood-red crescent and three diagonal slashes cross the foes. */
export async function bloodFx(c: PathFxCtx): Promise<void> {
  const { kit, area } = c;
  const F = PATH_FX.blood;
  const mid = centreOf(c);
  const moon = new Graphics();
  moon.arc(0, 0, F.moon.r, Math.PI * 1.1, Math.PI * 1.9).stroke({ width: F.moon.line, color: c.color, cap: 'round' });
  moon.arc(0, 0, F.moon.r, Math.PI * 1.1, Math.PI * 1.9).stroke({ width: F.moon.line * HALF, color: F.white, cap: 'round' });
  moon.blendMode = ADD;
  moon.position.set(mid.x, F.moon.y);
  kit.add(moon);
  void kit.life(moon, F.moon.time, (t) => {
    moon.scale.set(0.6 + t * 0.9);
    moon.alpha = t < 0.3 ? t / 0.3 : 1 - (t - 0.3) / 0.7;
  }, easeOut);
  const slashes = countOf(c, F.slashes);
  for (let i = 0; i < slashes; i++) {
    const x = area.x0 + ((i + HALF) / slashes) * (area.x1 - area.x0);
    void kit.line(x - F.len / 4, PATH_FX.ground - F.drop, x + F.len / 4, PATH_FX.ground + F.sink, i % 2 ? F.white : c.color, F.width, F.time * 2);
    await kit.tweener.wait(F.stagger);
    if (i === 0) c.impact();
  }
  for (let i = 0; i < c.targets.length; i++) {
    const at = aimAt(c, i, 0);
    void kit.star(at.x, at.y, { points: 12, outer: 80, inner: 30, color: c.color, time: 360 });
    for (let k = 0; k < F.drops; k++) {
      const a = -Math.PI * (k / F.drops);
      kit.parts.emit({ x: at.x, y: at.y, vx: Math.cos(a) * F.dropSpeed, vy: Math.sin(a) * F.dropSpeed, gravity: 800, life: 520, size: 14, endSize: 3, color: c.color, shape: 'spark', add: true });
    }
  }
  await kit.tweener.wait(F.moon.time * HALF);
}

/** Six-Faced Judgment: a thread across the field, a golden slash cuts it and six pips burst out of the cut. */
export async function fateFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const F = PATH_FX.fate;
  const mid = centreOf(c);
  const y = F.y;
  void kit.line(mid.x - F.thread.len / 2, y, mid.x + F.thread.len / 2, y, F.white, F.thread.width, F.thread.time * 2);
  await kit.tweener.wait(F.thread.time);
  void kit.line(mid.x - F.slash.len / 3, y - F.slash.len / 4, mid.x + F.slash.len / 3, y + F.slash.len / 4, c.color, F.slash.width, F.slash.time * 2);
  await kit.tweener.wait(F.slash.time * HALF);
  c.impact();
  void kit.star(mid.x, y, { points: 14, outer: 220, inner: 80, color: F.white, time: 420, spin: c.calm ? 0 : 0.6 });
  const pips = countOf(c, F.pips);
  const nodes = Array.from({ length: pips }, (_, i) => {
    const pip = new Graphics().circle(0, 0, F.pipR).fill(i % 2 ? F.white : c.color).stroke({ width: 3, color: F.dark });
    pip.blendMode = ADD;
    pip.position.set(mid.x, y);
    kit.add(pip);
    const a = (i / pips) * Math.PI * 2 - Math.PI / 2;
    return kit.life(pip, F.hold, (t) => {
      const k = easeOut(t);
      pip.position.set(mid.x + Math.cos(a) * F.ring * k, y + Math.sin(a) * F.ring * k * F.squash);
      pip.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
    });
  });
  for (let i = 0; i < c.targets.length; i++) {
    const at = aimAt(c, i, 0);
    void kit.line(mid.x, y, at.x, at.y, c.color, F.beam, F.hold);
  }
  void kit.ring(mid.x, PATH_FX.ground, { rx: F.burst * HALF, ry: F.burst * F.squash * HALF, color: c.color, line: F.beam, time: F.hold, from: 0.3, to: 1.4 });
  await Promise.all(nodes);
}

/** Snake Eyes Harvest: briar vines climb out of the ground under the foes and burst into spores. */
export async function brambleFx(c: PathFxCtx): Promise<void> {
  const { kit } = c;
  const F = PATH_FX.bramble;
  const n = countOf(c, F.vines);
  const grows = Array.from({ length: n }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(async () => {
      const at = aimAt(c, i, F.jitter * 6);
      const g = new Graphics();
      const points: number[] = [0, 0];
      for (let s = 1; s <= F.segments; s++) points.push((c.rand() - HALF) * F.jitter * 2, -(s / F.segments) * F.rise * (0.7 + c.rand() * 0.4));
      g.poly(points, false).stroke({ width: F.width + 6, color: F.dark, join: 'round', cap: 'round' });
      g.poly(points, false).stroke({ width: F.width, color: i % 3 ? c.color : F.white, join: 'round', cap: 'round' });
      g.position.set(at.x, PATH_FX.ground);
      g.blendMode = ADD;
      kit.add(g);
      if (i === Math.floor(n * 0.4)) c.impact();
      await kit.tweener.run(F.time, (t) => g.scale.set(1, easeOut(t)));
      for (let k = 0; k < F.spores; k++) {
        const a = -Math.PI * (k / F.spores) - 0.1;
        kit.parts.emit({ x: at.x, y: PATH_FX.ground - F.rise, vx: Math.cos(a) * F.sporeSpeed, vy: Math.sin(a) * F.sporeSpeed, gravity: 120, life: 620, size: 16, endSize: 4, color: k % 2 ? F.white : c.color, shape: 'spark', add: true });
      }
      await kit.tweener.wait(F.hold);
      await kit.life(g, F.hold, (t) => {
        g.alpha = 1 - t;
      });
    }),
  );
  await kit.tweener.wait(F.stagger * n * HALF);
  void kit.ring(centreOf(c).x, PATH_FX.ground, { ...F.ring, color: c.color, from: 0.3 });
  await Promise.all(grows);
}

/** Six Winds Barrage: a slanting rain of wind-wrapped arrows over the foes, wind rings at the end. */
export async function galeFx(c: PathFxCtx): Promise<void> {
  const { kit, area } = c;
  const F = PATH_FX.gale;
  const n = countOf(c, F.arrows);
  const falls = Array.from({ length: n }, (_, i) =>
    kit.tweener.wait(i * F.stagger).then(async () => {
      const at = aimAt(c, i, F.spread);
      const g = new Graphics();
      g.moveTo(-F.len, 0).lineTo(0, 0).stroke({ width: F.width + 5, color: F.dark, cap: 'round' });
      g.moveTo(-F.len, 0).lineTo(0, 0).stroke({ width: F.width, color: i % 3 ? c.color : F.white, cap: 'round' });
      g.poly([0, 0, -F.head, -F.head / 2, -F.head, F.head / 2]).fill(F.white);
      g.rotation = Math.atan2(F.dy, F.dx);
      g.blendMode = ADD;
      kit.add(g);
      const y = Math.min(at.y + F.land, PATH_FX.ground);
      await kit.life(g, F.fall, (t) => {
        g.position.set(at.x - F.dx * (1 - t), y - F.dy * (1 - t));
      }, easeIn);
      void kit.ring(at.x, y, { ...F.ring, color: c.color, from: 0.3 });
      if (i === Math.floor(n * 0.4)) c.impact();
    }),
  );
  await kit.tweener.wait(F.stagger * n * 0.8);
  const x = (area.x0 + area.x1) / 2;
  void kit.ring(x, PATH_FX.ground, { ...F.wind, color: c.color, from: 0.3 });
  void kit.ring(x, PATH_FX.ground - F.windLift, { ...F.wind, color: F.white, from: 0.2, alpha: 0.7 });
  await Promise.all(falls);
}

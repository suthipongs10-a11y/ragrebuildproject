import { Graphics } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { easeIn, easeOut } from '../anim/tween';
import { SKILL_COLOR } from '../theme';
import type { Actor } from '../views/Actor';
import type { FxKit } from './kit';
import { shape } from './kit';

const GROUND_SQUASH = 0.34;
const JAGS = [0.9, -1.1, 0.7, -0.8, 1.0, -0.6, 0.8, -1.0, 0.6];

/** The caster hops up and comes down hard; resolves at the moment it lands. */
export async function slamBody(kit: FxKit, actor: Actor, lift: number, up: number, down: number): Promise<void> {
  await kit.moveBody(actor, 0, -lift, up, easeOut);
  await kit.moveBody(actor, 0, 0, down, easeIn);
}

/** Jagged cracks fanning out over the ground from a point. */
export function groundCrack(kit: FxKit, x: number, y: number, color: number, size: number): Promise<void> {
  const { rays, rayLength, crack } = TUNING.skill.fx.slam;
  const g = shape(`crack${rays}:${rayLength}`, (c) => {
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2 + 0.2;
      const jag = JAGS[i % JAGS.length] ?? 1;
      const points = [0, 0];
      for (let s = 1; s <= 3; s++) {
        const reach = (rayLength * s) / 3;
        const bend = (jag * 0.18 * (s % 2 === 0 ? -1 : 1)) + angle;
        points.push(Math.cos(bend) * reach, Math.sin(bend) * reach);
      }
      c.poly(points, false).stroke({ width: 16, color: SKILL_COLOR.dark, alpha: 0.7, cap: 'round', join: 'round' });
      c.poly(points, false).stroke({ width: 8, color: 0xffffff, cap: 'round', join: 'round' });
    }
  });
  g.tint = color;
  g.position.set(x, y);
  g.scale.set(size, size * GROUND_SQUASH);
  kit.add(g);
  return kit.life(g, crack * 1.6, (t) => {
    g.scale.x = size * (0.4 + 0.6 * easeOut(Math.min(1, t * 3)));
    g.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
  });
}

/** A dark smudge with a lighter core, for impacts that should read without additive blending. */
export function scorch(kit: FxKit, x: number, y: number, radius: number, color: number): void {
  const g = new Graphics().ellipse(0, 0, radius, radius * GROUND_SQUASH).fill({ color: SKILL_COLOR.dark, alpha: 0.5 });
  g.ellipse(0, 0, radius * 0.6, radius * 0.6 * GROUND_SQUASH).fill({ color, alpha: 0.7 });
  g.position.set(x, y);
  kit.add(g);
  void kit.life(g, TUNING.skill.fx.slam.ring, (t) => {
    g.alpha = 1 - t;
  });
}

/** A ring of dust or sparks thrown out sideways along the ground. */
export function dustBurst(kit: FxKit, x: number, y: number, count: number, color: number, speed: number): void {
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const spread = 0.4 + (i / count) * 0.9;
    kit.parts.emit({ x, y, vx: side * speed * spread, vy: -speed * 0.5 * (1 - spread * 0.4), gravity: speed * 2.4, life: 480, size: 26, endSize: 8, color, shape: 'dot', alpha: 0.9 });
  }
}

import { Graphics } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { easeIn, easeOut } from '../anim/tween';
import { SKILL_COLOR } from '../theme';
import { shape } from './kit';
import { dustBurst, groundCrack, scorch, slamBody } from './shared';
import type { CastCtx, SkillFxDef } from './types';

const FX = TUNING.skill.fx;
const WHITE = 0xffffff;
const HIT_LIFT = 90;
const BODY_LIFT = 100;

function crescent(): Graphics {
  return shape('crescent', (c) => {
    const { radius: R, tipAngle: a } = FX.sweep;
    const d = R * 0.55;
    const r = Math.hypot(R * Math.cos(a) + d, R * Math.sin(a));
    const inner = Math.atan2(R * Math.sin(a), R * Math.cos(a) + d);
    const pts: number[] = [];
    const steps = 14;
    for (let i = 0; i <= steps; i++) {
      const th = -a + (2 * a * i) / steps;
      pts.push(Math.cos(th) * R, Math.sin(th) * R);
    }
    for (let i = 0; i <= steps; i++) {
      const th = inner - (2 * inner * i) / steps;
      pts.push(-d + Math.cos(th) * r, Math.sin(th) * r);
    }
    c.poly(pts).fill(SKILL_COLOR.steel).stroke({ width: 8, color: SKILL_COLOR.steelEdge, join: 'round' });
  });
}

/** Warrior: a wide crescent of steel sweeps across the whole enemy line. */
const sweepingSlash: SkillFxDef = {
  async windup(c) {
    const { kit } = c;
    const { time, ghosts, ghostGap, reach } = FX.sweep;
    const y = c.caster.y - BODY_LIFT;
    const from = c.caster.x + 60;
    const farthest = c.foes.reduce((best, a) => Math.max(best, a.x), from + 200);
    const to = farthest + reach;
    const blades = Array.from({ length: ghosts + 1 }, (_, i) => {
      const blade = crescent();
      blade.scale.set(c.size * (1 - i * 0.08));
      blade.alpha = 0;
      blade.tint = c.color === SKILL_COLOR.team ? WHITE : c.color;
      kit.add(blade);
      return blade;
    });
    void kit.runWave(c, from, to, time, easeIn, (t, x) => {
      blades.forEach((blade, i) => {
        blade.x = x - i * ghostGap * t;
        blade.y = y + Math.sin(t * Math.PI) * -26;
        blade.rotation = -0.5 + t * 1;
        blade.alpha = (i === 0 ? 1 : 0.6 / i) * (t > 0.88 ? (1 - t) / 0.12 : 1);
      });
    }).then(() => blades.forEach((b) => kit.drop(b)));
    const first = c.foes[0];
    await kit.waitWave(c, (first?.x ?? to) - 70);
  },
  async hit(c, target) {
    const { kit } = c;
    await kit.waitWave(c, target.x - 40);
    const at = kit.mid(target);
    void kit.fx('fx_slash', at.x, at.y, 1.3 * c.size);
    const len = 120 * c.size;
    void kit.line(at.x - len / 2, at.y - len / 2.4, at.x + len / 2, at.y + len / 2.4, WHITE, 12, 220);
    void kit.line(at.x - len / 2, at.y + len / 3, at.x + len / 2, at.y - len / 3, SKILL_COLOR.shield, 8, 240);
  },
  hitGap: 40,
};

/** Knight: leaps and slams; the ground cracks, a ring races out, and a shield bubble rises round him. */
const groundSlam: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const { lift, up, down, ring, wave } = FX.slam;
    await slamBody(kit, caster, lift, up, down);
    const { x, y } = caster;
    void groundCrack(kit, x, y, SKILL_COLOR.fire, c.size);
    void kit.ring(x, y - 6, { rx: 90, ry: 28, color: SKILL_COLOR.fireCore, line: 12, time: ring, from: 0.4, to: 3.2 * c.size });
    void kit.fx('fx_ground_slam', x, y - 50, 1.1 * c.size);
    scorch(kit, x, y, 120 * c.size, SKILL_COLOR.fire);
    dustBurst(kit, x, y - 8, c.n(8), SKILL_COLOR.earth, 260);
    kit.shake(TUNING.skill.shake.medium);
    // A mythic slam also sends a shock along the ground to every enemy.
    if (c.foes.length > 0) void kit.runWave(c, x, 1100, wave, easeOut);
  },
  async hit(c, target) {
    await c.kit.waitWave(c, target.x - 60);
    const at = c.kit.mid(target);
    void c.kit.fx('fx_ground_slam', at.x, target.y - 30, 0.8 * c.size);
    void c.kit.ring(target.x, target.y - 4, { rx: 70, ry: 22, color: SKILL_COLOR.fireCore, line: 9, time: 360, from: 0.4, to: 1.8 });
  },
  shield(c, target) {
    const at = c.kit.mid(target);
    void c.kit.fx('fx_shield_bubble', at.x, at.y, 1.2);
    void c.kit.ring(target.x, target.y - 6, { rx: 80, ry: 24, color: SKILL_COLOR.shield, line: 9, time: 460, from: 0.5, to: 1.5 });
  },
};

function arrowTarget(c: CastCtx): { minX: number; maxX: number; y: number } {
  const xs = c.foes.map((a) => a.x);
  return { minX: Math.min(...xs, c.caster.x + 400), maxX: Math.max(...xs, c.caster.x + 460), y: c.foes[0]?.y ?? c.caster.y };
}

/** Archer: a diagonal rain of arrows over the whole enemy side. */
const arrowRain: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { count, spread, flight, dx, startY, size, jitterX, jitterY } = FX.rain;
    caster.setPose('attack');
    void kit.tweener.wait(spread + flight).then(() => caster.setPose('idle'));
    const area = arrowTarget(c);
    const total = c.n(count);
    for (let i = 0; i < total; i++) {
      // The first third aim at the foes themselves, the rest scatter between them.
      const foe = c.foes[i % Math.max(1, c.foes.length)];
      const aimed = i < total / 3 && foe;
      const landX = aimed ? foe.x + (c.rand() - 0.5) * jitterX : area.minX + c.rand() * (area.maxX - area.minX);
      const landY = (aimed ? foe.y - 40 : area.y - 20) + (c.rand() - 0.5) * jitterY * 2;
      const delay = (i / total) * spread;
      void kit.tweener.wait(delay).then(() => {
        const sec = flight / 1000;
        kit.parts.emit({ x: landX - dx, y: startY, vx: dx / sec, vy: (landY - startY) / sec, life: flight, size: size * (c.size > 1.3 ? 1.25 : 1), color: c.color === SKILL_COLOR.team ? WHITE : c.color, shape: 'arrow' });
        void kit.tweener.wait(flight).then(() => {
          kit.parts.emit({ x: landX, y: landY, vx: 40, vy: -90, gravity: 400, life: 260, size: 16, endSize: 4, color: SKILL_COLOR.steel, shape: 'dot' });
        });
      });
    }
    await kit.tweener.wait(flight * 0.8);
  },
  hit(c, target, event) {
    const at = c.kit.mid(target);
    const again = (c.hits.get(event.target) ?? 0) > 0;
    void c.kit.fx(again ? 'fx_fire_arrow_hit' : 'fx_arrow_hit', at.x, at.y, 1.05 * c.size);
  },
  hitGap: 60,
};

function fireball(): Graphics {
  return shape('fireball', (c) => {
    const r = FX.meteor.radius;
    c.circle(0, 0, r + 6).fill(SKILL_COLOR.dark);
    c.circle(0, 0, r).fill(SKILL_COLOR.fire);
    c.circle(0, 0, r * 0.68).fill(SKILL_COLOR.fireCore);
    c.circle(0, 0, r * 0.32).fill(WHITE);
  });
}

function meteorTail(): Graphics {
  return shape('meteorTail', (c) => {
    const { tail, radius } = FX.meteor;
    c.poly([0, -radius, -tail, 0, 0, radius]).fill({ color: SKILL_COLOR.fire, alpha: 0.85 });
    c.poly([0, -radius * 0.55, -tail * 0.7, 0, 0, radius * 0.55]).fill({ color: SKILL_COLOR.fireCore, alpha: 0.95 });
  });
}

/** One falling fireball: resolves on impact. */
async function drop(c: CastCtx, x: number, y: number, scale: number, fall: number): Promise<void> {
  const { kit } = c;
  const { startX, startY } = FX.meteor;
  const sx = x - startX * scale;
  const ball = fireball();
  const tail = meteorTail();
  ball.scale.set(scale);
  tail.scale.set(scale);
  kit.add(tail);
  kit.add(ball);
  const angle = Math.atan2(y - startY, x - sx);
  tail.rotation = angle;
  let ember = 0;
  await kit.tweener.run(fall, (t) => {
    const px = sx + (x - sx) * t;
    const py = startY + (y - startY) * t;
    ball.position.set(px, py);
    tail.position.set(px, py);
    if (Math.floor(t * 16) > ember) {
      ember = Math.floor(t * 16);
      kit.parts.emit({ x: px, y: py, vx: -80, vy: -60, gravity: 200, life: 380, size: 26 * scale, endSize: 6, color: SKILL_COLOR.fire, shape: 'dot' });
    }
  }, easeIn);
  kit.drop(ball);
  kit.drop(tail);
}

/** Mage: a rune on the ground, then a fireball falls from the sky onto the target. */
const meteor: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { rune, fall } = FX.meteor;
    const target = c.foes[0];
    kit.flashActor(caster, SKILL_COLOR.fire, 300);
    void kit.ring(caster.x, caster.y - 6, { rx: 70, ry: 20, color: SKILL_COLOR.fireCore, line: 8, time: rune + fall, from: 1.4, to: 0.5 });
    if (!target) return;
    void kit.ring(target.x, target.y - 4, { rx: 110 * c.size, ry: 32 * c.size, color: SKILL_COLOR.fire, line: 10, time: rune + fall, from: 1.5, to: 0.8, alpha: 0.9 });
    await kit.tweener.wait(rune);
    const at = kit.mid(target);
    await drop(c, at.x, at.y, c.size, fall);
    void kit.fx('fx_explosion', at.x, at.y, 1.7 * c.size);
    void kit.ring(target.x, target.y - 4, { rx: 120, ry: 36, color: SKILL_COLOR.fireCore, line: 14, time: 520, from: 0.4, to: 3.4 * c.size });
    scorch(kit, target.x, target.y, 150 * c.size, SKILL_COLOR.fire);
    kit.flashScreen(SKILL_COLOR.fireCore, 0.35, 180);
    kit.shake(TUNING.skill.shake.heavy * Math.min(1.4, c.size));
    dustBurst(kit, target.x, target.y - 10, c.n(8), SKILL_COLOR.fire, 300);
    await kit.tweener.wait(TUNING.hurt.hitStop);
  },
  async hit(c, target) {
    // The main target already took the blast; extra targets (legendary and mythic) get a shard each.
    if (c.foes[0] === target) return;
    const at = c.kit.mid(target);
    await drop(c, at.x, at.y, 0.55 * c.size, FX.meteor.shardFall);
    void c.kit.fx('fx_explosion', at.x, at.y, 0.9 * c.size);
    c.kit.shake(TUNING.skill.shake.medium / 2);
  },
  hitGap: 90,
};

function pillar(): Graphics {
  return shape('pillar', (c) => {
    const { width, height, slices } = FX.holy;
    const slice = height / slices;
    for (let i = 0; i < slices; i++) {
      const strength = ((i + 1) / slices) ** 0.8;
      c.rect(-width / 2, -height + i * slice, width, slice + 1).fill({ color: WHITE, alpha: 0.5 * strength });
      c.rect(-width / 4, -height + i * slice, width / 2, slice + 1).fill({ color: WHITE, alpha: 0.5 * strength });
    }
  });
}

/** Cleric: a pillar of holy light drops on every ally with motes rising from it. */
const holyLight: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { rise, hold, fade, motes } = FX.holy;
    caster.setPose('attack');
    void kit.tweener.wait(rise + hold).then(() => caster.setPose('idle'));
    void kit.ring(caster.x, caster.y - 170, { rx: 54, ry: 16, color: SKILL_COLOR.holy, line: 8, time: rise + hold, from: 0.6, to: 1.5 });
    for (const ally of c.friends) {
      const column = pillar();
      column.tint = c.color === SKILL_COLOR.team ? SKILL_COLOR.holy : c.color;
      column.position.set(ally.x, ally.y);
      column.scale.set(0.1, 0.1);
      kit.add(column);
      void kit.life(column, rise + hold + fade, (t) => {
        const grow = Math.min(1, (t * (rise + hold + fade)) / rise);
        column.scale.set((0.7 + 0.3 * Math.min(c.size, 1.5)) * easeOut(grow), easeOut(grow));
        column.alpha = t * (rise + hold + fade) > rise + hold ? 1 - (t * (rise + hold + fade) - rise - hold) / fade : 1;
      });
      void kit.ring(ally.x, ally.y - 4, { rx: 84, ry: 24, color: SKILL_COLOR.holy, line: 9, time: rise + hold, from: 0.5, to: 1.4 });
      for (let i = 0; i < c.n(motes); i++) {
        void kit.tweener.wait((i / motes) * rise).then(() =>
          kit.parts.emit({ x: ally.x + (c.rand() - 0.5) * 90, y: ally.y - 20, vx: (c.rand() - 0.5) * 20, vy: -90 - c.rand() * 70, life: 800, size: 30, endSize: 10, color: i % 2 === 0 ? SKILL_COLOR.holy : WHITE, shape: 'spark' }),
        );
      }
    }
    await kit.tweener.wait(rise);
  },
  heal(c, target) {
    void c.kit.ring(target.x, target.y - HIT_LIFT, { rx: 60, ry: 60, color: SKILL_COLOR.venom, line: 7, time: 420, from: 0.4, to: 1.5 });
    for (let i = 0; i < 3; i++) c.kit.parts.emit({ x: target.x + (i - 1) * 30, y: target.y - 60, vx: 0, vy: -110, life: 520, size: 22, color: SKILL_COLOR.venom, shape: 'spark' });
  },
  shield(c, target) {
    const at = c.kit.mid(target);
    void c.kit.fx('fx_shield_bubble', at.x, at.y, 1.1);
  },
};

export const PLAYER_SKILLS: Record<string, SkillFxDef> = {
  sweeping_slash: sweepingSlash,
  ground_slam: groundSlam,
  arrow_rain: arrowRain,
  meteor,
  holy_light: holyLight,
};

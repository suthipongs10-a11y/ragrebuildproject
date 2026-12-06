import { Graphics } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { easeIn, easeOut } from '../anim/tween';
import { SKILL_COLOR } from '../theme';
import { shape } from './kit';
import { dustBurst, groundCrack, scorch, slamBody } from './shared';
import type { CastCtx, SkillFxDef } from './types';

const FX = TUNING.skill.fx;
const WHITE = 0xffffff;
const BODY_MID = 80;

/** Drops of venom falling down a target's body. */
function drip(c: CastCtx, x: number, y: number, color: number, count: number): void {
  for (let i = 0; i < count; i++) {
    void c.kit.tweener.wait(i * 50).then(() =>
      c.kit.parts.emit({ x: x + (c.rand() - 0.5) * 60, y: y - 150 + c.rand() * 30, vx: 0, vy: 40, gravity: 700, life: 640, size: 24, endSize: 14, color, shape: 'disc' }),
    );
  }
}

/** Scorpion: a quick purple jab, then venom dripping off the target. */
const sting: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const target = c.foes[0];
    kit.flashActor(caster, SKILL_COLOR.sting, 240);
    if (!target) return;
    const from = { x: caster.x - c.dir * 20, y: caster.y - BODY_MID };
    const to = kit.mid(target);
    const spike = shape('spike', (g) => {
      g.poly([0, -16, 100, 0, 0, 16]).fill(WHITE).stroke({ width: 6, color: SKILL_COLOR.dark, join: 'round' });
    });
    spike.tint = SKILL_COLOR.sting;
    spike.position.set(from.x, from.y);
    spike.rotation = Math.atan2(to.y - from.y, to.x - from.x);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    kit.add(spike);
    void kit.life(spike, FX.sting.time + FX.sting.fade, (t) => {
      const reach = Math.min(1, (t * (FX.sting.time + FX.sting.fade)) / FX.sting.time);
      spike.scale.set((length / 100) * easeOut(reach), c.size);
      spike.alpha = reach < 1 ? 1 : 1 - (t * (FX.sting.time + FX.sting.fade) - FX.sting.time) / FX.sting.fade;
    });
    await kit.tweener.wait(FX.sting.time);
  },
  hit(c, target) {
    const at = c.kit.mid(target);
    void c.kit.star(at.x, at.y, { points: 8, outer: 90 * c.size, inner: 34 * c.size, color: SKILL_COLOR.sting, time: 280 });
    void c.kit.fx('fx_slash', at.x, at.y, 0.9, SKILL_COLOR.sting);
  },
  poison(c, target) {
    drip(c, target.x, target.y, SKILL_COLOR.sting, FX.sting.drips);
  },
};

/** Cactus brute, golem, skeleton knight, dragon: a slow wind-up and one huge hit with an impact star. */
const heavyStrike: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const { rear, smash, hold, back, lift } = FX.heavy;
    const f = caster.facing;
    kit.flashActor(caster, SKILL_COLOR.blood, rear + smash);
    void kit.ring(caster.x, caster.y - 8, { rx: 130, ry: 38, color: SKILL_COLOR.blood, line: 10, time: rear, from: 2.2, to: 0.6 });
    await kit.moveBody(caster, -f * back, -lift, rear, easeOut);
    caster.body.scale.x = 1.12;
    await kit.moveBody(caster, f * back * 2.2, 0, smash, easeIn);
    caster.body.scale.x = 1;
    void kit.tweener.wait(hold).then(() => kit.moveBody(caster, 0, 0, 160, easeOut));
  },
  async hit(c, target) {
    const { kit } = c;
    const at = kit.mid(target);
    const { starOuter, starInner, starTime, points } = FX.heavy;
    void kit.star(at.x, at.y, { points, outer: starOuter * c.size, inner: starInner * c.size, color: SKILL_COLOR.fireCore, time: starTime, spin: 0.5 });
    void kit.fx('fx_ground_slam', at.x, target.y - 40, 1.1 * c.size);
    void kit.ring(target.x, target.y - 6, { rx: 80, ry: 24, color: WHITE, line: 10, time: 380, from: 0.4, to: 2.4 });
    kit.shake(TUNING.skill.shake.heavy);
    await kit.tweener.wait(TUNING.hurt.hitStop);
  },
};

/** Bat, gargoyle: swoops in an arc over the front line and lands on the back unit. */
const dive: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const target = c.foes[0];
    if (!target) return;
    const { time, apex, hold, back } = FX.dive;
    const home = { x: caster.x, y: caster.y, z: caster.zIndex };
    const goal = { x: target.x - c.dir * 70, y: target.y };
    caster.setPose('attack');
    caster.zIndex = 9000;
    let trail = 0;
    await kit.tweener.run(time, (t) => {
      caster.x = home.x + (goal.x - home.x) * t;
      caster.y = home.y + (goal.y - home.y) * t - Math.sin(t * Math.PI) * apex * c.size;
      if (Math.floor(t * 12) > trail) {
        trail = Math.floor(t * 12);
        kit.parts.emit({ x: caster.x, y: caster.y - 80, vx: 0, vy: 0, life: 320, size: 60, endSize: 16, color: SKILL_COLOR.sting, shape: 'dot', alpha: 0.7 });
      }
    }, easeIn);
    void kit.tweener.wait(hold).then(() =>
      kit.tweener.run(back, (t) => {
        caster.x = goal.x + (home.x - goal.x) * t;
        caster.y = goal.y + (home.y - goal.y) * t - Math.sin(t * Math.PI) * apex * 0.4;
      }, easeOut).then(() => {
        caster.position.set(home.x, home.y);
        caster.zIndex = home.z;
        caster.setPose('idle');
      }),
    );
  },
  hit(c, target) {
    const at = c.kit.mid(target);
    void c.kit.fx('fx_slash', at.x, at.y, 1.3 * c.size);
    void c.kit.line(at.x - 60, at.y - 70, at.x + 60, at.y + 40, WHITE, 11, 240);
    void c.kit.line(at.x - 40, at.y - 80, at.x + 80, at.y + 20, SKILL_COLOR.sting, 8, 260);
    c.kit.shake(TUNING.skill.shake.medium / 2);
  },
};

function glob(): Graphics {
  return shape('glob', (g) => {
    const r = FX.spit.radius;
    g.circle(0, 0, r + 6).fill(SKILL_COLOR.dark);
    g.circle(0, 0, r).fill(SKILL_COLOR.venom);
    g.circle(-r * 0.3, -r * 0.3, r * 0.35).fill(WHITE);
  });
}

/** Poison toad: spits a green glob in an arc; it splashes on the target. */
const poisonSpit: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const target = c.foes[0];
    const { windup, flight, apex, drops } = FX.spit;
    const f = caster.facing;
    await kit.moveBody(caster, -f * 14, 0, windup, easeOut);
    caster.body.scale.set(1.1, 0.9);
    caster.setPose('attack');
    void kit.moveBody(caster, f * 18, 0, 100, easeIn);
    if (!target) return;
    const from = { x: caster.x + f * 40, y: caster.y - BODY_MID - 30 };
    const to = kit.mid(target);
    const ball = glob();
    ball.scale.set(c.size);
    kit.add(ball);
    let spray = 0;
    await kit.tweener.run(flight, (t) => {
      ball.position.set(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * apex * c.size);
      if (Math.floor(t * drops) > spray) {
        spray = Math.floor(t * drops);
        kit.parts.emit({ x: ball.x, y: ball.y, vx: 0, vy: 30, gravity: 500, life: 380, size: 20, endSize: 8, color: SKILL_COLOR.venom, shape: 'disc' });
      }
    }, easeOut);
    kit.drop(ball);
    caster.body.scale.set(1, 1);
    void kit.moveBody(caster, 0, 0, 160, easeOut);
    caster.setPose('idle');
  },
  hit(c, target) {
    const at = c.kit.mid(target);
    void c.kit.fx('fx_poison_cloud', at.x, at.y, 1 * c.size);
    void c.kit.ring(target.x, target.y - 4, { rx: 70, ry: 20, color: SKILL_COLOR.venom, line: 9, time: 400, from: 0.4, to: 2 });
    for (let i = 0; i < c.n(FX.spit.drops); i++) {
      const angle = (i / c.n(FX.spit.drops)) * Math.PI * 2;
      c.kit.parts.emit({ x: at.x, y: at.y, vx: Math.cos(angle) * 240, vy: Math.sin(angle) * 240 - 120, gravity: 800, life: 520, size: 20, endSize: 8, color: SKILL_COLOR.venom, shape: 'disc' });
    }
  },
  poison(c, target) {
    drip(c, target.x, target.y, SKILL_COLOR.venom, 4);
  },
};

function wave(): Graphics {
  return shape('groundWave', (g) => {
    const { crest } = FX.shock;
    g.ellipse(0, 0, crest, crest * 0.45).fill({ color: SKILL_COLOR.dark, alpha: 0.5 });
    g.arc(0, 0, crest, Math.PI, 0).stroke({ width: 22, color: SKILL_COLOR.dark, alpha: 0.7, cap: 'round' });
    g.arc(0, 0, crest, Math.PI, 0).stroke({ width: 12, color: WHITE, cap: 'round' });
    g.arc(0, 0, crest * 0.55, Math.PI, 0).stroke({ width: 7, color: WHITE, cap: 'round' });
  });
}

/** Necromancer, captain, dice demon: slams the ground and a wave races across the whole team. */
const shockwave: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const { speed, lift, rocks } = FX.shock;
    await slamBody(kit, caster, lift, 140, 70);
    const farthest = c.foes.reduce((best, a) => Math.min(best, a.x), caster.x - 200) - 130;
    const crest = wave();
    crest.tint = SKILL_COLOR.sting;
    crest.scale.set(c.size);
    crest.position.set(caster.x, caster.y - 6);
    kit.add(crest);
    void groundCrack(kit, caster.x, caster.y, SKILL_COLOR.sting, 0.7 * c.size);
    dustBurst(kit, caster.x, caster.y - 8, c.n(6), SKILL_COLOR.earth, 240);
    kit.shake(TUNING.skill.shake.medium);
    const time = Math.abs(farthest - caster.x) / (speed / 1000);
    let puff = 0;
    void kit.runWave(c, caster.x, farthest, time, (t) => t, (t, x) => {
      crest.x = x;
      crest.alpha = t > 0.85 ? (1 - t) / 0.15 : 1;
      if (Math.floor(t * rocks * 2) > puff) {
        puff = Math.floor(t * rocks * 2);
        kit.parts.emit({ x, y: caster.y - 10, vx: 80 * c.dir, vy: -300, gravity: 1400, life: 500, size: 20, endSize: 12, color: puff % 2 === 0 ? SKILL_COLOR.earth : SKILL_COLOR.sting, shape: 'disc' });
      }
    }).then(() => kit.drop(crest));
    const first = c.foes[0];
    await kit.waitWave(c, (first?.x ?? farthest) + 60);
  },
  async hit(c, target) {
    await c.kit.waitWave(c, target.x + 40);
    const at = c.kit.mid(target);
    void c.kit.fx('fx_ground_slam', at.x, target.y - 30, 0.85 * c.size);
    scorch(c.kit, target.x, target.y, 90, SKILL_COLOR.sting);
    dustBurst(c.kit, target.x, target.y - 10, 4, SKILL_COLOR.earth, 200);
  },
  hitGap: 30,
};

export const MONSTER_STRIKES: Record<string, SkillFxDef> = {
  sting,
  heavy_strike: heavyStrike,
  dive,
  poison_spit: poisonSpit,
  shockwave,
};

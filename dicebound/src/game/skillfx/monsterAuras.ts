import { TUNING } from '../anim/tuning';
import { easeIn, easeOut } from '../anim/tween';
import { SKILL_COLOR } from '../theme';
import { shape } from './kit';
import type { CastCtx, SkillFxDef } from './types';
import type { Actor } from '../views/Actor';

const FX = TUNING.skill.fx;
const WHITE = 0xffffff;
const BODY_MID = 80;
const GREEN_TINT = 0x7dff9a;

/** A red arrow that floats up above an enraged monster. */
function attackUp(c: CastCtx, target: Actor): void {
  const g = shape('upArrow', (s) => {
    s.poly([0, -34, 30, 0, 12, 0, 12, 30, -12, 30, -12, 0, -30, 0]).fill(SKILL_COLOR.blood).stroke({ width: 6, color: SKILL_COLOR.dark, join: 'round' });
  });
  g.position.set(target.x, target.y - 190);
  g.scale.set(1.2 * Math.min(c.size, 1.4));
  c.kit.add(g);
  void c.kit.life(g, 700, (t) => {
    g.y = target.y - 190 - 70 * t;
    g.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
  }, easeOut);
}

function flames(c: CastCtx, target: Actor, count: number): void {
  for (let i = 0; i < count; i++) {
    void c.kit.tweener.wait(i * 25).then(() =>
      c.kit.parts.emit({ x: target.x + (c.rand() - 0.5) * 90, y: target.y - 30, vx: (c.rand() - 0.5) * 50, vy: -150 - c.rand() * 120, life: 700, size: 38, endSize: 10, color: i % 2 === 0 ? SKILL_COLOR.blood : SKILL_COLOR.fire, shape: 'spark' }),
    );
  }
}

/** Alpha wolf: a roar that rolls out in red rings and fires up every ally. */
const warCry: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { rings, ringGap, ring, radius, lines, pulse } = FX.cry;
    const mouth = { x: caster.x + caster.facing * 30, y: caster.y - 120 };
    kit.flashActor(caster, SKILL_COLOR.blood, pulse + 200);
    void kit.tweener.run(pulse, (t) => {
      caster.body.scale.x = 1 + 0.16 * Math.sin(t * Math.PI);
    });
    for (let i = 0; i < rings; i++) {
      void kit.tweener.wait(i * ringGap).then(() => kit.ring(mouth.x, mouth.y, { rx: radius * 0.35, ry: radius * 0.35, color: i % 2 === 0 ? SKILL_COLOR.blood : WHITE, line: 14, time: ring, from: 0.3, to: 1 + i * 0.35 }));
    }
    for (let i = 0; i < c.n(lines); i++) {
      const angle = Math.PI / 2 + caster.facing * (Math.PI / 2) + (i / (lines - 1) - 0.5) * 1.8;
      kit.parts.emit({ x: mouth.x, y: mouth.y, vx: Math.cos(angle) * 700, vy: Math.sin(angle) * 700, life: 380, size: 100, endSize: 70, color: i % 2 === 0 ? WHITE : SKILL_COLOR.blood, shape: 'streak' });
    }
    await kit.tweener.wait(ringGap * 2);
  },
  enrage(c, target) {
    void c.kit.fx('fx_boss_aura', target.x, target.y - BODY_MID, 1.5, SKILL_COLOR.blood);
    flames(c, target, c.n(6));
    attackUp(c, target);
  },
};

/** Swirling green sparks around a healed monster. */
function swirl(c: CastCtx, target: Actor): void {
  const { swirl: time, swirlRadius } = FX.mend;
  void c.kit.fx('fx_holy_heal', target.x, target.y - BODY_MID, 0.9, GREEN_TINT);
  for (let i = 0; i < c.n(10); i++) {
    const phase = (i / 10) * Math.PI * 2;
    void c.kit.tweener.wait(i * 35).then(() => {
      const spark = c.kit.parts;
      // Each spark's own velocity rises while its sideways push flips sign: an open helix.
      spark.emit({ x: target.x + Math.cos(phase) * swirlRadius, y: target.y - 10, vx: -Math.sin(phase) * 180, vy: -150, gravity: 0, life: time * 0.7, size: 28, endSize: 10, color: i % 2 === 0 ? SKILL_COLOR.venom : GREEN_TINT, shape: 'spark' });
    });
  }
}

/** Mushroom shaman: spores float from the caster to each ally; heal swirls on them. */
const mend: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { spores, flight } = FX.mend;
    kit.flashActor(caster, GREEN_TINT, 320);
    void kit.ring(caster.x, caster.y - 8, { rx: 90, ry: 26, color: GREEN_TINT, line: 9, time: 460, from: 0.4, to: 1.6 });
    for (const ally of c.friends) {
      for (let i = 0; i < c.n(spores); i++) {
        const sec = flight / 1000;
        kit.parts.emit({ x: caster.x, y: caster.y - 140, vx: (ally.x - caster.x) / sec + (c.rand() - 0.5) * 80, vy: (ally.y - 110 - (caster.y - 140)) / sec - 160, gravity: 320, life: flight, size: 30, endSize: 22, color: i % 2 === 0 ? GREEN_TINT : WHITE, shape: 'dot' });
      }
    }
    await kit.tweener.wait(flight * 0.75);
  },
  heal: (c, target) => swirl(c, target),
};

/** Bog zombie, witch: draws green light inward and shows rising crosses; it mends itself. */
const regenerate: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { rings, ringGap, ring } = FX.regen;
    kit.flashActor(caster, GREEN_TINT, 420);
    for (let i = 0; i < rings; i++) {
      void kit.tweener.wait(i * ringGap).then(() => kit.ring(caster.x, caster.y - BODY_MID, { rx: 120, ry: 120, color: GREEN_TINT, line: 10, time: ring, from: 1.6, to: 0.3 }));
    }
    await kit.tweener.wait(ringGap * 2.5);
  },
  heal(c, target) {
    void c.kit.fx('fx_holy_heal', target.x, target.y - BODY_MID, 1.1, GREEN_TINT);
    for (let i = 0; i < FX.regen.plus; i++) {
      const g = shape('plus', (s) => {
        s.poly([-9, -26, 9, -26, 9, -9, 26, -9, 26, 9, 9, 9, 9, 26, -9, 26, -9, 9, -26, 9, -26, -9, -9, -9]).fill(WHITE).stroke({ width: 5, color: SKILL_COLOR.dark, join: 'round' });
      });
      g.tint = GREEN_TINT;
      g.position.set(target.x + (i - 1) * 46, target.y - 60);
      c.kit.add(g);
      void c.kit.tweener.wait(i * 90).then(() =>
        c.kit.life(g, 760, (t) => {
          g.y = target.y - 60 - 130 * t;
          g.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
          g.scale.set(0.8 + 0.3 * Math.sin(t * Math.PI));
        }),
      );
    }
  },
};

/** Giant spider: swells, then bursts a green cloud that rolls over the whole team. */
const venomBurst: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const { blobs, life, size, bubbles, squat } = FX.venom;
    await kit.tweener.run(squat, (t) => {
      caster.body.scale.set(1 + 0.18 * t, 1 - 0.1 * t);
    }, easeOut);
    caster.body.scale.set(1, 1);
    kit.flashActor(caster, SKILL_COLOR.venom, 300);
    kit.shake(TUNING.skill.shake.medium / 2);
    const farthest = c.foes.reduce((best, a) => Math.min(best, a.x), caster.x - 300);
    const span = caster.x - farthest;
    for (let i = 0; i < c.n(blobs); i++) {
      const share = (i + 0.5) / c.n(blobs);
      kit.parts.emit({ x: caster.x, y: caster.y - 70 - c.rand() * 50, vx: (-span * share * 1.1) / (life / 1000) * 1.6, vy: -20 - c.rand() * 30, life, size: size * 0.5, endSize: size * (1 + c.size * 0.2), color: i % 2 === 0 ? SKILL_COLOR.venomDark : SKILL_COLOR.venom, shape: 'dot', alpha: 0.7 });
    }
    for (let i = 0; i < bubbles; i++) {
      kit.parts.emit({ x: farthest + c.rand() * span, y: caster.y - 20, vx: 0, vy: -90 - c.rand() * 80, life: 900, size: 26, endSize: 18, color: SKILL_COLOR.venom, shape: 'disc', alpha: 0.9 });
    }
    c.foes.forEach((foe, i) => {
      void kit.tweener.wait(180 + i * 70).then(() => kit.fx('fx_poison_cloud', foe.x, foe.y - BODY_MID, 1.5 * c.size, SKILL_COLOR.venom));
    });
    await kit.tweener.wait(260);
  },
  hit(c, target) {
    void c.kit.ring(target.x, target.y - 4, { rx: 70, ry: 20, color: SKILL_COLOR.venom, line: 9, time: 420, from: 0.4, to: 1.8 });
  },
  poison(c, target) {
    for (let i = 0; i < 4; i++) {
      c.kit.parts.emit({ x: target.x + (i - 1.5) * 26, y: target.y - 160, vx: 0, vy: 40, gravity: 700, life: 600, size: 22, endSize: 12, color: SKILL_COLOR.venom, shape: 'disc' });
    }
  },
  hitGap: 40,
};

/** Imp: flares up red and shakes, then lashes the front unit in a flurry of slashes. */
const frenzy: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const { flare, jitter } = FX.frenzy;
    void kit.fx('fx_boss_aura', caster.x, caster.y - BODY_MID, 1.8, SKILL_COLOR.blood);
    void kit.ring(caster.x, caster.y - 8, { rx: 100, ry: 30, color: SKILL_COLOR.blood, line: 12, time: flare, from: 0.4, to: 2.2 });
    flames(c, caster, c.n(14));
    kit.flashActor(caster, SKILL_COLOR.blood, flare);
    await kit.tweener.run(flare, (t) => {
      caster.body.x = Math.sin(t * 60) * jitter * (1 - t);
      caster.body.scale.set(1 + 0.15 * Math.sin(Math.min(1, t * 2) * Math.PI / 2));
    }, easeIn);
    caster.body.x = 0;
    caster.body.scale.set(1, 1);
  },
  async hit(c, target) {
    const { slashes, slashGap, length } = FX.frenzy;
    const at = c.kit.mid(target);
    for (let i = 0; i < c.n(slashes); i++) {
      const tilt = (i % 2 === 0 ? 1 : -1) * (0.3 + i * 0.12);
      const dx = Math.cos(tilt) * length * 0.5;
      const dy = Math.sin(tilt) * length * 0.5;
      const ox = (c.rand() - 0.5) * 50;
      const oy = (c.rand() - 0.5) * 60;
      void c.kit.line(at.x - dx + ox, at.y - dy + oy, at.x + dx + ox, at.y + dy + oy, i % 2 === 0 ? WHITE : SKILL_COLOR.blood, 12, 240);
      void c.kit.fx('fx_slash', at.x + ox, at.y + oy, 0.7, SKILL_COLOR.blood);
      c.caster.body.x = c.caster.facing * (i % 2 === 0 ? 24 : 6);
      await c.kit.tweener.wait(slashGap);
    }
    c.caster.body.x = 0;
  },
  enrage(c, target) {
    attackUp(c, target);
  },
};

export const MONSTER_AURAS: Record<string, SkillFxDef> = {
  war_cry: warCry,
  mend,
  regenerate,
  venom_burst: venomBurst,
  frenzy,
};

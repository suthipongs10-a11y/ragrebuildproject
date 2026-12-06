import { Graphics } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { easeIn, easeOut } from '../anim/tween';
import { CHAIN_COLOR, SKILL_COLOR } from '../theme';
import type { FxKit } from './kit';
import { shape } from './kit';
import type { CastCtx, SkillFxDef } from './types';
import type { Point } from './classSkillsB';
import { pose } from './classSkillsB';

const FX = TUNING.skill.fx;
const WHITE = 0xffffff;
const GOLD = 0xffd86b;
const BODY_LIFT = 110;

// ---- Mage: Chain Lightning ----------------------------------------------------------------

const lastPoint = new WeakMap<CastCtx, Point>();

/** A jagged bolt from one point to another: dark under-line, coloured glow, white core. Gone in a flicker. */
function bolt(kit: FxKit, c: CastCtx, from: Point, to: Point): void {
  const { jitter, step, under, glow, core, time } = FX.chain;
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const n = Math.max(2, Math.ceil(length / step));
  const nx = -(to.y - from.y) / Math.max(1, length);
  const ny = (to.x - from.x) / Math.max(1, length);
  const pts = [from.x, from.y];
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const off = (c.rand() - 0.5) * 2 * jitter;
    pts.push(from.x + (to.x - from.x) * k + nx * off, from.y + (to.y - from.y) * k + ny * off);
  }
  pts.push(to.x, to.y);
  const color = c.event.tier === 'normal' ? CHAIN_COLOR.glow : c.color;
  const g = new Graphics();
  g.poly(pts, false).stroke({ width: under, color: CHAIN_COLOR.under, alpha: 0.65, cap: 'round', join: 'round' });
  g.poly(pts, false).stroke({ width: glow, color, cap: 'round', join: 'round' });
  g.poly(pts, false).stroke({ width: core, color: CHAIN_COLOR.core, cap: 'round', join: 'round' });
  kit.add(g);
  void kit.life(g, time, (t) => {
    g.alpha = t < 0.7 ? (Math.floor(t * 18) % 2 === 0 ? 1 : 0.55) : 1 - (t - 0.7) / 0.3;
  });
}

/** Mage: a spark gathers at the staff, then a bolt jumps from enemy to enemy. */
const chainLightning: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const hand: Point = { x: caster.x + c.dir * 56, y: caster.y - 136 };
    lastPoint.set(c, hand);
    pose(c, 'attack', FX.chain.charge + 500);
    kit.flashActor(caster, CHAIN_COLOR.glow, FX.chain.charge);
    void kit.ring(hand.x, hand.y, { rx: 64, ry: 64, color: CHAIN_COLOR.glow, line: 8, time: FX.chain.charge, from: 1.7, to: 0.3 });
    kit.parts.emit({ x: hand.x, y: hand.y, vx: 0, vy: 0, life: FX.chain.charge, size: 100, endSize: 30, color: CHAIN_COLOR.core, shape: 'dot', add: true });
    await kit.tweener.wait(FX.chain.charge);
  },
  async hit(c, target) {
    const { kit } = c;
    const from = lastPoint.get(c) ?? { x: c.caster.x, y: c.caster.y - BODY_LIFT };
    const to = kit.mid(target);
    bolt(kit, c, from, to);
    lastPoint.set(c, to);
    void kit.fx('fx_lightning', to.x, to.y - 30, 0.9 * c.size);
    void kit.ring(target.x, target.y - 6, { rx: 70, ry: 20, color: CHAIN_COLOR.glow, line: 8, time: 380, from: 0.4, to: 1.8 });
    for (let i = 0; i < FX.chain.sparks; i++) kit.parts.emit({ x: to.x, y: to.y, vx: (i - 2) * 120, vy: -130 - (i % 2) * 60, gravity: 500, life: 420, size: 24, endSize: 6, color: i % 2 === 0 ? WHITE : CHAIN_COLOR.glow, shape: 'spark', add: true });
    kit.shake(TUNING.skill.shake.medium / 2);
    await kit.tweener.wait(FX.chain.hop);
  },
  hitGap: 70,
};

// ---- Cleric: Blessing ---------------------------------------------------------------------

function column(): Graphics {
  return shape('blessColumn', (c) => {
    const { width, height, slices } = FX.bless;
    const slice = height / slices;
    for (let i = 0; i < slices; i++) {
      const strength = ((i + 1) / slices) ** 0.75;
      c.rect(-width / 2, -height + i * slice, width, slice + 1).fill({ color: WHITE, alpha: 0.46 * strength });
      c.rect(-width / 5, -height + i * slice, width / 2.5, slice + 1).fill({ color: WHITE, alpha: 0.6 * strength });
    }
  });
}

/** Cleric: a golden column of light falls on the one who needs it most; a gold ring slides down it. */
const blessing: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const { rise, hold, fade, halo, motes, lift } = FX.bless;
    pose(c, 'attack', rise + hold);
    void kit.ring(caster.x, caster.y - lift, { rx: 58, ry: 17, color: GOLD, line: 8, time: rise + hold, from: 0.6, to: 1.6 });
    const total = rise + hold + fade;
    c.friends.forEach((ally, i) => {
      const main = i === 0;
      const beam = column();
      beam.tint = GOLD;
      beam.position.set(ally.x, ally.y);
      beam.scale.set(0.1);
      kit.add(beam);
      const girth = (main ? 1 : 0.55) * Math.min(1.5, 0.8 + 0.2 * c.size);
      void kit.life(beam, total, (t) => {
        const ms = t * total;
        const grow = easeOut(Math.min(1, ms / rise));
        beam.scale.set(girth * grow, grow);
        beam.alpha = ms < rise + hold ? 1 : 1 - (ms - rise - hold) / fade;
      });
      const ringShape = new Graphics().ellipse(0, 0, 80, 22).stroke({ width: 12, color: SKILL_COLOR.dark, alpha: 0.5 }).ellipse(0, 0, 80, 22).stroke({ width: 7, color: GOLD });
      ringShape.position.set(ally.x, ally.y - 300);
      kit.add(ringShape);
      void kit.life(ringShape, halo, (t) => {
        ringShape.y = ally.y - 300 * (1 - easeIn(t)) - 6;
        ringShape.scale.set((main ? 1 : 0.7) * (1 + 0.25 * t));
        ringShape.alpha = t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
      });
      for (let m = 0; m < c.n(motes); m++) {
        void kit.tweener.wait((m / motes) * rise).then(() =>
          kit.parts.emit({ x: ally.x + (c.rand() - 0.5) * 100, y: ally.y - 20, vx: (c.rand() - 0.5) * 24, vy: -110 - c.rand() * 80, life: 820, size: 32, endSize: 8, color: m % 2 === 0 ? GOLD : WHITE, shape: 'spark', add: true }),
        );
      }
    });
    await kit.tweener.wait(rise);
  },
  heal(c, target) {
    void c.kit.ring(target.x, target.y - 100, { rx: 64, ry: 64, color: GOLD, line: 9, time: 460, from: 0.4, to: 1.7 });
    for (let i = 0; i < 5; i++) c.kit.parts.emit({ x: target.x + (i - 2) * 26, y: target.y - 60, vx: 0, vy: -130, life: 640, size: 28, endSize: 8, color: i % 2 === 0 ? GOLD : SKILL_COLOR.venom, shape: 'spark', add: true });
  },
  shield(c, target) {
    // Shimmer: a gold-blue bubble with sparks circling it.
    const at = c.kit.mid(target);
    void c.kit.fx('fx_shield_bubble', at.x, at.y, 1.2, GOLD);
    for (let i = 0; i < FX.bless.shimmer; i++) {
      const angle = (i / FX.bless.shimmer) * Math.PI * 2;
      c.kit.parts.emit({ x: at.x + Math.cos(angle) * 62, y: at.y + Math.sin(angle) * 70, vx: -Math.sin(angle) * 130, vy: Math.cos(angle) * 130, life: 520, size: 24, endSize: 6, color: i % 2 === 0 ? WHITE : SKILL_COLOR.shield, shape: 'spark', add: true });
    }
  },
};


export const CLASS_SKILLS_B2: Record<string, SkillFxDef> = {
  chain_lightning: chainLightning,
  blessing,
};

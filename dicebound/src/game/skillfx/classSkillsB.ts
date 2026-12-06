import { Container } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { backOut, easeIn, easeOut } from '../anim/tween';
import { SKILL_COLOR } from '../theme';
import { shape } from './kit';
import { dustBurst, scorch } from './shared';
import type { CastCtx, SkillFxDef } from './types';

const FX = TUNING.skill.fx;
const WHITE = 0xffffff;
const GOLD = 0xffd86b;
const BODY_LIFT = 110;
const CAST_RESET = 360;

export interface Point {
  x: number;
  y: number;
}

/** The caster holds its pose for a moment, then goes back to idle. */
export function pose(c: CastCtx, name: string, time: number): void {
  c.caster.setPose(name);
  void c.kit.tweener.wait(time).then(() => c.caster.setPose('idle'));
}

// ---- Knight: Shield Wall ------------------------------------------------------------------

/** A heater shield standing on the ground at (0, 0): blue body, white rim, gold cross. Three cached shapes. */
function shieldWallPiece(): Container {
  const { width: w, height: h } = FX.wall;
  const body = shape('wallBody', (c) => {
    const x = w / 2;
    c.moveTo(-x, -h).lineTo(x, -h).lineTo(x, -h * 0.5).quadraticCurveTo(x, -h * 0.12, 0, 0).quadraticCurveTo(-x, -h * 0.12, -x, -h * 0.5).closePath().fill(WHITE).stroke({ width: 11, color: SKILL_COLOR.dark, join: 'round' });
  });
  body.tint = SKILL_COLOR.shield;
  const rim = shape('wallRim', (c) => {
    const x = w / 2 - 14;
    const top = h - 14;
    c.moveTo(-x, -top).lineTo(x, -top).lineTo(x, -h * 0.5).quadraticCurveTo(x, -h * 0.17, 0, -14).quadraticCurveTo(-x, -h * 0.17, -x, -h * 0.5).closePath().stroke({ width: 6, color: WHITE, alpha: 0.95, join: 'round' });
  });
  const cross = shape('wallCross', (c) => {
    c.rect(-8, -h * 0.82, 16, h * 0.62).fill(GOLD).stroke({ width: 4, color: SKILL_COLOR.dark });
    c.rect(-w * 0.28, -h * 0.62, w * 0.56, 16).fill(GOLD).stroke({ width: 4, color: SKILL_COLOR.dark });
  });
  const piece = new Container();
  piece.addChild(body, rim, cross);
  return piece;
}

/** Knight: a wall of blue shields rises in front of every ally and flashes as the team is covered. */
const shieldWall: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const { rise, hold, fade, offsetX, stagger, ring, dust, glint } = FX.wall;
    pose(c, 'attack', rise + stagger * c.friends.length);
    kit.shake(TUNING.skill.shake.medium);
    void kit.ring(caster.x, caster.y - 6, { rx: 110, ry: 32, color: SKILL_COLOR.shield, line: 12, time: ring, from: 0.4, to: 3.4 * c.size });
    dustBurst(kit, caster.x, caster.y - 8, c.n(dust), SKILL_COLOR.earth, 220);
    const total = rise + hold + fade;
    c.friends.forEach((ally, i) => {
      void kit.tweener.wait(i * stagger).then(() => {
        const wall = shieldWallPiece();
        wall.position.set(ally.x + c.dir * offsetX, ally.y + 6);
        wall.zIndex = ally.zIndex + 1;
        kit.add(wall);
        void kit.life(wall, total, (t) => {
          const ms = t * total;
          const grow = Math.min(1, ms / rise);
          wall.scale.set(0.8 + 0.2 * backOut(grow), backOut(grow) * (0.95 + 0.05 * c.size));
          wall.alpha = ms < rise + hold ? 1 : 1 - (ms - rise - hold) / fade;
        });
        void kit.ring(wall.x, wall.y - 4, { rx: 70, ry: 20, color: SKILL_COLOR.shield, line: 8, time: glint, from: 0.4, to: 1.4 });
      });
    });
    await kit.tweener.wait(rise);
  },
  shield(c, target) {
    // A glint runs up the unit and a bubble flickers round it.
    const at = c.kit.mid(target);
    void c.kit.fx('fx_shield_bubble', at.x, at.y, 1.2);
    void c.kit.ring(target.x, target.y - 8, { rx: 76, ry: 22, color: WHITE, line: 7, time: FX.wall.glint, from: 0.5, to: 1.5 });
    for (let i = 0; i < 3; i++) c.kit.parts.emit({ x: target.x + (i - 1) * 34, y: target.y - 30, vx: 0, vy: -150, life: 480, size: 26, endSize: 6, color: i === 1 ? WHITE : SKILL_COLOR.shield, shape: 'spark', add: true });
  },
};

// ---- Warrior: Execute ---------------------------------------------------------------------

function blade(): Container {
  const { length: L, width: W } = FX.cleave;
  const pts = [-W / 2, -L, W / 2, -L, W * 0.18, -L * 0.1, 0, 0, -W * 0.18, -L * 0.1];
  const glow = shape('cleaveGlow', (c) => {
    c.poly(pts.map((v, i) => (i % 2 === 0 ? v * 1.9 : v))).fill(WHITE);
  });
  glow.tint = SKILL_COLOR.blood;
  glow.alpha = 0.6;
  const body = shape('cleaveBlade', (c) => {
    c.poly(pts).fill(WHITE).stroke({ width: 12, color: SKILL_COLOR.dark, join: 'round' });
  });
  body.tint = 0xffe2d8;
  const edge = shape('cleaveEdge', (c) => {
    c.poly(pts.map((v, i) => (i % 2 === 0 ? v * 0.38 : v * 0.96))).fill(WHITE);
  });
  const piece = new Container();
  piece.addChild(glow, body, edge);
  return piece;
}

/** Warrior: rears back red-hot, then one huge blade falls on the weakest enemy and the screen flashes red. */
const execute: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const target = c.foes[0];
    const { rear, drop, length, tilt, hold, fade, flash, flashAlpha, ring, lunge, charge } = FX.cleave;
    kit.flashActor(caster, SKILL_COLOR.blood, charge + drop);
    void kit.moveBody(caster, -c.dir * 26, -22, rear);
    void kit.ring(caster.x, caster.y - BODY_LIFT, { rx: 100, ry: 100, color: SKILL_COLOR.blood, line: 10, time: charge, from: 1.9, to: 0.4 });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      kit.parts.emit({ x: caster.x + Math.cos(angle) * 130, y: caster.y - BODY_LIFT + Math.sin(angle) * 130, vx: -Math.cos(angle) * 430, vy: -Math.sin(angle) * 430, life: charge, size: 28, endSize: 8, color: i % 2 === 0 ? SKILL_COLOR.blood : SKILL_COLOR.fireCore, shape: 'spark', add: true });
    }
    await kit.tweener.wait(rear);
    if (!target) return;
    const tip = { x: target.x, y: target.y - 24 };
    const axis = { x: Math.sin(-c.dir * tilt), y: -Math.cos(tilt) };
    const piece = blade();
    piece.rotation = -c.dir * tilt;
    piece.scale.set(Math.min(1.3, 0.85 + 0.15 * c.size));
    kit.add(piece);
    void kit.moveBody(caster, c.dir * lunge, 0, drop, easeIn);
    await kit.tweener.run(drop, (v) => {
      const away = (1 - v) * length * 1.1;
      piece.position.set(tip.x + axis.x * away, tip.y + axis.y * away);
    }, easeIn);
    // Impact: everything at once, then the blade and the lunge settle.
    kit.flashScreen(SKILL_COLOR.blood, flashAlpha, flash);
    const mid = kit.mid(target);
    void kit.fx('fx_slash', mid.x, mid.y, 2.6 * c.size, SKILL_COLOR.blood);
    void kit.fx('fx_crit_flash', mid.x, mid.y, 2 * c.size);
    void kit.ring(target.x, target.y - 4, { rx: 130, ry: 38, color: SKILL_COLOR.blood, line: 14, time: ring, from: 0.4, to: 3.2 * c.size });
    scorch(kit, target.x, target.y, 150 * c.size, SKILL_COLOR.blood);
    dustBurst(kit, target.x, target.y - 10, c.n(8), SKILL_COLOR.blood, 330);
    kit.shake(TUNING.skill.shake.heavy * Math.min(1.4, c.size));
    void kit.tweener.wait(hold).then(() => kit.life(piece, fade, (t) => {
      piece.alpha = 1 - t;
    }));
    void kit.tweener.wait(hold).then(() => kit.moveBody(caster, 0, 0, CAST_RESET, easeOut));
  },
  hit(c, target) {
    const at = c.kit.mid(target);
    void c.kit.star(at.x, at.y, { points: 10, outer: 150, inner: 56, color: SKILL_COLOR.fireCore, time: 340, spin: 0.6 });
  },
};

// ---- Archer: Piercing Shot ----------------------------------------------------------------

/** Archer: one long bright arrow runs from the bow through to the back enemy. */
const piercingShot: SkillFxDef = {
  async windup(c) {
    const { kit, caster } = c;
    const target = c.foes[0];
    const { charge, speed, glow, core, trail, extend, arrow, spark } = FX.pierce;
    const from: Point = { x: caster.x + c.dir * 52, y: caster.y - BODY_LIFT };
    pose(c, 'attack', charge + trail);
    void kit.ring(from.x, from.y, { rx: 70, ry: 70, color: c.color, line: 8, time: charge, from: 1.8, to: 0.3 });
    kit.parts.emit({ x: from.x, y: from.y, vx: 0, vy: 0, life: charge, size: 90, endSize: 20, color: WHITE, shape: 'dot', add: true });
    await kit.tweener.wait(charge);
    if (!target) return;
    const to = kit.mid(target);
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const length = Math.hypot(to.x - from.x, to.y - from.y) + extend;
    const end = { x: from.x + Math.cos(angle) * length, y: from.y + Math.sin(angle) * length };
    const flight = (length / speed) * 1000;
    void kit.line(from.x, from.y, end.x, end.y, c.color, glow * Math.min(1.4, c.size), trail);
    void kit.line(from.x, from.y, end.x, end.y, WHITE, core, trail * 0.85);
    kit.parts.emit({ x: from.x, y: from.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: flight, size: arrow, color: WHITE, shape: 'arrow' });
    for (let i = 0; i < spark; i++) {
      const along = (i + 1) / (spark + 1);
      void kit.tweener.wait(flight * along).then(() =>
        kit.parts.emit({ x: from.x + (end.x - from.x) * along, y: from.y + (end.y - from.y) * along, vx: 0, vy: -70, life: 360, size: 30, endSize: 6, color: i % 2 === 0 ? WHITE : c.color, shape: 'spark', add: true }),
      );
    }
    // Resolves when the arrow reaches the target, so the damage number shows as it lands.
    await kit.tweener.wait((Math.hypot(to.x - from.x, to.y - from.y) / speed) * 1000);
  },
  hit(c, target) {
    const at = c.kit.mid(target);
    void c.kit.fx('fx_arrow_hit', at.x, at.y, 1.5 * c.size);
    void c.kit.star(at.x, at.y, { points: 8, outer: FX.pierce.star, inner: FX.pierce.star * 0.34, color: WHITE, time: 280, spin: 0.4 });
    void c.kit.ring(target.x, target.y - 70, { rx: 70, ry: 70, color: c.color, line: 9, time: 360, from: 0.3, to: 1.7 });
  },
  poison(c, target) {
    const at = c.kit.mid(target);
    for (let i = 0; i < 4; i++) c.kit.parts.emit({ x: at.x + (i - 1.5) * 24, y: at.y + 20, vx: 0, vy: -90, life: 560, size: 34, endSize: 10, color: SKILL_COLOR.venom, shape: 'dot' });
  },
  hitGap: 90,
};

export const CLASS_SKILLS_B: Record<string, SkillFxDef> = {
  shield_wall: shieldWall,
  execute,
  piercing_shot: piercingShot,
};

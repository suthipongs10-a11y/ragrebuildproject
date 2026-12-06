import { Sprite, type Texture } from 'pixi.js';
import { t } from '../../app/i18n';
import { TUNING } from '../anim/tuning';
import { TEXT } from '../layout';
import type { CastCtx, SkillFxDef } from './types';

const K = TUNING.cinder.kaldrith;
const C = TUNING.cinder.colors;
const HALVED_LIFT = 190;

/** Plays a numbered effect on one sprite stretched and turned as `place` sets it up; additive, like all black-backed art. */
async function stretched(c: CastCtx, prefix: string, frameMs: number, place: (sprite: Sprite, frame: Texture) => void): Promise<void> {
  const frames = c.kit.battle.assets.sequence(prefix);
  const first = frames[0];
  if (!first) return;
  const sprite = new Sprite(first);
  sprite.blendMode = 'add';
  place(sprite, first);
  c.kit.add(sprite);
  await c.kit.life(sprite, frames.length * frameMs, (v) => {
    sprite.texture = frames[Math.min(frames.length - 1, Math.floor(v * frames.length))] as Texture;
  });
}

/** Kaldrith asleep: draws breath, then a cone of frost streams from its mouth onto the unit with the fullest gauge. */
const frostBreath: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const b = K.breath;
    const target = c.foes[0];
    caster.setPose('windup');
    await kit.tweener.wait(b.windup);
    caster.setPose('attack');
    if (!target) return;
    const mouth = { x: caster.x + b.mouthX, y: caster.y + b.mouthY };
    const aim = { x: target.x, y: target.y - b.aimLift };
    const length = Math.hypot(aim.x - mouth.x, aim.y - mouth.y);
    // The art streams to the right from its left edge: anchor there, at the mouth, and turn it toward the target.
    void stretched(c, 'fx_kaldrith_frost_breath', b.frameMs, (sprite, frame) => {
      sprite.anchor.set(0, 0.5);
      sprite.position.set(mouth.x, mouth.y);
      sprite.rotation = Math.atan2(aim.y - mouth.y, aim.x - mouth.x);
      sprite.scale.set(length / frame.width, b.thickness);
      // Upside down when it points left: flip it back so the frost curls the same way.
      if (Math.abs(sprite.rotation) > Math.PI / 2) sprite.scale.y *= -1;
    }).then(() => {
      if (!caster.dead) caster.setPose('idle');
    });
    await kit.tweener.wait(b.frameMs * 3);
  },
};

/** Kaldrith awake: a breath in, the blazing special frame, and the ground erupts under the whole team line. */
const eruption: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const e = K.eruption;
    caster.setPose('windup');
    await kit.tweener.wait(e.windup);
    caster.setPose('special');
    await kit.tweener.wait(e.special);
    const line = c.foes.filter((f) => !f.dead);
    if (line.length > 0) {
      const left = Math.min(...line.map((f) => f.x)) - e.overhang;
      const right = Math.max(...line.map((f) => f.x)) + e.overhang;
      const ground = Math.max(...line.map((f) => f.y));
      void stretched(c, 'fx_kaldrith_eruption', e.frameMs, (sprite, frame) => {
        // The art's ground line sits a little below the middle of its cell.
        sprite.anchor.set(0.5, 0.62);
        sprite.position.set((left + right) / 2, ground + e.lift);
        sprite.scale.set((right - left) / frame.width, e.height);
      }).then(() => {
        if (!caster.dead) caster.setPose('idle');
      });
    }
    kit.shake(e.shake);
    await kit.tweener.wait(e.frameMs * 2);
  },
  hit(c, target, event) {
    // A shield halves the blast (blast.shieldedPct): the sim spent the shield first, so `absorbed` tells.
    if (event.absorbed > 0) c.kit.battle.fx.float(t('float.halved'), target.x, target.y - HALVED_LIFT, C.halved, TEXT.small);
  },
  hitGap: 60,
};

/** Cinderfrost moves with their own look; the rest fall back to the plain cast. */
export const CINDER_SKILLS: Record<string, SkillFxDef> = { frost_breath: frostBreath, eruption };

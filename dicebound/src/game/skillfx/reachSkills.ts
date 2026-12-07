import { TUNING } from '../anim/tuning';
import type { SkillFxDef } from './types';

const K = TUNING.reach;

/** Brinegrave's broadside: the cannon swings round, then a volley bursts over each of the three rearmost units. */
const broadside: SkillFxDef = {
  step: false,
  async windup(c) {
    const { kit, caster } = c;
    const b = K.broadside;
    caster.setPose('windup');
    await kit.tweener.wait(b.windup);
    caster.setPose('attack');
    c.foes.forEach((foe, i) => {
      void kit.tweener.wait(i * b.stagger).then(() => kit.fx('fx_brinegrave_broadside', foe.x, foe.y - b.lift, b.fxScale));
    });
    kit.shake(TUNING.shake.light);
    void kit.tweener.wait(b.windup + c.foes.length * b.stagger).then(() => {
      if (!caster.dead) caster.setPose('idle');
    });
    await kit.tweener.wait(b.stagger);
  },
  hitGap: 90,
};

/** The Bell's undertow: it opens wide and pulls; the drag itself plays when the line is reordered. */
const undertow: SkillFxDef = {
  step: false,
  async windup(c) {
    c.caster.setPose('pull');
    await c.kit.tweener.wait(K.undertow.pullHold);
  },
};

/** The admiral's flooded deck: his special frame as the gunners are called up out of the water. */
const floodedDeck: SkillFxDef = {
  step: false,
  async windup(c) {
    c.caster.setPose('special');
    await c.kit.tweener.wait(K.rise.introHold);
  },
};

/** Ebbing Reach moves with their own look; the rest fall back to the plain cast. */
export const REACH_SKILLS: Record<string, SkillFxDef> = { broadside, undertow, flooded_deck: floodedDeck };

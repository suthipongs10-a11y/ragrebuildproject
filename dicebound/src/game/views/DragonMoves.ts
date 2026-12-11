import { Sprite, type Texture } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import type { Actor } from './Actor';
import type { FxLayer } from './FxLayer';
import { SFX } from '../anim/sfxTuning';
import { sfx } from '../sfx/sfx';

const D = TUNING.dragons;
const M = D.motion;

/**
 * How an altar dragon moves: the swoop in at battle start, the bite lunge, the fire breath stretched across the
 * enemy line, and the moon shield over each unit. Moves shift the dragon's body sprite, never the actor itself,
 * so its hover bob keeps running underneath.
 */
export class DragonMoves {
  /** One breath sprite, reused (a dragon breathes at most once a round). */
  private readonly flame = new Sprite();
  private flameFrames: Texture[] | null = null;

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    private readonly fx: FxLayer,
  ) {
    this.flame.blendMode = 'add';
    this.flame.anchor.set(D.breath.anchorX, 0.5);
    this.flame.visible = false;
  }

  /** Battle start: on the `enter` frame from beyond the left edge to its spot, dipping on the way; then idle. */
  async swoopIn(actor: Actor): Promise<void> {
    actor.alpha = 1;
    if (prefersReducedMotion()) {
      actor.alpha = 0;
      await this.tweener.run(D.enter.calmFade, (v) => (actor.alpha = v), easeOut);
      return;
    }
    const scale = actor.scale.x || 1;
    const from = (D.enter.fromX - actor.x) / scale;
    actor.setPose('enter');
    await this.tweener.run(D.enter.duration, (t) => {
      actor.body.x = from * (1 - t);
      actor.body.y = (D.enter.dip * arc(t)) / scale;
    }, easeOut);
    actor.body.position.set(0, 0);
    if (!actor.dead) actor.setPose('idle');
  }

  /** The bite: a lunge part of the way to the target on the `attack` frame (or `cast`, for a dragon without one). Resolves at the moment of impact. */
  async bite(actor: Actor, target: Actor | undefined): Promise<void> {
    const scale = actor.scale.x || 1;
    const dx = target ? ((target.x - actor.x) * D.bite.reach) / scale : 0;
    const dy = target ? D.bite.dip / scale : 0;
    if (!actor.showFrame('bite')) actor.setPose('strike');
    await this.tweener.run(D.bite.out, (t) => {
      actor.body.x = dx * t;
      actor.body.y = dy * t;
    }, easeIn);
    void this.tweener
      .wait(D.bite.hold)
      .then(() => {
        if (!actor.dead) actor.showFrame('recover');
        return this.tweener.run(D.bite.back, (t) => {
          actor.body.x = dx * (1 - t);
          actor.body.y = dy * (1 - t);
        }, easeOut);
      })
      .then(() => {
        if (!actor.dead) actor.setPose('idle');
      });
  }

  /** One step of a sequence: shows the frame and holds it. A missing frame is skipped (no wait) unless `still` names a pose to use instead. */
  private async step(actor: Actor, name: string, ms: number, still?: string): Promise<void> {
    if (actor.dead) return;
    if (!actor.showFrame(name)) {
      if (!still) return;
      actor.setPose(still);
    }
    await this.tweener.wait(ms);
  }

  /**
   * Fire breath: windup, inhale, then the flame starts as the mouth opens (breath_0) and breath_1 holds while it burns,
   * then recover. The flame is stretched from the mouth to the middle of the enemy line.
   */
  async breath(actor: Actor, targets: Actor[], shake: (amount: number) => void): Promise<void> {
    const b = D.breath;
    const s = M.breathSteps;
    const scale = actor.scale.x || 1;
    await this.step(actor, 'windup', s.windup);
    await this.step(actor, 'inhale', s.inhale);
    if (!actor.showFrame('breath_0')) actor.setPose('attack');
    this.flameFrames ??= this.assets.sequence('fx_dragon_fire_breath');
    const frames = this.flameFrames;
    const living = targets.filter((t) => !t.dead);
    if (frames.length > 0 && living.length > 0) {
      const mouthX = actor.x + b.mouthX * scale;
      const mouthY = actor.y + b.mouthY * scale;
      const aimX = living.reduce((sum, t) => sum + t.x, 0) / living.length;
      const aimY = living.reduce((sum, t) => sum + t.y, 0) / living.length - b.aimLift;
      // Reach a little past the far enemy so the flame washes over the whole line.
      const far = Math.max(...living.map((t) => t.x)) - mouthX;
      const length = Math.max(Math.hypot(aimX - mouthX, aimY - mouthY), far);
      const flame = this.flame;
      flame.position.set(mouthX, mouthY);
      flame.rotation = Math.atan2(aimY - mouthY, aimX - mouthX);
      flame.scale.set(length / b.frameW, b.thickness);
      flame.texture = frames[0] as Texture;
      flame.visible = true;
      this.fx.addChild(flame);
      // The roar of the flame starts with its first frame.
      sfx(SFX.dragonBreath);
      if (!prefersReducedMotion()) shake(b.shake);
      const total = frames.length * b.frameMs;
      await this.tweener.run(total, (t) => {
        flame.texture = frames[Math.min(frames.length - 1, Math.floor(t * frames.length))] as Texture;
        if (t * total >= s.breath0 && !actor.dead) actor.showFrame('breath_1');
      });
      flame.visible = false;
      this.fx.removeChild(flame);
    }
    void this.recover(actor, s.recover);
  }

  /** The recover frame for a moment, then back to the fly loop. */
  private async recover(actor: Actor, ms: number): Promise<void> {
    if (actor.showFrame('recover')) await this.tweener.wait(ms);
    else await this.tweener.wait(D.breath.holdAfter);
    if (!actor.dead) actor.setPose('idle');
  }

  /** Moon shield, first half: coil, rise and cast_0. Resolves as the domes may open (cast_1 follows in `endMoon`). */
  async castMoon(actor: Actor): Promise<void> {
    const s = M.castSteps;
    await this.step(actor, 'coil', s.coil);
    await this.step(actor, 'rise', s.rise);
    await this.step(actor, 'cast_0', s.cast0, 'cast');
  }

  /** The dome over one shielded unit. */
  moonDome(target: Actor): void {
    void this.fx.play('fx_dragon_moon_shield', target.x, target.y - D.moon.lift, D.moon.scale);
  }

  /** Moon shield, second half: cast_1, cast_2, recover, then the fly loop. Without those frames the old hold applies. */
  async endMoon(actor: Actor): Promise<void> {
    const s = M.castSteps;
    if (actor.showFrame('cast_1')) {
      await this.tweener.wait(s.cast1);
      await this.step(actor, 'cast_2', s.cast2);
      await this.step(actor, 'recover', s.recover);
    } else await this.tweener.wait(D.moon.hold);
    if (!actor.dead) actor.setPose('idle');
  }
}

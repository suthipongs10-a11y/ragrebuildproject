import { Sprite, type Texture } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import type { Actor } from './Actor';
import type { FxLayer } from './FxLayer';

const D = TUNING.dragons;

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
    actor.setPose('strike');
    await this.tweener.run(D.bite.out, (t) => {
      actor.body.x = dx * t;
      actor.body.y = dy * t;
    }, easeIn);
    void this.tweener
      .wait(D.bite.hold)
      .then(() => this.tweener.run(D.bite.back, (t) => {
        actor.body.x = dx * (1 - t);
        actor.body.y = dy * (1 - t);
      }, easeOut))
      .then(() => {
        if (!actor.dead) actor.setPose('idle');
      });
  }

  /** Fire breath: the attack frame and the flame stretched from the mouth to the middle of the enemy line. */
  async breath(actor: Actor, targets: Actor[], shake: (amount: number) => void): Promise<void> {
    const b = D.breath;
    const scale = actor.scale.x || 1;
    actor.setPose('attack');
    this.flameFrames ??= this.assets.sequence('fx_dragon_fire_breath');
    const frames = this.flameFrames;
    const living = targets.filter((t) => !t.dead);
    if (frames.length === 0 || living.length === 0) return;
    const mouthX = actor.x + b.mouthX * scale;
    const mouthY = actor.y + b.mouthY * scale;
    const aimX = living.reduce((s, t) => s + t.x, 0) / living.length;
    const aimY = living.reduce((s, t) => s + t.y, 0) / living.length - b.aimLift;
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
    if (!prefersReducedMotion()) shake(b.shake);
    await this.tweener.run(frames.length * b.frameMs, (t) => {
      flame.texture = frames[Math.min(frames.length - 1, Math.floor(t * frames.length))] as Texture;
    });
    flame.visible = false;
    this.fx.removeChild(flame);
    void this.tweener.wait(b.holdAfter).then(() => {
      if (!actor.dead) actor.setPose('idle');
    });
  }

  /** Moon shield: the cast frame while the domes rise over the shielded units. */
  async castMoon(actor: Actor): Promise<void> {
    actor.setPose('cast');
    await this.tweener.wait(D.moon.cast);
  }

  /** The dome over one shielded unit. */
  moonDome(target: Actor): void {
    void this.fx.play('fx_dragon_moon_shield', target.x, target.y - D.moon.lift, D.moon.scale);
  }

  async endMoon(actor: Actor): Promise<void> {
    await this.tweener.wait(D.moon.hold);
    if (!actor.dead) actor.setPose('idle');
  }
}

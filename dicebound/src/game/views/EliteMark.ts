import { Container, Sprite } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import type { EliteLook } from '../eliteLook';
import { LAYOUT } from '../layout';
import { EliteBadge } from './EliteBadge';
import { LoopFx } from './LoopFx';

/**
 * What marks an elite on the field: a glowing copy of its sprite in the affix colour just behind it (it follows
 * the body's pose, lunge and breathing every frame, without allocating), the elite ring tinted the same, and the
 * badge with its affixes just over its HP bar (so it reads as this monster's, even in a crowd). The owner puts `under` behind its body and `badge` on top.
 */
export class EliteMark {
  readonly under = new Container();
  readonly badge: EliteBadge;
  private readonly glow = new Sprite();
  private readonly ring = new LoopFx('fx_elite_aura');

  constructor(private readonly body: Sprite, tweener: Tweener, assets: GameAssets) {
    this.badge = new EliteBadge(tweener, assets);
    this.glow.anchor.set(0.5, 1);
    this.glow.blendMode = 'add';
    this.glow.eventMode = 'none';
    this.under.eventMode = 'none';
    this.under.addChild(this.ring, this.glow);
    this.glow.onRender = () => this.follow();
  }

  private follow(): void {
    const e = TUNING.difficulty.elite;
    const { body, glow } = this;
    glow.texture = body.texture;
    glow.position.copyFrom(body.position);
    glow.scale.set(body.scale.x * e.glowScale, body.scale.y * e.glowScale);
    const wave = prefersReducedMotion() ? 0 : Math.sin(((performance.now() % e.glowPeriod) / e.glowPeriod) * Math.PI * 2);
    glow.alpha = e.glowAlpha + e.glowPulse * wave;
  }

  show(look: EliteLook): void {
    const l = TUNING.difficulty.loops;
    this.glow.tint = look.color;
    this.ring.tint = look.color;
    this.ring.alpha = TUNING.difficulty.elite.ringAlpha;
    this.ring.place(0, -l.eliteLift, this.body.width * l.eliteWidth);
    this.badge.show(look, LAYOUT.hpBar.offsetY);
    this.under.visible = true;
  }

  hide(): void {
    this.ring.hide();
    this.under.visible = false;
    this.badge.visible = false;
  }
}

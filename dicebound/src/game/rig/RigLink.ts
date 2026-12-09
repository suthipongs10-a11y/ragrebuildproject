import type { Container, Sprite } from 'pixi.js';
import type { GameAssets } from '../assets';
import type { HitFlash } from '../views/HitFlash';
import type { RigLook } from './rigLook';
import type { RigMove, SwingBeats } from './RigMotion';
import { RigPuppet } from './RigPuppet';

/**
 * Ties a cut-out rig to an actor: while a look is set, the painted body is hidden and the rig mirrors its transform,
 * so the actor's own tweens (lunge, knockback, hop, squash, fade, tint) move the rig; the actor only tells it which
 * move to play. Every call is a no-op while the rig is off, so the actor keeps one code path.
 */
export class RigLink {
  private puppet: RigPuppet | null = null;
  private tap: (() => void) | null = null;

  constructor(
    private readonly owner: Container,
    private readonly body: Sprite,
    private readonly flash: HitFlash,
    private readonly assets: GameAssets,
    /** Painted-sprite companions hidden while the rig shows (weapon light, haze silhouette). */
    private readonly painted: Container[],
  ) {}

  get on(): boolean {
    return this.puppet?.visible === true;
  }

  /** Null puts the painted sprite back. */
  use(look: RigLook | null): void {
    if (look && !this.puppet) {
      const puppet = new RigPuppet(this.assets);
      puppet.onRender = () => {
        puppet.mirror(this.body);
        puppet.setFlash(this.flash.visible ? this.flash.alpha : 0);
      };
      if (this.tap) this.listen(puppet, this.tap);
      this.owner.addChildAt(puppet, this.owner.getChildIndex(this.body) + 1);
      this.puppet = puppet;
    }
    if (this.puppet) {
      this.puppet.visible = look !== null;
      if (look) this.puppet.setLook(look);
    }
    this.body.visible = look === null;
    for (const node of this.painted) node.renderable = look === null;
  }

  onTap(handler: () => void): void {
    this.tap = handler;
    if (this.puppet) this.listen(this.puppet, handler);
  }

  private listen(puppet: RigPuppet, handler: () => void): void {
    puppet.eventMode = 'static';
    puppet.cursor = 'pointer';
    puppet.on('pointertap', handler);
  }

  tick(now: number): void {
    if (this.on) this.puppet?.update(now);
  }

  play(move: RigMove, ms: number, beats?: SwingBeats): void {
    if (this.on) this.puppet?.motion.play(move, ms, beats);
  }

  /** The actor's pose names: victory raises the sword, idle lets a held victory go. */
  pose(name: string): void {
    if (!this.on) return;
    if (name === 'victory') this.play('victory', 0);
    else if (name === 'idle' && this.puppet?.motion.current === 'victory') this.puppet.motion.release();
  }

  setRunning(on: boolean, dir: number): void {
    this.puppet?.motion.setRunning(on, dir);
  }

  setTier(tier: number): void {
    this.puppet?.setTier(tier);
  }

  reset(): void {
    this.puppet?.motion.reset();
  }
}

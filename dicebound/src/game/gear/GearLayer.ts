import { Container, type Sprite } from 'pixi.js';
import type { FrameAnchor } from '../../data/anchorSchema';
import type { Rarity } from '../../data/gameSchema';
import { frameAnchor } from './anchors';
import { HatTryOn, hatTest } from './HatTryOn';
import { WeaponLight } from './WeaponLight';

/**
 * Things drawn on top of a hero's body at points of its current frame: the weapon light, and the dev hat try-on.
 * It mirrors the body sprite's transform every render (lunge offset, breathing scale, flips, death squash), so the
 * gear follows every pose without the actor's tweens knowing about it. Frames without anchors show nothing.
 */
export class GearLayer extends Container {
  private readonly weapon = new WeaponLight();
  private readonly hat: HatTryOn | null;
  private anchor: FrameAnchor | null = null;
  private placedFor: unknown = null;

  constructor(private readonly body: Sprite) {
    super();
    this.eventMode = 'none';
    const test = hatTest();
    this.hat = test ? new HatTryOn(test) : null;
    this.addChild(this.weapon);
    if (this.hat) this.addChild(this.hat);
    this.onRender = () => this.follow();
  }

  /** The frame the body now shows (e.g. `char_mage_t2_attack`). */
  setFrame(frameId: string): void {
    this.anchor = frameAnchor(frameId);
    this.placedFor = null;
  }

  setWeaponRarity(rarity: Rarity | null): void {
    this.weapon.setRarity(rarity);
    this.placedFor = null;
  }

  private follow(): void {
    const body = this.body;
    this.position.copyFrom(body.position);
    this.scale.copyFrom(body.scale);
    this.rotation = body.rotation;
    this.alpha = body.alpha;
    // Anchor points are in frame pixels from the frame's top-left; the body is drawn around its own anchor.
    const texture = body.texture;
    if (this.placedFor !== texture) {
      this.placedFor = texture;
      const left = -body.anchor.x * texture.width;
      const top = -body.anchor.y * texture.height;
      const weapon = this.anchor?.weapon ?? null;
      this.weapon.place(weapon, left + (weapon?.x ?? 0), top + (weapon?.y ?? 0));
      const head = this.anchor?.head ?? null;
      this.hat?.place(head, left + (head?.x ?? 0), top + (head?.y ?? 0));
    }
    const now = performance.now();
    this.weapon.update(now);
    this.hat?.update(now);
  }
}

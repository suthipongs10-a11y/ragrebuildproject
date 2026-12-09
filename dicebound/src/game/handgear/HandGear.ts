import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import type { WeaponAnchor } from '../../data/anchorSchema';
import type { HeldAnchor } from '../../data/handGearSchema';
import { HAND_GEAR_TUNING } from '../anim/handGearTuning';
import type { GameAssets } from '../assets';
import { WeaponLight } from '../gear/WeaponLight';
import type { HitFlash } from '../views/HitFlash';
import { classHand, classScale, HAND_GEAR, handFrame, pieceGrip } from './handGearData';
import { arrowPiece, bareFrameId, shieldPiece, weaponPiece, type HandLook } from './handGearLook';

const DEG = Math.PI / 180;
/** Pieces are drawn upright: an anchor angle of -90 (pointing up) means no turn. */
const UPRIGHT = 90;

/** One held piece with its additive twin for the white flash of a blow. */
class Held extends Container {
  readonly art = new Sprite();
  readonly twin = new Sprite();

  constructor() {
    super();
    this.twin.blendMode = 'add';
    this.twin.visible = false;
    this.addChild(this.art, this.twin);
    this.visible = false;
  }

  show(texture: Texture, gripX: number, gripY: number): void {
    this.art.texture = texture;
    this.twin.texture = texture;
    this.art.anchor.set(gripX, gripY);
    this.twin.anchor.set(gripX, gripY);
    this.visible = true;
  }
}

/** Fist patches (a square of a bare frame around the grip) are cut once per frame and spot, then shared. */
const FIST_CACHE = new Map<string, Texture>();

/**
 * Hand gear (art pack 27): the bare hero frame holds the equipped weapon (and the warrior's shield), placed at the
 * anchors of `handGear.json`. Pieces sit in a layer behind the body and one in front; both mirror the body sprite's
 * transform every render (lunge, knockback, hop, breathing, flips, fade, tint), so every Actor tween moves the gear
 * without knowing about it. A square of the bare frame around the grip is laid back over a front weapon: the grip
 * then passes through the fist. No allocation per frame; pieces change only with the pose.
 */
export class HandGear {
  readonly back = new Container();
  readonly front = new Container();
  private readonly shield = new Held();
  private readonly weapon = new Held();
  private readonly arrow = new Held();
  private readonly fist = new Held();
  private readonly held = [this.shield, this.weapon, this.arrow, this.fist];
  private readonly layers = [this.back, this.front];
  private readonly light = new WeaponLight();
  private readonly lightAnchor: WeaponAnchor = { x: 0, y: 0, angle: 0, length: 1 };
  private current: HandLook | null = null;
  private flashAlpha = 0;

  constructor(
    private readonly body: Sprite,
    private readonly flash: HitFlash,
    private readonly assets: GameAssets,
  ) {
    this.back.eventMode = 'none';
    this.front.eventMode = 'none';
    this.front.addChild(this.light);
    this.front.onRender = () => this.follow();
  }

  get look(): HandLook | null {
    return this.current;
  }

  setLook(look: HandLook | null): void {
    this.current = look;
    this.light.setRarity(look?.rarity ?? null);
    if (!look) this.clear();
  }

  /**
   * Shows the gear for the original frame `<prefix>_<pose>`; returns the bare frame id the body should draw, or
   * null (no look, no anchors or no bare art: the body keeps the painted frame and the gear hides).
   */
  show(prefix: string, pose: string): string | null {
    const look = this.current;
    const entry = look ? handFrame(`${prefix}_${pose}`) : null;
    const bare = bareFrameId(prefix, pose);
    if (!look || !entry || !this.assets.has(bare)) {
      this.clear();
      return null;
    }
    this.back.removeChildren();
    this.front.removeChildren();
    const scale = classScale(look.cls);
    const shieldId = shieldPiece(look);
    this.put(this.shield, shieldId, entry.shield, scale);
    const weaponId = weaponPiece(look, pose);
    this.put(this.weapon, weaponId, entry.weapon, scale);
    this.put(this.arrow, arrowPiece(look, pose), entry.arrow, scale);
    this.putFist(bare, entry.weapon, entry.weapon.hand ?? classHand(look.cls));
    this.front.addChild(this.light);
    this.placeLight(look, weaponId, entry.weapon, scale);
    return bare;
  }

  /** Hides every piece (the body is showing a painted frame). */
  clear(): void {
    for (const held of this.held) held.visible = false;
    this.light.place(null, 0, 0);
  }

  /** Frame px (top-left origin) -> the body's local px (it is anchored bottom-centre). */
  private get left(): number {
    return -this.body.anchor.x * HAND_GEAR.frameSize;
  }

  private get top(): number {
    return -this.body.anchor.y * HAND_GEAR.frameSize;
  }

  private put(held: Held, pieceId: string | null, anchor: HeldAnchor | undefined, scale: number): void {
    if (!pieceId || !anchor || !this.assets.has(pieceId)) {
      held.visible = false;
      return;
    }
    const grip = pieceGrip(pieceId, anchor.along);
    held.show(this.assets.frame(pieceId), grip.x, grip.y);
    held.position.set(this.left + anchor.x, this.top + anchor.y);
    held.rotation = (anchor.angle + UPRIGHT) * DEG;
    held.scale.set(scale);
    (anchor.front ? this.front : this.back).addChild(held);
  }

  private putFist(bareId: string, anchor: HeldAnchor, half: number): void {
    if (!anchor.front || half <= 0) {
      this.fist.visible = false;
      return;
    }
    const x0 = Math.floor(anchor.x - half);
    const y0 = Math.floor(anchor.y - half);
    const size = Math.round(half * 2);
    const key = `${bareId}|${x0}|${y0}|${size}`;
    let texture = FIST_CACHE.get(key);
    if (!texture) {
      const bare = this.assets.frame(bareId);
      texture = new Texture({ source: bare.source, frame: new Rectangle(bare.frame.x + x0, bare.frame.y + y0, size, size) });
      FIST_CACHE.set(key, texture);
    }
    this.fist.show(texture, 0, 0);
    this.fist.position.set(this.left + x0, this.top + y0);
    this.front.addChild(this.fist);
  }

  /** The rarity light runs along the weapon's span (the blade, the bow, the staff head). */
  private placeLight(look: HandLook, weaponId: string, anchor: HeldAnchor, scale: number): void {
    if (!this.weapon.visible || !look.rarity) {
      this.light.place(null, 0, 0);
      return;
    }
    const span = HAND_GEAR_TUNING.light[look.kind];
    const texture = this.assets.frame(weaponId);
    const grip = pieceGrip(weaponId, anchor.along);
    const dx = (HAND_GEAR_TUNING.defaultGrip - grip.x) * texture.width * scale;
    const dy = (span.at - grip.y) * texture.height * scale;
    const r = this.weapon.rotation;
    const x = this.weapon.x + Math.cos(r) * dx - Math.sin(r) * dy;
    const y = this.weapon.y + Math.sin(r) * dx + Math.cos(r) * dy;
    this.lightAnchor.angle = anchor.angle;
    this.lightAnchor.length = span.length * texture.height * scale;
    this.light.place(this.lightAnchor, x, y);
  }

  private follow(): void {
    const body = this.body;
    for (const layer of this.layers) {
      layer.position.copyFrom(body.position);
      layer.scale.copyFrom(body.scale);
      layer.pivot.copyFrom(body.pivot);
      layer.rotation = body.rotation;
      layer.alpha = body.alpha;
      layer.tint = body.tint;
    }
    const flash = this.flash.visible ? this.flash.alpha : 0;
    if (flash !== this.flashAlpha) {
      this.flashAlpha = flash;
      for (const held of this.held) {
        held.twin.visible = flash > 0;
        held.twin.alpha = flash;
      }
    }
    this.light.update(performance.now());
  }
}

import { Container, Rectangle, Sprite, type Texture } from 'pixi.js';
import type { WeaponAnchor } from '../../data/anchorSchema';
import { RIG_TUNING } from '../anim/rigTuning';
import type { GameAssets } from '../assets';
import { WeaponLight } from '../gear/WeaponLight';
import { KNIGHT_BONES, KNIGHT_DRAW_ORDER, KNIGHT_PARTS, OPTIONAL_PARTS, RIG_ART_SCALE, RIG_REF_TO_FRAME, partFrame, type PartId } from './knightParts';
import { rigHeadForTier, type RigLook } from './rigLook';
import { CHANNELS, RigMotion } from './RigMotion';

const DEG = Math.PI / 180;
const X = CHANNELS.indexOf('x');
const Y = CHANNELS.indexOf('y');
const PARENT = KNIGHT_BONES.map((b) => (b.parent ? KNIGHT_BONES.findIndex((p) => p.id === b.parent) : -1));
const WEAPON = KNIGHT_BONES.findIndex((b) => b.id === 'weapon');
/** Grip-to-guard share of a sword's height: the light starts above it. */
const GRIP_SHARE = 0.1;

/** Every part the rig can show must exist as real art before the rig replaces a painted sheet. */
export function rigArtReady(assets: GameAssets): boolean {
  return (Object.keys(KNIGHT_PARTS) as PartId[]).every((part) => OPTIONAL_PARTS.includes(part) || assets.has(partFrame(part)));
}

/**
 * The cut-out knight: one sprite per bone, placed every frame by forward kinematics from RigMotion's pose.
 * Drawn in actor-frame px (feet at 0,0, like a hero sprite anchored bottom-centre); the parts live in an inner
 * container in reference px. Each part has an additive twin for the white flash of a blow. No allocation per frame.
 */
export class RigPuppet extends Container {
  readonly motion = new RigMotion();
  private readonly inner = new Container();
  private readonly sprites: Array<Sprite | null> = [];
  private readonly twins: Sprite[] = [];
  private readonly wx = new Float64Array(KNIGHT_BONES.length);
  private readonly wy = new Float64Array(KNIGHT_BONES.length);
  private readonly wr = new Float64Array(KNIGHT_BONES.length);
  private readonly light = new WeaponLight();
  private readonly lightAnchor: WeaponAnchor = { x: 0, y: 0, angle: 0, length: 1 };
  private weaponPart: PartId = 'sword_plain';
  private flashAlpha = 0;
  lookNow: RigLook = { weapon: 'sword_plain', head: 'head_helmet', shield: 'shield', rarity: null };

  constructor(private readonly assets: GameAssets) {
    super();
    this.inner.scale.set(RIG_REF_TO_FRAME);
    for (const bone of KNIGHT_BONES) {
      if (!bone.skin) {
        this.sprites.push(null);
        continue;
      }
      const sprite = new Sprite();
      if (bone.back) sprite.tint = RIG_TUNING.backTint;
      const twin = new Sprite();
      twin.blendMode = 'add';
      twin.visible = false;
      sprite.addChild(twin);
      this.twins.push(twin);
      this.sprites.push(sprite);
      if (!bone.skin.startsWith('slot:')) this.skin(sprite, bone.skin as PartId);
    }
    for (const id of KNIGHT_DRAW_ORDER) {
      const sprite = this.sprites[KNIGHT_BONES.findIndex((b) => b.id === id)];
      if (sprite) this.inner.addChild(sprite);
    }
    this.addChild(this.inner, this.light);
    const box = RIG_TUNING.hitBox;
    this.hitArea = new Rectangle(-box.width / 2, -box.height, box.width, box.height);
    this.setLook(this.lookNow);
  }

  private skin(sprite: Sprite, part: PartId): void {
    const def = KNIGHT_PARTS[part];
    const texture: Texture = this.assets.frame(partFrame(part));
    sprite.texture = texture;
    sprite.anchor.set(def.pivot[0], def.pivot[1]);
    const [sx, sy] = typeof def.scale === 'number' ? [def.scale, def.scale] : def.scale;
    sprite.scale.set(sx / RIG_ART_SCALE, sy / RIG_ART_SCALE);
    const twin = sprite.children[0] as Sprite;
    twin.texture = texture;
    twin.anchor.copyFrom(sprite.anchor);
  }

  setLook(look: RigLook): void {
    this.lookNow = look;
    KNIGHT_BONES.forEach((bone, i) => {
      const sprite = this.sprites[i];
      if (!sprite) return;
      if (bone.skin === 'slot:head') this.skin(sprite, look.head);
      if (bone.skin === 'slot:weapon') this.skin(sprite, look.weapon);
      if (bone.skin === 'slot:shield') {
        sprite.visible = look.shield !== null;
        if (look.shield) this.skin(sprite, this.assets.has(partFrame(look.shield)) ? look.shield : 'shield');
      }
    });
    this.weaponPart = look.weapon;
    this.light.setRarity(look.rarity);
  }

  /** A tier-up swaps the helmet. */
  setTier(tier: number): void {
    if (rigHeadForTier(tier) !== this.lookNow.head) this.setLook({ ...this.lookNow, head: rigHeadForTier(tier) });
  }

  /** 0..1: how white every part is flashed (the blow's flash). */
  setFlash(alpha: number): void {
    if (alpha === this.flashAlpha) return;
    this.flashAlpha = alpha;
    for (const twin of this.twins) {
      twin.visible = alpha > 0;
      twin.alpha = alpha;
    }
  }

  /** Copies the painted body's transform (lunge, knockback, hop, squash, fade, tint) so every actor tween drives the rig. */
  mirror(body: Sprite): void {
    this.position.copyFrom(body.position);
    this.scale.copyFrom(body.scale);
    this.alpha = body.alpha;
    this.tint = body.tint;
  }

  /** Poses the rig for this moment (ms of game time). */
  update(now: number): void {
    this.motion.update(now);
    this.solve();
    this.light.update(now);
  }

  private solve(): void {
    const pose = this.motion.out;
    for (let i = 0; i < KNIGHT_BONES.length; i++) {
      const bone = KNIGHT_BONES[i] as (typeof KNIGHT_BONES)[number];
      const angle = (pose[i] as number) * DEG;
      const p = PARENT[i] as number;
      let x: number;
      let y: number;
      let r: number;
      if (p < 0) {
        x = (pose[X] as number) + bone.at[0];
        y = (pose[Y] as number) + bone.at[1];
        r = angle;
      } else {
        const pr = this.wr[p] as number;
        const c = Math.cos(pr);
        const s = Math.sin(pr);
        x = (this.wx[p] as number) + bone.at[0] * c - bone.at[1] * s;
        y = (this.wy[p] as number) + bone.at[0] * s + bone.at[1] * c;
        r = bone.world ? angle : pr + angle;
      }
      this.wx[i] = x;
      this.wy[i] = y;
      this.wr[i] = r;
      const sprite = this.sprites[i];
      if (sprite) {
        sprite.position.set(x, y);
        sprite.rotation = r;
      }
    }
    this.placeLight();
  }

  /** The rarity light runs along the blade: from just above the grip to the tip. */
  private placeLight(): void {
    const sprite = this.sprites[WEAPON];
    if (!sprite) return;
    const def = KNIGHT_PARTS[this.weaponPart];
    const height = sprite.texture.height * Math.abs(sprite.scale.y);
    const blade = (def.pivot[1] - GRIP_SHARE) * height;
    const mid = (def.pivot[1] - (def.bladeMid ?? def.pivot[1])) * height;
    const r = this.wr[WEAPON] as number;
    const a = this.lightAnchor;
    a.angle = r / DEG - 90;
    a.length = blade * RIG_REF_TO_FRAME;
    this.light.place(a, ((this.wx[WEAPON] as number) + Math.sin(r) * mid) * RIG_REF_TO_FRAME, ((this.wy[WEAPON] as number) - Math.cos(r) * mid) * RIG_REF_TO_FRAME);
  }
}

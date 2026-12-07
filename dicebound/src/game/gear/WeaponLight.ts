import { Container, Graphics, GraphicsContext, Sprite, type Texture } from 'pixi.js';
import type { WeaponAnchor } from '../../data/anchorSchema';
import type { Rarity } from '../../data/gameSchema';
import { GEAR_TUNING, type WeaponLightLook } from '../anim/gearTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { artStore } from '../artStore';
import { RARITY_COLOR } from '../theme';

const W = GEAR_TUNING.weapon;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const WHITE = 0xffffff;
const STAR_POINTS = 8;
/** Golden-ratio step: successive glints land far apart along the weapon without any random state. */
const SCATTER = 0.618;

let softDisc: GraphicsContext | null = null;
let starShape: GraphicsContext | null = null;

/** One white disc fading to its rim, drawn once and shared by every glow: stacked faint circles add up to a soft falloff. */
function disc(): GraphicsContext {
  if (!softDisc) {
    softDisc = new GraphicsContext();
    for (let i = W.discLayers; i >= 1; i--) softDisc.circle(0, 0, (W.discRadius * i) / W.discLayers).fill({ color: WHITE, alpha: 1 / W.discLayers });
  }
  return softDisc;
}

function star(): GraphicsContext {
  if (!starShape) {
    const { size, pinch, color } = W.sparkle;
    starShape = new GraphicsContext();
    const points: number[] = [];
    for (let i = 0; i < STAR_POINTS; i++) {
      const r = i % 2 === 0 ? size : size * pinch;
      const a = (i / STAR_POINTS) * TAU - Math.PI / 2;
      points.push(Math.cos(a) * r, Math.sin(a) * r);
    }
    starShape.poly(points).fill({ color });
  }
  return starShape;
}

function lookOf(rarity: Rarity | null): WeaponLightLook | null {
  if (rarity === 'advanced' || rarity === 'rare' || rarity === 'legendary' || rarity === 'mythic') return W.looks[rarity];
  return null;
}

/**
 * Light on the weapon in a hero's hand, tinted by the weapon's rarity: a soft additive halo stretched along the
 * weapon, a pulse and the `fx_weapon_glow` sweep for legendary, glints for mythic. Built when the rarity changes;
 * per frame only position, alpha and the sweep frame move (no allocation).
 */
export class WeaponLight extends Container {
  private readonly wash = new Graphics(disc());
  private readonly halo = new Graphics(disc());
  private readonly core = new Graphics(disc());
  private readonly sweep = new Sprite();
  private readonly glint = new Graphics(star());
  private sweepFrames: Texture[] = [];
  private look: WeaponLightLook | null = null;
  private rarity: Rarity | null = null;
  private length: number = W.minLength;

  constructor() {
    super();
    this.eventMode = 'none';
    for (const part of [this.halo, this.core, this.sweep, this.glint]) part.blendMode = 'add';
    this.sweep.anchor.set(0.5);
    this.addChild(this.wash, this.halo, this.core, this.sweep, this.glint);
    this.visible = false;
  }

  /** Null or common: nothing shown. */
  setRarity(rarity: Rarity | null): void {
    if (rarity === this.rarity) return;
    this.rarity = rarity;
    this.look = lookOf(rarity);
    if (!this.look || !rarity) return;
    this.halo.tint = RARITY_COLOR[rarity];
    this.wash.tint = RARITY_COLOR[rarity];
    this.sweep.tint = RARITY_COLOR[rarity];
    this.sweepFrames = this.look.sweep ? (artStore()?.sequence('fx_weapon_glow') ?? []) : [];
  }

  /** Lays the glow along the weapon (frame-local coordinates); a null anchor (no weapon in this pose) hides it. */
  place(anchor: WeaponAnchor | null, x: number, y: number): void {
    this.visible = this.look !== null && anchor !== null;
    if (!this.look || !anchor) return;
    this.position.set(x, y);
    this.rotation = anchor.angle * DEG;
    this.length = Math.max(W.minLength, anchor.length * this.look.stretch);
    const across = this.look.width / (2 * W.discRadius);
    this.halo.scale.set(this.length / (2 * W.discRadius), across);
    this.wash.scale.copyFrom(this.halo.scale);
    this.core.scale.set(this.halo.scale.x * W.coreShare, across * W.coreShare);
    this.sweep.rotation = -W.sweep.artAngle * DEG;
    // The glint is upright on screen whatever way the weapon points.
    this.glint.rotation = -this.rotation;
  }

  /** Every frame: pulse, sweep frame and glints from the clock. */
  update(timeMs: number): void {
    const look = this.look;
    if (!look || !this.visible) return;
    const calm = prefersReducedMotion();
    const wave = 0.5 + 0.5 * Math.sin((timeMs / W.pulsePeriod) * TAU);
    const alpha = calm ? look.alpha * W.calmShare : look.alpha * (1 - look.pulse * wave);
    this.halo.alpha = alpha;
    this.wash.alpha = alpha * W.washShare;
    this.core.alpha = alpha * W.coreAlpha;
    const n = this.sweepFrames.length;
    this.sweep.visible = look.sweep && n > 0 && !calm;
    if (this.sweep.visible) {
      const frameMs = this.rarity === 'mythic' ? W.sweep.mythicFrameMs : W.sweep.frameMs;
      this.sweep.texture = this.sweepFrames[Math.floor(timeMs / frameMs) % n] as Texture;
      this.sweep.width = this.sweep.height = this.length * W.sweep.size;
      this.sweep.alpha = W.sweep.alpha;
    }
    this.updateGlint(look, timeMs, calm);
  }

  private updateGlint(look: WeaponLightLook, timeMs: number, calm: boolean): void {
    const { period, life, spread } = W.sparkle;
    const cycle = Math.floor(timeMs / period);
    const age = timeMs - cycle * period;
    this.glint.visible = look.sparkle && !calm && age < life;
    if (!this.glint.visible) return;
    const along = ((cycle * SCATTER) % 1) - 0.5;
    this.glint.position.set(along * spread * this.length, 0);
    this.glint.scale.set(Math.sin((age / life) * Math.PI));
  }
}

import { Container, Sprite, Texture } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import type { Actor } from './Actor';

const BLACK = 0x000000;
let blob: Texture | null = null;

/** One soft radial blob for every shadow (drawn once on a canvas, scaled into ellipses by each sprite). */
function blobTexture(): Texture | null {
  if (blob) return blob;
  if (typeof document === 'undefined') return null;
  const size = TUNING.shadow.contact.texture;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  for (const [at, alpha] of TUNING.shadow.contact.stops) gradient.addColorStop(at, `rgba(255,255,255,${alpha})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  blob = Texture.from(canvas);
  return blob;
}

/**
 * What an actor casts on the ground (a soft contact ellipse, a flat silhouette falling behind-right) plus the haze
 * layer that greys rear units. The silhouettes copy the body's frame through `setTexture`, which the actor calls
 * wherever it swaps the body's texture; `sync` follows the body's offset, squash and fade every frame (numbers only).
 */
export class ActorShadow extends Container {
  /** Silhouette laid over the body (the actor puts it right above the body) to push rear units into the distance. */
  readonly haze = new Sprite();
  private readonly contact = new Sprite();
  private readonly cast = new Sprite();
  hazeAlpha = 0;

  /** Null when every piece is off (or there is no canvas, as in tests): the actor then carries nothing extra. */
  static create(actor: Actor): ActorShadow | null {
    const t = TUNING.shadow;
    const d = TUNING.depth;
    if ((!t.enabled || !(t.contact.enabled || t.cast.enabled || t.flyer.enabled)) && !d.enabled) return null;
    return blobTexture() ? new ActorShadow(actor) : null;
  }

  private constructor(private readonly actor: Actor) {
    super();
    this.contact.texture = blobTexture() ?? Texture.EMPTY;
    this.contact.anchor.set(0.5);
    this.contact.tint = BLACK;
    this.cast.anchor.set(0.5, 1);
    this.cast.tint = BLACK;
    this.haze.anchor.set(0.5, 1);
    this.haze.tint = TUNING.depth.haze.color;
    this.addChild(this.cast, this.contact);
    this.haze.visible = false;
  }

  /** Every swap of the body's frame ends here, so the silhouettes always show the same pose. */
  setTexture(texture: Texture): void {
    this.cast.texture = texture;
    this.haze.texture = texture;
  }

  /** How far back the unit stands, 0 (front rank) to 1: its haze alpha. */
  setDepth(share: number): void {
    this.hazeAlpha = TUNING.depth.enabled ? TUNING.depth.haze.alpha * share : 0;
    this.haze.visible = this.hazeAlpha > 0;
  }

  /** Follows the body: x offset (lunge, knockback), squash, pivot and fade; keeps the ellipse on the ground line. */
  sync(): void {
    const { actor } = this;
    const body = actor.body;
    const t = TUNING.shadow;
    const on = t.enabled;
    const fade = body.alpha;
    const flyer = actor.flyer;
    const frame = body.texture.width * body.scale.x;
    this.haze.position.set(body.x, 0);
    this.haze.scale.copyFrom(body.scale);
    this.haze.pivot.y = body.pivot.y;
    this.haze.alpha = this.hazeAlpha * fade;

    const showContact = on && (flyer ? t.flyer.enabled : t.contact.enabled);
    this.contact.visible = showContact;
    if (showContact) {
      const c = flyer ? t.flyer : t.contact;
      const grow = actor.shadowGrow;
      let width = frame * c.widthShare * grow;
      let alpha = c.alpha;
      let y = 0;
      if (flyer) {
        // Stays on the ground line however the actor bobs: its local y is the gap down to that line.
        const ground = actor.groundY ?? actor.y;
        const rise = Math.min(1, Math.max(0, ground - actor.y) / t.flyer.riseRef);
        width *= 1 - t.flyer.shrink * rise;
        alpha *= 1 - t.flyer.fade * rise;
        y = (ground - actor.y) / actor.scale.y;
      }
      const height = width * c.aspect;
      const shift = t.contact.shiftShare * width;
      const drop = t.contact.dropShare * height;
      const side = TUNING.shadow.contact.texture;
      this.contact.position.set(body.x + shift, y + drop);
      this.contact.scale.set(width / side, height / side);
      this.contact.alpha = alpha * fade;
    }

    const showCast = on && t.cast.enabled && !flyer;
    this.cast.visible = showCast;
    if (showCast) {
      const flip = t.cast.behind ? 1 : -1;
      this.cast.position.set(body.x, 0);
      this.cast.scale.set(body.scale.x, body.scale.y * t.cast.flatten * flip);
      this.cast.skew.x = -t.cast.lean * flip;
      this.cast.pivot.y = body.pivot.y;
      this.cast.alpha = t.cast.alpha * fade;
    }
  }
}


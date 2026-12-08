import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { pickArt } from '../anim/livingBoardArt';
import { prefersReducedMotion, TUNING } from '../anim/tuning';

const SIX = TUNING.living.mood.six;
const TAU = Math.PI * 2;
const WHITE = 0xffffff;

/** What burns behind a rolled six until it is walked: a pulsing gold halo and flames licking up either side. */
export class DieSixFx extends Container {
  private readonly halo = new Graphics();
  /** The second flame is mirrored and half a loop out of step, so the pair never flickers in unison. */
  private readonly flames = [new Sprite(), new Sprite()];
  private frames: Texture[] = [];
  private clock = 0;

  constructor() {
    super();
    this.eventMode = 'none';
    for (let i = SIX.haloBands; i >= 1; i--) this.halo.circle(0, 0, (SIX.haloRadius * i) / SIX.haloBands).fill({ color: SIX.haloColor, alpha: SIX.haloBandAlpha });
    this.halo.blendMode = 'add';
    for (const flame of this.flames) {
      flame.anchor.set(0.5);
      flame.blendMode = 'add';
    }
    this.addChild(this.halo, ...this.flames);
    this.set(false);
  }

  set(on: boolean): void {
    this.visible = on;
    this.halo.alpha = SIX.haloAlpha;
    const art = on && !prefersReducedMotion() ? pickArt('dieSixFlame') : null;
    this.frames = art?.textures ?? [];
    this.flames.forEach((flame, i) => {
      flame.visible = art !== null;
      if (!art) return;
      const first = art.textures[0] as Texture;
      flame.texture = first;
      flame.tint = art.choice.tint ?? WHITE;
      const scale = art.choice.size / first.width;
      flame.scale.set(i === 0 ? -scale : scale, scale);
      flame.alpha = SIX.flameAlpha;
    });
  }

  /** Centred on the die at (x, y), spread by its scale `k`. */
  place(x: number, y: number, k: number): void {
    this.halo.position.set(x, y);
    this.flames.forEach((flame, i) => flame.position.set(x + (i === 0 ? -1 : 1) * SIX.flameSide * k, y - SIX.flameLift * k));
  }

  update(deltaMs: number): void {
    if (!this.visible) return;
    this.clock += deltaMs;
    this.halo.alpha = SIX.haloAlpha * (prefersReducedMotion() ? 1 : 1 - SIX.haloPulse * (0.5 + 0.5 * Math.sin((this.clock / SIX.haloPeriod) * TAU)));
    const n = this.frames.length;
    if (n === 0) return;
    const step = Math.floor(this.clock / TUNING.fx.loopFrame);
    this.flames.forEach((flame, i) => {
      flame.texture = this.frames[(step + i * Math.floor(n / 2)) % n] as Texture;
    });
  }
}

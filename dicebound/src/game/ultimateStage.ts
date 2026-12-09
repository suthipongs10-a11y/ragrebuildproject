import { Sprite, type Texture } from 'pixi.js';
import { PATH_FX, type UltArtLook } from './anim/pathFxTuning';
import { easeIn, type Tweener } from './anim/tween';
import type { PickedArt } from './anim/livingBoardArt';
import { prefersReducedMotion } from './anim/tuning';
import { LAYOUT } from './layout';
import type { BattleView } from './views/BattleView';

const HALF = 0.5;

/** The dark wash over the battle panel only (the battle's own dim layer, under the effect and above the fighters). */
export class UltVeil {
  private token = 0;

  constructor(
    private readonly battle: BattleView,
    private readonly tweener: Tweener,
  ) {}

  async fadeIn(): Promise<void> {
    const v = prefersReducedMotion() ? PATH_FX.veil.calm : PATH_FX.veil;
    const mine = ++this.token;
    const dim = this.battle.dim;
    dim.visible = true;
    const from = dim.alpha;
    await this.tweener.run(v.fadeIn, (k) => {
      if (mine === this.token) dim.alpha = from + (v.alpha - from) * k;
    });
  }

  async fadeOut(): Promise<void> {
    const v = prefersReducedMotion() ? PATH_FX.veil.calm : PATH_FX.veil;
    const mine = ++this.token;
    const dim = this.battle.dim;
    const from = dim.alpha;
    await this.tweener.run(v.fadeOut, (k) => {
      if (mine === this.token) dim.alpha = from * (1 - k);
    });
    if (mine === this.token) {
      dim.visible = false;
      dim.alpha = 0;
    }
  }
}

/**
 * Plays a drawn ultimate sheet at one fixed scale (from the untrimmed frame size, so a trimmed frame cannot jump), its
 * ground ring on the ground line (`A`: the look's placement, `ultArtLook`), a wider halo copy in the path colour behind it. `onPeak` fires as the peak frame starts.
 */
export function playUltArt(battle: BattleView, tweener: Tweener, textures: readonly Texture[], A: UltArtLook, x: number, color: number, blend: PickedArt['blend'], onPeak: () => void): Promise<void> {
  const first = textures[0];
  if (!first) return Promise.resolve();
  const scale = A.size / Math.max(...textures.map((tex) => tex.orig.width));
  const reach = (A.size * A.edge) / 2;
  const cx = Math.min(Math.max(x, reach), LAYOUT.battle.width - reach);
  const y = PATH_FX.ground - (A.groundAt - HALF) * A.size;
  const make = (): Sprite => {
    const s = new Sprite(first);
    s.anchor.set(HALF);
    s.blendMode = blend;
    s.position.set(cx, y);
    battle.fx.addChild(s);
    return s;
  };
  const halo = make();
  halo.tint = color;
  halo.scale.set(scale * A.halo.scale);
  const body = make();
  body.scale.set(scale);
  const starts = textures.map((_, i) => i * A.frameMs + (i > A.peak ? A.peakHold : 0));
  const total = textures.length * A.frameMs + A.peakHold;
  const peakAt = starts[Math.min(A.peak, textures.length - 1)] ?? 0;
  let peaked = false;
  return tweener
    .run(total, (k) => {
      const now = k * total;
      let i = starts.length - 1;
      while (i > 0 && (starts[i] ?? 0) > now) i--;
      const tex = textures[i] as Texture;
      body.texture = halo.texture = tex;
      const last = i === textures.length - 1;
      const fade = last ? 1 - easeIn((now - (starts[i] ?? 0)) / (total - (starts[i] ?? 0))) : 1;
      body.alpha = fade;
      halo.alpha = A.halo.alpha * fade;
      if (!peaked && now >= peakAt) {
        peaked = true;
        onPeak();
      }
    })
    .then(() => {
      for (const s of [halo, body]) {
        battle.fx.removeChild(s);
        s.destroy();
      }
    });
}

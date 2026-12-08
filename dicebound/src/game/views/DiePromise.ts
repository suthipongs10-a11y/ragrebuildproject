import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { artStore } from '../artStore';
import { t } from '../../app/i18n';
import type { Rarity } from '../../data/gameSchema';
import { isPromiseRarity, PROMISE_TUNING } from '../anim/promiseTuning';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { LAYOUT } from '../layout';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

const TAU = Math.PI * 2;

/**
 * The light behind the die when this roll can reach a rare, legendary or mythic drop: a pulsing halo and ring in the
 * rarity's colour, a burst as it appears and a one-line caption. It stays until `clear` (the pawn lands or the die is rerolled).
 * Reduced motion keeps the glow and the caption but holds still and skips the burst.
 */
export class DiePromise extends Container {
  /** `fx_die_promise_0..5`: the painted aura under the drawn halo, tinted with the rarity colour. */
  private readonly aura = new Sprite();
  private frames: Texture[] = [];
  private readonly halo = new Graphics();
  private readonly ring = new Graphics();
  private readonly burst = new Graphics();
  private readonly caption = label('', PROMISE_TUNING.profiles.rare.caption, UI_COLOR.text, true);
  /** A dark plate keeps the caption readable where it tucks over the die's lower edge. */
  private readonly plate = new Graphics();
  /** The caption and its plate: the HUD stacks this over the die, the glow stays under it. */
  readonly front = new Container();
  private rarity: Rarity | null = null;
  private clock = 0;

  constructor() {
    super();
    // Additive light; the ring and caption are plain colour so they still read if a browser ignores 'add'.
    this.halo.blendMode = 'add';
    this.aura.blendMode = 'add';
    this.aura.anchor.set(0.5);
    this.aura.visible = false;
    this.burst.blendMode = 'add';
    this.caption.anchor.set(0.5);
    this.addChild(this.aura, this.halo, this.ring, this.burst);
    this.front.addChild(this.plate, this.caption);
    this.eventMode = 'none';
    this.front.eventMode = 'none';
    this.visible = false;
    this.front.visible = false;
  }

  /** Lights the glow for `rarity` (anything below rare clears it). */
  show(rarity: Rarity | null): void {
    if (!isPromiseRarity(rarity)) return this.clear();
    const profile = PROMISE_TUNING.profiles[rarity];
    const color = RARITY_COLOR[rarity];
    this.rarity = rarity;
    this.clock = 0;
    this.halo.clear();
    for (let i = PROMISE_TUNING.bands; i >= 1; i--) this.halo.circle(0, 0, (profile.radius * i) / PROMISE_TUNING.bands).fill({ color, alpha: profile.halo / PROMISE_TUNING.bands });
    this.ring.clear().circle(0, 0, profile.radius * 0.8).stroke({ width: profile.ring, color, alpha: 0.9 });
    this.frames = artStore()?.sequence('fx_die_promise') ?? [];
    const first = this.frames[0];
    this.aura.visible = first !== undefined;
    if (first) {
      this.aura.texture = first;
      this.aura.tint = color;
      this.aura.scale.set((profile.radius * 2 * PROMISE_TUNING.aura.size) / first.width);
    }
    this.caption.text = t(`promise.${rarity}`);
    this.caption.style.fontSize = profile.caption;
    this.caption.style.fill = color;
    this.placeCaption();
    this.visible = true;
    this.front.visible = true;
    this.update(0);
  }

  /**
   * Under the die but always above the roll strip's chips (they show whenever a roll waits, a 6-6-6 included): the
   * caption sits at its usual drop unless that would reach the chips, then it rises to clear them.
   */
  private placeCaption(): void {
    const { chipY, chip } = TUNING.combo.strip;
    const { chipGap, platePadX, platePadY, plateAlpha } = PROMISE_TUNING.caption;
    const chipTop = chipY - chip / 2 - LAYOUT.board.size / 2;
    const half = this.caption.height / 2 + platePadY;
    this.caption.position.set(0, Math.min(PROMISE_TUNING.captionDrop, chipTop - chipGap - half));
    const w = this.caption.width + platePadX * 2;
    this.plate.clear().roundRect(-w / 2, this.caption.y - half, w, half * 2, half).fill({ color: UI_COLOR.black, alpha: plateAlpha });
  }

  clear(): void {
    this.rarity = null;
    this.visible = false;
    this.front.visible = false;
    this.burst.clear();
  }

  update(deltaMs: number): void {
    if (!this.visible || !isPromiseRarity(this.rarity)) return;
    this.clock += deltaMs;
    const profile = PROMISE_TUNING.profiles[this.rarity];
    const calm = prefersReducedMotion();
    const wave = calm ? 1 : 0.5 + 0.5 * Math.sin((this.clock / PROMISE_TUNING.pulsePeriod) * TAU);
    const level = calm ? PROMISE_TUNING.calmAlpha : 1 - profile.pulse * (1 - wave);
    this.halo.alpha = level * (this.aura.visible ? PROMISE_TUNING.aura.haloShare : 1);
    if (this.aura.visible) {
      // Reduced motion holds one still frame; otherwise the six frames loop.
      const frame = calm ? PROMISE_TUNING.aura.calmFrame : Math.floor(this.clock / PROMISE_TUNING.aura.frameMs) % this.frames.length;
      this.aura.texture = this.frames[frame] ?? this.aura.texture;
      this.aura.alpha = level;
    }
    this.ring.alpha = level;
    this.burst.clear();
    if (calm || this.clock >= profile.burst) return;
    const progress = this.clock / profile.burst;
    const radius = profile.radius * (profile.burstFrom + (profile.burstTo - profile.burstFrom) * progress);
    this.burst.circle(0, 0, radius).stroke({ width: profile.ring * 1.5, color: RARITY_COLOR[this.rarity], alpha: 1 - progress });
  }
}

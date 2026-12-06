import { Container, Graphics, GraphicsContext } from 'pixi.js';
import type { Rarity } from '../../data/gameSchema';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { RARITY_COLOR } from '../theme';

const TWO_PI = Math.PI * 2;
const WHITE = 0xffffff;
const CORE_ALPHA = 0.14;
/** One shared dot shape for every ember: they are all the same drawing, only moved. */
let emberDot: GraphicsContext | null = null;

function sharedEmber(): GraphicsContext {
  if (!emberDot) {
    const { size, color, core } = TUNING.rarity.embers;
    emberDot = new GraphicsContext().circle(0, 0, size).fill(color).circle(0, 0, size * 0.55).fill(core);
  }
  return emberDot;
}

/** Soft glow behind the body and a ring at the feet of a unit holding a legendary or mythic weapon, plus rising embers for a mythic one. Everything is drawn once; update only moves it. */
export class RarityAura extends Container {
  private readonly glow = new Graphics();
  /** A ring on the ground: the weapon's light, readable even where the body glow is faint. */
  private readonly feet = new Graphics();
  /** Sparks are drawn in front of the body: behind it they would be hidden by the sprite. */
  readonly front = new Container();
  private readonly embers: Graphics[] = [];
  private rarity: Rarity = 'common';

  constructor() {
    super();
    this.eventMode = 'none';
    // Normal blend: additive colour vanishes against the bright desert ground.
    this.addChild(this.glow, this.feet);
    const { count } = TUNING.rarity.embers;
    for (let i = 0; i < count; i++) {
      const ember = new Graphics(sharedEmber());
      this.embers.push(ember);
      this.front.addChild(ember);
    }
    this.front.eventMode = 'none';
    this.visible = false;
    this.front.visible = false;
  }

  setRarity(rarity: Rarity): void {
    if (rarity === this.rarity) return;
    this.rarity = rarity;
    const on = rarity === 'legendary' || rarity === 'mythic';
    this.visible = on;
    this.front.visible = on;
    this.glow.clear();
    this.feet.clear();
    for (const ember of this.embers) ember.visible = false;
    if (!on) return;
    const { centerY, layers, rx, ry, layerStep } = TUNING.rarity.aura;
    // Wide faint ellipses first, a tighter brighter core last: reads as a soft falloff without a gradient texture.
    for (let i = layers; i >= 1; i--) {
      const grow = 1 + (i - 1) * layerStep;
      this.glow.ellipse(0, centerY, rx * grow, ry * grow).fill({ color: RARITY_COLOR[rarity], alpha: 1 / layers });
    }
    // A crisp rim keeps the glow readable where the colour matches the ground.
    this.glow.ellipse(0, centerY, rx * (1 + layers * layerStep), ry * (1 + layers * layerStep)).stroke({ width: TUNING.rarity.aura.rim, color: RARITY_COLOR[rarity], alpha: TUNING.rarity.aura.rimAlpha });
    const { rx: footX, ry: footY, line, alpha, fillAlpha } = TUNING.rarity.aura.feet;
    this.feet.ellipse(0, -footY / 2, footX, footY).fill({ color: RARITY_COLOR[rarity], alpha: fillAlpha }).stroke({ width: line, color: RARITY_COLOR[rarity], alpha });
    // A pale core so the gold of a legendary still reads against orange sand.
    this.glow.ellipse(0, centerY, rx * 0.7, ry * 0.7).fill({ color: WHITE, alpha: CORE_ALPHA });
    if (rarity === 'mythic' && !prefersReducedMotion()) for (const ember of this.embers) ember.visible = true;
  }

  /** Every frame: pulse the glow and float the embers. Allocation-free. */
  update(timeMs: number): void {
    if (!this.visible) return;
    const aura = this.rarity === 'mythic' ? TUNING.rarity.aura.mythic : TUNING.rarity.aura.legendary;
    const calm = prefersReducedMotion();
    const wave = 0.5 + 0.5 * Math.sin((timeMs / TUNING.rarity.pulsePeriod) * TWO_PI);
    this.glow.alpha = calm ? aura.alpha * TUNING.rarity.aura.calmShare : aura.alpha * (1 - aura.pulse * wave);
    if (this.rarity !== 'mythic' || calm) return;
    const { count, life, rise, startY, spreadX, wobble, wobbleSpeed, alpha } = TUNING.rarity.embers;
    for (let i = 0; i < count; i++) {
      const ember = this.embers[i];
      if (!ember) continue;
      // Each ember is offset in time and column so the stream never pulses in unison.
      const phase = ((timeMs + (i * life) / count) % life) / life;
      const column = ((i * 37) % count) / (count - 1) - 0.5;
      ember.x = column * 2 * spreadX + Math.sin(timeMs * wobbleSpeed + i) * wobble;
      ember.y = startY - rise * phase;
      ember.alpha = alpha * (1 - phase);
      ember.scale.set(1 - 0.6 * phase);
    }
  }
}

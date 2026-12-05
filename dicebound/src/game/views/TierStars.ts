import { Graphics } from 'pixi.js';
import { TUNING } from '../anim/tuning';

const STAR_POINTS = 5;
/** Point straight up rather than along the x axis. */
const UPRIGHT = -Math.PI / 2;

/** One to three small stars; redrawn only when the tier changes, never per frame. */
export class TierStars extends Graphics {
  private shown = 0;

  setTier(tier: number): void {
    if (tier === this.shown) return;
    this.shown = tier;
    this.clear();
    this.visible = tier > 0;
    const { size, inner, gap, color, edge, edgeWidth } = TUNING.rarity.stars;
    const pitch = size * 2 + gap;
    const left = (-(tier - 1) * pitch) / 2;
    for (let i = 0; i < tier; i++) this.star(left + i * pitch, 0, STAR_POINTS, size, inner, UPRIGHT).fill(color).stroke({ width: edgeWidth, color: edge });
  }
}

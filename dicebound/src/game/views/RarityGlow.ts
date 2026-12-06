import { Container, Graphics } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Rarity } from '../../data/gameSchema';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { TEXT } from '../layout';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

/** The levels worth naming on the tile: the two the player will reroll for. */
const TAGGED: readonly Rarity[] = ['legendary', 'mythic'];
const RING_RADIUS = 14;
const TAU = Math.PI * 2;
const MAX_SPARKS = 8;
const FALLOFF = 1;

/** A four-point star, drawn once. */
function star(size: number): Graphics {
  const g = new Graphics();
  const pinch = 0.22;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? size : size * pinch;
    const angle = (i / 8) * TAU - Math.PI / 2;
    if (i === 0) g.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else g.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  return g.closePath().fill({ color: 0xffffff });
}

/**
 * The light on the tile the die points at: a soft halo spreading well past the tile, a colour wash over it,
 * a thick bright frame, and for legendary and mythic turning rays and twinkling stars plus a name tag.
 * Everything is drawn when the target changes; per frame only alpha, scale and rotation move.
 */
export class RarityGlow extends Container {
  private readonly body = new Container();
  private readonly halo = new Graphics();
  private readonly rays = new Graphics();
  private readonly frame = new Graphics();
  private readonly sparks: Graphics[] = [];
  private readonly tagBack = new Graphics();
  private readonly tag = label('', TEXT.small, RARITY_COLOR.legendary, true);
  private rarity: Rarity | null = null;
  private clock = 0;

  constructor(
    private readonly tileHalf: number,
    private readonly boardSize: number,
  ) {
    super();
    // Additive light on top of plain colour: if a browser treats 'add' as 'normal' the frame and wash still carry.
    this.halo.blendMode = 'add';
    this.rays.blendMode = 'add';
    this.tag.style.fontSize = TUNING.rarity.tagSize;
    this.tag.style.stroke = { color: UI_COLOR.black, width: Math.ceil(TUNING.rarity.tagSize / 6) };
    for (let i = 0; i < MAX_SPARKS; i++) {
      const spark = star(TUNING.rarity.sparkle.size);
      spark.blendMode = 'add';
      spark.visible = false;
      this.sparks.push(spark);
    }
    this.body.addChild(this.halo, this.rays, this.frame, ...this.sparks);
    this.eventMode = 'none';
    this.addChild(this.body, this.tagBack, this.tag);
    this.visible = false;
  }

  /** Redraws only when called (target or rarity changed), never per frame. */
  show(x: number, y: number, rarity: Rarity | null): void {
    this.rarity = rarity;
    this.visible = rarity !== null;
    if (!rarity) return;
    this.position.set(x, y);
    const cfg = TUNING.rarity.glow[rarity];
    const color = RARITY_COLOR[rarity];
    const half = this.tileHalf;
    const { rim } = TUNING.rarity;
    // Halo: concentric bands, brightest against the tile and fading outward.
    const step = cfg.reach / cfg.bands;
    this.halo.clear();
    for (let i = cfg.bands - 1; i >= 0; i--) {
      const mid = half + step * (i + 0.5);
      const alpha = cfg.halo * (1 - i / cfg.bands) ** FALLOFF;
      this.halo.roundRect(-mid, -mid, mid * 2, mid * 2, RING_RADIUS + step * i).stroke({ width: step + 1, color, alpha });
    }
    // Frame: dark edge for contrast on pale art, the colour wash over the tile, the thick border, a hot line inside it.
    this.frame.clear();
    this.frame.roundRect(-half, -half, half * 2, half * 2, RING_RADIUS).fill({ color, alpha: cfg.wash });
    const edge = half + cfg.border / 2;
    this.frame.roundRect(-edge - 2, -edge - 2, (edge + 2) * 2, (edge + 2) * 2, RING_RADIUS + 2).stroke({ width: cfg.border + 4, color: rim.shadow, alpha: rim.shadowAlpha });
    this.frame.roundRect(-edge, -edge, edge * 2, edge * 2, RING_RADIUS).stroke({ width: cfg.border, color });
    this.frame.roundRect(-edge, -edge, edge * 2, edge * 2, RING_RADIUS).stroke({ width: cfg.border * rim.share, color: rim.color, alpha: rim.alpha });
    this.rays.rotation = 0;
    this.drawRays(cfg.rays, color, cfg.reach);
    this.placeSparks(cfg.sparks, cfg.reach);
    this.drawTag(rarity);
    this.body.scale.set(1);
    this.halo.alpha = 1;
    this.frame.alpha = 1;
  }

  private drawRays(count: number, color: number, reach: number): void {
    const { inner, outer, wedge, alpha } = TUNING.rarity.rays;
    this.rays.clear();
    this.rays.visible = count > 0;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU;
      // Every other ray is shorter so the burst looks like light and not a gear.
      const tip = this.tileHalf + reach * outer * (i % 2 === 0 ? 1.25 : 0.8);
      const base = this.tileHalf * inner;
      this.rays
        .moveTo(Math.cos(angle - wedge) * base, Math.sin(angle - wedge) * base)
        .lineTo(Math.cos(angle) * tip, Math.sin(angle) * tip)
        .lineTo(Math.cos(angle + wedge) * base, Math.sin(angle + wedge) * base)
        .closePath()
        .fill({ color, alpha });
    }
  }

  private placeSparks(count: number, reach: number): void {
    const { orbit } = TUNING.rarity.sparkle;
    this.sparks.forEach((spark, i) => {
      spark.visible = i < count;
      if (!spark.visible) return;
      // Spread round the tile, alternating near and far so they do not form a ring.
      const angle = (i / count) * TAU + 0.4;
      const radius = (this.tileHalf + reach * orbit) * (i % 2 === 0 ? 1 : 0.8) * 1.15;
      spark.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius);
      spark.tint = RARITY_COLOR[this.rarity ?? 'legendary'];
      spark.alpha = TUNING.rarity.sparkle.alpha;
      spark.scale.set(1);
    });
  }

  private drawTag(rarity: Rarity): void {
    const named = TAGGED.includes(rarity);
    this.tag.visible = named;
    this.tagBack.visible = named;
    if (!named) return;
    const { tagGap, tagPadX, tagPadY, tagBackAlpha } = TUNING.rarity;
    this.tag.text = t(`rarity.${rarity}`);
    this.tag.style.fill = RARITY_COLOR[rarity];
    // Outside the tile, on the side facing the middle of the board: the top rows sit under the top bar, the bottom ones above the controls.
    const below = this.y < this.boardSize / 2;
    this.tag.anchor.set(0.5, below ? 0 : 1);
    this.tag.position.set(0, (this.tileHalf + TUNING.rarity.glow[rarity].border + tagGap) * (below ? 1 : -1));
    const top = below ? this.tag.y : this.tag.y - this.tag.height;
    // The word is wider than the tile, so it gets a dark plate to stay readable over neighbours.
    this.tagBack.clear().roundRect(-this.tag.width / 2 - tagPadX, top - tagPadY, this.tag.width + tagPadX * 2, this.tag.height + tagPadY * 2, tagPadY * 3).fill({ color: UI_COLOR.black, alpha: tagBackAlpha });
  }

  update(deltaMs: number): void {
    if (!this.rarity || !this.visible) return;
    this.clock += deltaMs;
    const { pulse, breath } = TUNING.rarity.glow[this.rarity];
    const calm = prefersReducedMotion();
    // Reduced motion keeps the colour but drops the pulsing, the turning and the twinkle.
    const wave = calm ? 0 : Math.sin((this.clock / TUNING.rarity.pulsePeriod) * TAU);
    const level = 1 - pulse * 0.5 + pulse * 0.5 * wave;
    this.halo.alpha = level;
    this.frame.alpha = 0.75 + 0.25 * level;
    this.body.scale.set(1 + breath * wave);
    if (calm) return;
    this.rays.rotation = this.clock * TUNING.rarity.rays.spin * TAU * 0.001;
    const { period, alpha } = TUNING.rarity.sparkle;
    this.sparks.forEach((spark, i) => {
      if (!spark.visible) return;
      const twinkle = 0.5 + 0.5 * Math.sin((this.clock / period) * TAU + i * 1.7);
      spark.alpha = alpha * twinkle;
      spark.scale.set(0.4 + 0.9 * twinkle);
    });
  }
}

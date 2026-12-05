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

/** Additive halo drawn around the tile the die points at; legendary also gets a name tag. */
export class RarityGlow extends Container {
  private readonly halo = new Graphics();
  private readonly tagBack = new Graphics();
  private readonly tag = label('', TEXT.small, RARITY_COLOR.legendary, true);
  private rarity: Rarity | null = null;
  private clock = 0;

  constructor(private readonly tileHalf: number) {
    super();
    this.halo.blendMode = 'add';
    // On the tile's lower edge: the top row sits right under the top bar, so above would collide.
    this.tag.anchor.set(0.5, 1);
    this.tag.position.set(0, tileHalf - TUNING.rarity.tagInset);
    this.eventMode = 'none';
    this.addChild(this.halo, this.tagBack, this.tag);
    this.visible = false;
  }

  /** Redraws only when called (target or rarity changed), never per frame. */
  show(x: number, y: number, rarity: Rarity | null): void {
    this.rarity = rarity;
    this.visible = rarity !== null;
    if (!rarity) return;
    const { rings, alpha } = TUNING.rarity.glow[rarity];
    this.position.set(x, y);
    this.halo.clear();
    this.halo.roundRect(-this.tileHalf, -this.tileHalf, this.tileHalf * 2, this.tileHalf * 2, RING_RADIUS).fill({ color: RARITY_COLOR[rarity], alpha: alpha * TUNING.rarity.washShare });
    // Outer rings are fainter so the halo falls off softly.
    for (let i = 0; i < rings; i++) {
      const grow = this.tileHalf + i * TUNING.rarity.ringStep;
      const width = TUNING.rarity.ringStep;
      this.halo.roundRect(-grow, -grow, grow * 2, grow * 2, RING_RADIUS + i * width).stroke({ width, color: RARITY_COLOR[rarity], alpha: (alpha * (rings - i)) / rings });
    }
    this.tag.visible = TAGGED.includes(rarity);
    this.tagBack.visible = this.tag.visible;
      this.tag.text = t(`rarity.${rarity}`);
      this.tag.style.fill = RARITY_COLOR[rarity];
      this.tag.text = t(`rarity.${rarity}`);
      // The word is wider than the tile, so it gets a dark plate to stay readable over neighbours.
      const { tagPadX, tagPadY, tagBackAlpha } = TUNING.rarity;
      this.tagBack.clear().roundRect(this.tag.x - this.tag.width / 2 - tagPadX, this.tag.y - this.tag.height - tagPadY, this.tag.width + tagPadX * 2, this.tag.height + tagPadY * 2, tagPadY * 2).fill({ color: UI_COLOR.black, alpha: tagBackAlpha });
    }
    this.alpha = 1;
    this.scale.set(1);
  }

  update(deltaMs: number): void {
    if (!this.rarity) return;
    this.clock += deltaMs;
    const { pulse } = TUNING.rarity.glow[this.rarity];
    // Reduced motion keeps the colour but drops the pulsing.
    const wave = prefersReducedMotion() ? 0 : Math.sin((this.clock / TUNING.rarity.pulsePeriod) * Math.PI * 2);
    this.halo.alpha = 1 - pulse * 0.5 + pulse * 0.5 * wave;
    this.scale.set(TAGGED.includes(this.rarity) ? 1 + TUNING.rarity.legendaryScalePulse * wave : 1);
  }
}

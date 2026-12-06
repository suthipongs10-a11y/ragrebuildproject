import { Sprite } from 'pixi.js';
import { getLocale } from '../../app/i18n';
import { artStore } from '../artStore';
import { TUNING } from '../anim/tuning';
import { backOut, easeIn, type Tweener } from '../anim/tween';

const B = TUNING.levelBanner;

/** Image ids are per locale: English and Thai each have their own lettering. */
export const LEVEL_UP_BANNERS = ['ui_banner_level_up_en', 'ui_banner_level_up_th'] as const;

/** The "LEVEL UP!" lettering that slams in over the battle on a tier-up, then fades. Does nothing if the art did not load. */
export class LevelUpBanner extends Sprite {
  constructor(private readonly tweener: Tweener) {
    super();
    this.anchor.set(0.5);
    this.visible = false;
    this.eventMode = 'none';
  }

  async play(x: number, y: number, hold: number): Promise<void> {
    const assets = artStore();
    const id = getLocale() === 'th' ? LEVEL_UP_BANNERS[1] : LEVEL_UP_BANNERS[0];
    if (!assets?.hasImage(id)) return this.tweener.wait(hold);
    this.texture = assets.image(id);
    this.position.set(x, y);
    this.visible = true;
    const fit = B.width / this.texture.width;
    await this.tweener.run(B.in, (v) => {
      this.alpha = Math.min(1, v * 2);
      this.scale.set(fit * (B.startScale - (B.startScale - 1) * v));
    }, backOut);
    await this.tweener.wait(hold);
    await this.tweener.run(B.out, (v) => {
      this.alpha = 1 - v;
    }, easeIn);
    this.visible = false;
  }
}

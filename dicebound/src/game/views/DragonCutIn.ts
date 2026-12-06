import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { UI_COLOR } from '../theme';
import { txt } from '../ui/inventory/kit';

const C = TUNING.dragons.cutIn;
/** Golden angle: spreads the sparks evenly without a random source. */
const SPREAD = 2.399963;

/**
 * The awakening moment of a dragon, over everything: the screen dims, the portrait slides in from the right with the
 * dragon's name and title, gold sparks drift up, it holds, then fades. A tap or any key skips to the fade.
 */
export class DragonCutIn extends Container {
  private readonly dim = new Graphics();
  private readonly portrait = new Sprite();
  private readonly sparks: Graphics[] = [];
  private readonly words = new Container();
  /** Bumped on every show and skip, so tweens of an older run stop touching the nodes. */
  private token = 0;
  private skipNow: (() => void) | null = null;

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
  ) {
    super();
    this.visible = false;
    this.dim.rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: C.dimAlpha });
    this.dim.eventMode = 'static';
    this.dim.on('pointertap', () => this.skipNow?.());
    this.portrait.anchor.set(0.5, 1);
    this.portrait.eventMode = 'none';
    this.words.eventMode = 'none';
    const sparkLayer = new Container();
    sparkLayer.eventMode = 'none';
    for (let i = 0; i < C.sparks; i++) {
      const spark = new Graphics().circle(0, 0, C.sparkSize).fill(C.gold);
      spark.blendMode = 'add';
      this.sparks.push(spark);
      sparkLayer.addChild(spark);
    }
    this.addChild(this.dim, sparkLayer, this.portrait, this.words);
  }

  async play(helperId: string): Promise<void> {
    const token = ++this.token;
    const calm = prefersReducedMotion();
    const portraitId = `summon_dragon_${helperId}_portrait`;
    this.portrait.visible = this.assets.hasImage(portraitId);
    if (this.portrait.visible) {
      this.portrait.texture = this.assets.image(portraitId);
      this.portrait.scale.set(C.portraitH / this.portrait.texture.height);
    }
    this.layoutWords(helperId);
    for (const spark of this.sparks) {
      spark.visible = !calm;
      spark.alpha = 0;
    }
    this.alpha = 0;
    this.visible = true;
    const skipped = new Promise<void>((resolve) => (this.skipNow = resolve));
    const onKey = (): void => this.skipNow?.();
    window.addEventListener('keydown', onKey);
    const live = (): boolean => this.token === token;
    const show = async (): Promise<void> => {
      await this.tweener.run(calm ? C.fade : C.slide, (v) => {
        if (!live()) return;
        this.alpha = Math.min(1, v * 2);
        const k = calm ? 1 : v;
        this.portrait.position.set(C.portraitFromX + (C.portraitX - C.portraitFromX) * k, C.portraitY);
        this.words.x = -C.textSlide * (1 - k);
      }, easeOut);
      await this.tweener.run(calm ? C.holdCalm : C.hold, (v) => {
        if (live() && !calm) this.drawSparks(v);
      });
    };
    await Promise.race([show(), skipped]);
    window.removeEventListener('keydown', onKey);
    this.skipNow = null;
    this.token++;
    const from = this.alpha;
    await this.tweener.run(C.fade, (v) => (this.alpha = from * (1 - v)), easeIn);
    this.visible = false;
  }

  private layoutWords(helperId: string): void {
    for (const child of this.words.removeChildren()) child.destroy();
    const kicker = txt(t('dragon.awakened'), C.kickerSize, UI_COLOR.dim, { bold: true });
    const name = txt(t(`helper.${helperId}.name`), C.nameSize, C.gold, { bold: true, wrap: C.textW });
    const title = txt(t(`helper.${helperId}.title`), C.titleSize, UI_COLOR.text, { bold: true, wrap: C.textW });
    kicker.position.set(C.nameX, C.nameY - kicker.height - C.kickerGap);
    name.position.set(C.nameX, C.nameY);
    title.position.set(C.nameX, C.nameY + name.height + C.titleGap);
    this.words.addChild(kicker, name, title);
  }

  /** Sparks rise from around the portrait and fade, each on its own phase. */
  private drawSparks(v: number): void {
    const width = C.portraitH;
    this.sparks.forEach((spark, i) => {
      const phase = (v * (C.hold / C.sparkLife) + i / this.sparks.length) % 1;
      const angle = i * SPREAD;
      spark.position.set(C.portraitX + Math.cos(angle) * width * C.sparkSpeed * (0.4 + phase), C.portraitY - C.portraitH * (0.2 + 0.7 * ((i * SPREAD) % 1)) - phase * C.portraitH * C.sparkRise * 3);
      spark.alpha = Math.sin(phase * Math.PI);
      spark.scale.set(0.6 + 0.8 * Math.sin(phase * Math.PI));
    });
  }
}

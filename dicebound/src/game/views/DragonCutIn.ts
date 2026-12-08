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
const WHITE = 0xffffff;

/** What a cut-in shows: a standalone portrait image, a small line over the name, the name and its title. */
export interface CutInCard {
  portrait: string;
  kicker: string;
  name: string;
  title: string;
  /** Colour of the name and the sparks. */
  accent: number;
  /** Shown in the portrait's place while its picture is not drawn yet (a fortune spirit's orb). */
  standIn?: Container;
  /** A slanted band of this colour sweeps in behind the portrait (the fortune spirits' cut-in). */
  band?: number;
}

/**
 * The awakening moment of a dragon, over everything: the screen dims, the portrait slides in from the right with the
 * dragon's name and title, gold sparks drift up, it holds, then fades. A tap or any key skips to the fade.
 */
export class DragonCutIn extends Container {
  private readonly dim = new Graphics();
  private readonly band = new Graphics();
  private readonly portrait = new Sprite();
  /** Holds a card's stand-in while it is shown, in the portrait's place. */
  private readonly standIn = new Container();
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
      // White, tinted per card: the dragons' gold, a boss's own colour.
      const spark = new Graphics().circle(0, 0, C.sparkSize).fill(WHITE);
      spark.blendMode = 'add';
      this.sparks.push(spark);
      sparkLayer.addChild(spark);
    }
    this.band.eventMode = 'none';
    this.standIn.eventMode = 'none';
    this.addChild(this.dim, this.band, sparkLayer, this.portrait, this.standIn, this.words);
  }

  async play(helperId: string): Promise<void> {
    await this.show({ portrait: `summon_dragon_${helperId}_portrait`, kicker: t('dragon.awakened'), name: t(`helper.${helperId}.name`), title: t(`helper.${helperId}.title`), accent: C.gold });
  }

  /** The same moment for anyone with a portrait: a boss stepping out before its fight. */
  async show(card: CutInCard): Promise<void> {
    const token = ++this.token;
    const calm = prefersReducedMotion();
    this.portrait.visible = this.assets.hasImage(card.portrait);
    if (this.portrait.visible) {
      this.portrait.texture = this.assets.image(card.portrait);
      this.portrait.scale.set(C.portraitH / this.portrait.texture.height);
    }
    this.standIn.removeChildren();
    if (!this.portrait.visible && card.standIn) this.standIn.addChild(card.standIn);
    this.drawBand(card.band);
    this.layoutWords(card);
    for (const spark of this.sparks) spark.tint = card.accent;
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
        this.standIn.x = (C.portraitFromX - C.portraitX) * (1 - k);
        this.band.x = -C.bandSlide * (1 - k);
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
    this.standIn.removeChildren();
  }

  /** The slanted colour band across the screen behind the portrait, brighter along its edges. */
  private drawBand(color: number | undefined): void {
    const g = this.band.clear();
    if (color === undefined) return;
    const top = C.bandY - C.bandH / 2;
    const bottom = C.bandY + C.bandH / 2;
    g.poly([0, top + C.bandSkew, DESIGN_WIDTH, top, DESIGN_WIDTH, bottom - C.bandSkew, 0, bottom]).fill({ color, alpha: C.bandAlpha });
    g.moveTo(0, top + C.bandSkew).lineTo(DESIGN_WIDTH, top).stroke({ width: C.bandEdge, color: WHITE, alpha: C.bandEdgeAlpha });
    g.moveTo(0, bottom).lineTo(DESIGN_WIDTH, bottom - C.bandSkew).stroke({ width: C.bandEdge, color: WHITE, alpha: C.bandEdgeAlpha });
  }

  private layoutWords(card: CutInCard): void {
    for (const child of this.words.removeChildren()) child.destroy();
    const kicker = txt(card.kicker, C.kickerSize, UI_COLOR.dim, { bold: true });
    const name = txt(card.name, C.nameSize, card.accent, { bold: true, wrap: C.textW });
    const title = txt(card.title, C.titleSize, UI_COLOR.text, { bold: true, wrap: C.textW });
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

import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { PATH_TUNING, type PathKey } from '../anim/pathTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import { UI_COLOR } from '../theme';
import { darken, lighten, txt } from '../ui/inventory/kit';
import { emblemNode } from './pathShapes';

const C = PATH_TUNING.cutIn;
const WHITE = 0xffffff;
/** Golden-ratio steps spread the speed lines without a random source. */
const SPREAD = 0.618034;

export interface PathCutInCard {
  color: number;
  key: PathKey;
  /** The path's name, small above the ultimate's name. */
  kicker: string;
  name: string;
  /** Under the name: the class and "Ultimate". */
  sub: string;
  /** The class portrait when it is drawn, else the hero's sprite enlarged. */
  portrait: Texture | null;
  sprite: Texture | null;
  /** Only the name banner (the 3rd ultimate of a fight on). */
  short: boolean;
  /** Called as the cut-in starts to leave, so the effect's veil can fade in under its exit. */
  onOut?: () => void;
}

/**
 * The ultimate's cut-in, over everything: the screen dims, a band in the path colour slides across the middle with the
 * class portrait (or the hero's sprite on a coloured slash) and the ultimate's name, holds, and slides out. A short
 * variant is just a name banner; reduced motion only fades.
 */
export class PathCutIn extends Container {
  private readonly dim = new Graphics();
  private readonly band = new Graphics();
  private readonly figure = new Container();
  private readonly words = new Container();
  private readonly plate = new Container();

  constructor(private readonly tweener: Tweener) {
    super();
    this.visible = false;
    this.eventMode = 'none';
    this.dim.rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(UI_COLOR.black);
    this.addChild(this.dim, this.band, this.figure, this.words, this.plate);
  }

  async show(card: PathCutInCard): Promise<void> {
    this.visible = true;
    this.alpha = 1;
    if (card.short) return this.showShort(card);
    this.drawBand(card.color);
    this.layoutFigure(card);
    this.layoutWords(card);
    this.plate.visible = false;
    this.band.visible = this.figure.visible = this.words.visible = true;
    const calm = prefersReducedMotion();
    if (calm) {
      this.dim.alpha = C.dim;
      this.alpha = 0;
      await this.tweener.run(C.calm.fade, (v) => (this.alpha = v));
      await this.tweener.wait(C.calm.hold);
      card.onOut?.();
      await this.tweener.run(C.calm.fade, (v) => (this.alpha = 1 - v));
      this.visible = false;
      return;
    }
    this.dim.alpha = 0;
    this.place(1);
    await this.tweener.run(C.dimIn, (v) => (this.dim.alpha = C.dim * v));
    await this.tweener.run(C.slide, (v) => this.place(1 - v), easeOut);
    await this.tweener.wait(C.hold);
    card.onOut?.();
    await this.tweener.run(C.out, (v) => {
      this.alpha = 1 - v;
      this.place(-v * 0.3);
    }, easeIn);
    this.visible = false;
    this.place(0);
  }

  /** `k`: 1 = everything off to its side, 0 = at rest. */
  private place(k: number): void {
    this.band.x = -DESIGN_WIDTH * k;
    this.figure.x = -C.portraitX * 1.4 * k;
    this.words.x = DESIGN_WIDTH * 0.25 * k;
  }

  private async showShort(card: PathCutInCard): Promise<void> {
    const s = C.short;
    this.band.visible = this.figure.visible = this.words.visible = false;
    this.dim.alpha = 0;
    this.plate.visible = true;
    for (const child of this.plate.removeChildren()) child.destroy({ children: true });
    const name = txt(card.name, s.size, WHITE, { bold: true, wrap: C.textW });
    name.style.stroke = { color: darken(card.color, 0.6), width: 8 };
    name.anchor.set(0.5);
    name.position.set(DESIGN_WIDTH / 2, s.y);
    const back = new Graphics().rect(0, s.y - s.plateH / 2, DESIGN_WIDTH, s.plateH).fill({ color: darken(card.color, 0.4), alpha: s.plateAlpha });
    back.rect(0, s.y - s.plateH / 2, DESIGN_WIDTH, C.edge).fill(card.color).rect(0, s.y + s.plateH / 2 - C.edge, DESIGN_WIDTH, C.edge).fill(card.color);
    this.plate.addChild(back, name);
    const calm = prefersReducedMotion();
    await this.tweener.run(calm ? C.calm.fade : s.in, (v) => (this.plate.alpha = v), easeOut);
    await this.tweener.wait(s.hold);
    card.onOut?.();
    await this.tweener.run(s.out, (v) => (this.plate.alpha = 1 - v), easeIn);
    this.visible = false;
  }

  private drawBand(color: number): void {
    const top = C.bandY - C.bandH / 2;
    const bottom = C.bandY + C.bandH / 2;
    const g = this.band.clear();
    g.poly([0, top + C.bandSkew, DESIGN_WIDTH, top, DESIGN_WIDTH, bottom - C.bandSkew, 0, bottom]).fill({ color: darken(color, 0.55), alpha: C.bandAlpha });
    g.poly([0, top + C.bandSkew, DESIGN_WIDTH, top, DESIGN_WIDTH, top + C.bandH * 0.32, 0, top + C.bandSkew + C.bandH * 0.32]).fill({ color, alpha: 0.55 });
    for (let i = 0; i < C.lines; i++) {
      const y = top + C.bandSkew * 0.5 + ((i * SPREAD) % 1) * (C.bandH - C.bandSkew);
      const x = ((i * SPREAD * 3) % 1) * DESIGN_WIDTH * 0.6;
      g.moveTo(x, y).lineTo(x + DESIGN_WIDTH * (0.25 + ((i * SPREAD * 7) % 1) * 0.4), y).stroke({ width: 2 + (i % 3) * 2, color: lighten(color, 0.6), alpha: C.lineAlpha });
    }
    g.moveTo(0, top + C.bandSkew).lineTo(DESIGN_WIDTH, top).stroke({ width: C.edge, color: WHITE });
    g.moveTo(0, bottom).lineTo(DESIGN_WIDTH, bottom - C.bandSkew).stroke({ width: C.edge, color: WHITE });
  }

  /** The portrait, or the hero's sprite (with a rim of the path colour) standing on the band's lower edge. */
  private layoutFigure(card: PathCutInCard): void {
    for (const child of this.figure.removeChildren()) child.destroy({ children: true });
    const texture = card.portrait ?? card.sprite;
    this.figure.visible = texture !== null;
    if (!texture) return;
    const bottom = C.bandY + C.bandH / 2 + C.portraitBottom;
    const scale = C.portraitH / texture.height;
    if (!card.portrait) {
      const rim = new Sprite(texture);
      rim.anchor.set(0.5, 1);
      rim.scale.set(scale * 1.07);
      rim.tint = card.color;
      rim.alpha = C.rim;
      rim.blendMode = 'add';
      rim.position.set(C.portraitX, bottom);
      this.figure.addChild(rim);
    }
    const body = new Sprite(texture);
    body.anchor.set(0.5, 1);
    body.scale.set(scale);
    body.position.set(C.portraitX, bottom);
    this.figure.addChild(body);
  }

  private layoutWords(card: PathCutInCard): void {
    for (const child of this.words.removeChildren()) child.destroy({ children: true });
    const emblem = emblemNode(card.key, C.kicker * 1.3, card.color);
    const kicker = txt(card.kicker, C.kicker, lighten(card.color, 0.5), { bold: true });
    const name = txt(card.name, C.name, WHITE, { bold: true, wrap: C.textW });
    name.style.stroke = { color: darken(card.color, 0.6), width: 10 };
    const sub = txt(card.sub, C.sub, UI_COLOR.text, { bold: true, wrap: C.textW });
    const nameY = C.bandY - name.height / 2;
    emblem.position.set(C.textX + C.kicker * 0.65, nameY - C.gap - C.kicker * 0.8);
    kicker.position.set(C.textX + C.kicker * 1.3 + C.gap * 2, nameY - C.gap - kicker.height);
    name.position.set(C.textX, nameY);
    sub.position.set(C.textX, nameY + name.height + C.gap);
    this.words.addChild(emblem, kicker, name, sub);
  }
}

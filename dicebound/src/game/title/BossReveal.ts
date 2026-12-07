import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { TITLE_ART } from '../anim/titleArt';
import { TITLE } from '../anim/titleTuning';
import { backOut, easeIn, easeOut } from '../anim/tween';
import { artStore } from '../artStore';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { titleTexture } from './draw';
import { OrrundShape } from './OrrundShape';
import type { TitleStop } from './realms';
import { revealPhase, type Beat } from './timeline';

const RIM_COPIES = 12;
const HALO_ALPHA = 0.16;
const GOLDEN = 0.618034;
const FX_CENTRE_LIFT = 0;
const SCENE_FRAME_COLOR = 0xf2b134;

interface Figure { node: Container; shape: OrrundShape | null }

/** Boss portraits that step in at each realm stop, with the flash and shake that announce them. */
export class BossReveal extends Container {
  private readonly figures: Figure[] = [];
  private readonly flash = new Container();
  private readonly ring = new Graphics();
  private readonly sparks = new Graphics();
  private readonly fx = new Sprite();
  private readonly blink = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(0xffffff);
  private flashedSlot = -1;
  private flashStart = 0;

  constructor(private readonly stops: TitleStop[]) {
    super();
    for (const stop of stops) {
      const figure = this.makeFigure(stop);
      figure.node.visible = false;
      figure.node.position.set(TITLE.portrait.x, TITLE.portrait.y);
      this.figures.push(figure);
      this.addChild(figure.node);
    }
    this.fx.anchor.set(0.5);
    this.fx.blendMode = 'add';
    this.fx.position.set(TITLE.portrait.x, TITLE.portrait.y + FX_CENTRE_LIFT);
    this.ring.blendMode = 'add';
    this.sparks.blendMode = 'add';
    this.blink.alpha = 0;
    this.flash.addChild(this.ring, this.sparks, this.fx);
    this.addChild(this.flash);
  }

  /** The white blink is a full-screen overlay: the scene puts it above everything. */
  get blinkLayer(): Graphics {
    return this.blink;
  }

  private makeFigure(stop: TitleStop): Figure {
    const rim = TITLE.rim[stop.id];
    const shown = stop.kind === 'open';
    const ids = shown ? stop.portraitIds : stop.kind === 'abyss' ? [TITLE_ART.orrund] : stop.portraitIds.filter((id) => !id.endsWith('_intro'));
    const id = ids.find((candidate) => titleTexture(candidate) !== null);
    const texture = id ? titleTexture(id) : null;
    const node = new Container();
    if (!texture) {
      const shape = new OrrundShape(rim);
      node.addChild(shape);
      return { node, shape };
    }
    if (!shown) {
      this.addSilhouette(node, texture, rim);
      return { node, shape: null };
    }
    if (id?.endsWith('_intro')) this.addSceneCard(node, texture);
    else {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);
      this.fit(sprite, texture, TITLE.portrait.height, TITLE.portrait.maxWidth);
      node.addChild(sprite);
    }
    return { node, shape: null };
  }

  private fit(sprite: Sprite, texture: Texture, height: number, maxWidth: number): void {
    sprite.scale.set(Math.min(height / texture.height, maxWidth / texture.width));
  }

  /** Black cut-out with a bright rim: the same picture tinted to the rim colour, ringed behind a black copy. */
  private addSilhouette(node: Container, texture: Texture, rim: number): void {
    const p = TITLE.portrait;
    const make = (tint: number, dx: number, dy: number): Sprite => {
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5);
      this.fit(sprite, texture, p.height, p.maxWidth);
      sprite.tint = tint;
      sprite.position.set(dx, dy);
      return sprite;
    };
    // Two rings of tinted copies: a wide soft halo, then a tight bright edge.
    for (const [gap, alpha] of [[p.silhouetteGap * 2.4, HALO_ALPHA], [p.silhouetteGap, 1]] as const) {
      for (let i = 0; i < RIM_COPIES; i++) {
        const a = (i / RIM_COPIES) * Math.PI * 2;
        const copy = make(rim, Math.cos(a) * gap, Math.sin(a) * gap);
        copy.alpha = alpha;
        if (alpha < 1) copy.blendMode = 'add';
        node.addChild(copy);
      }
    }
    node.addChild(make(TITLE.silhouetteFill, 0, 0));
  }

  /** A full splash picture (the Old Road's boss has only an intro scene): a rounded window with a gold frame. */
  private addSceneCard(node: Container, texture: Texture): void {
    const p = TITLE.portrait;
    const sprite = new Sprite(texture);
    sprite.anchor.set(0.5);
    sprite.scale.set(Math.max(p.sceneW / texture.width, p.sceneH / texture.height));
    const mask = new Graphics().roundRect(-p.sceneW / 2, -p.sceneH / 2, p.sceneW, p.sceneH, p.sceneRadius).fill(0xffffff);
    sprite.mask = mask;
    const frame = new Graphics().roundRect(-p.sceneW / 2, -p.sceneH / 2, p.sceneW, p.sceneH, p.sceneRadius).stroke({ width: p.frame, color: SCENE_FRAME_COLOR });
    node.addChild(sprite, mask, frame);
  }

  /** Returns the screen-shake offset for this frame. */
  update(timeMs: number, beat: Beat, reduced: boolean): { x: number; y: number } {
    const { inP, outP } = revealPhase(beat.since);
    const r = TITLE.reveal;
    this.figures.forEach((figure, i) => {
      const active = i === beat.stop && inP > 0 && outP < 1;
      figure.node.visible = active;
      if (!active) return;
      figure.shape?.update(timeMs, reduced);
      const alpha = easeOut(inP) * (1 - easeIn(outP));
      figure.node.alpha = alpha;
      if (reduced) {
        figure.node.position.set(TITLE.portrait.x, TITLE.portrait.y);
        figure.node.scale.set(1);
        return;
      }
      const bob = Math.sin((timeMs / r.idleBobMs) * Math.PI * 2) * r.idleBob;
      figure.node.position.set(TITLE.portrait.x + (1 - easeOut(inP)) * r.slide + easeIn(outP) * r.slideOut, TITLE.portrait.y + bob);
      figure.node.scale.set(r.startScale + (1 - r.startScale) * backOut(inP));
    });
    if (reduced) {
      this.flash.visible = false;
      this.blink.alpha = 0;
      return { x: 0, y: 0 };
    }
    this.flash.visible = true;
    if (inP > 0 && this.flashedSlot !== beat.slot) {
      this.flashedSlot = beat.slot;
      this.flashStart = timeMs;
    }
    return this.drawFlash(timeMs - this.flashStart, this.flashedSlot === beat.slot ? TITLE.rim[this.stops[beat.stop]?.id ?? 'classic'] : 0xffffff);
  }

  private drawFlash(ft: number, color: number): { x: number; y: number } {
    const f = TITLE.flash;
    const { x: cx, y: cy } = TITLE.portrait;
    this.ring.clear();
    this.sparks.clear();
    this.blink.alpha = ft >= 0 && ft < f.whiteMs ? f.whiteAlpha * (1 - ft / f.whiteMs) : 0;
    this.fxFrame(ft);
    if (ft < 0 || ft > Math.max(f.ringMs, f.sparkMs)) return { x: 0, y: 0 };
    const ringP = Math.min(1, ft / f.ringMs);
    if (ringP < 1) this.ring.circle(cx, cy, f.ringRadius * easeOut(ringP)).stroke({ width: f.ringWidth * (1 - ringP) + 2, color, alpha: 1 - ringP });
    const sparkP = Math.min(1, ft / f.sparkMs);
    if (sparkP < 1) {
      for (let k = 0; k < f.sparks; k++) {
        const angle = (k / f.sparks) * Math.PI * 2 + 0.3 * (k % 3);
        const dist = f.sparkDist * easeOut(sparkP) * (0.6 + 0.4 * ((k * GOLDEN) % 1));
        const len = f.sparkLen * (1 - sparkP);
        this.sparks.moveTo(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist).lineTo(cx + Math.cos(angle) * (dist + len), cy + Math.sin(angle) * (dist + len));
      }
      this.sparks.stroke({ width: 5, color: 0xfff1c9, alpha: 1 - sparkP, cap: 'round' });
    }
    const s = TITLE.shake;
    if (ft >= s.ms) return { x: 0, y: 0 };
    const decay = (1 - ft / s.ms) ** 2;
    return { x: Math.sin(ft * 0.09) * s.amp * decay, y: Math.cos(ft * 0.13) * s.amp * decay };
  }

  /** The painted reveal sequence, when it exists. */
  private fxFrame(ft: number): void {
    const frames = artStore()?.sequence(TITLE_ART.revealFx) ?? [];
    const index = Math.floor(ft / TITLE.flash.frameMs);
    const texture = frames[index];
    this.fx.visible = ft >= 0 && texture !== undefined;
    if (!texture) return;
    this.fx.texture = texture;
    this.fx.scale.set(TITLE.flash.fxSize / Math.max(texture.width, texture.height));
  }
}

import { ColorMatrixFilter, Container, Graphics, Sprite } from 'pixi.js';
import { PIXEL_LAB } from '../anim/pixelLabTuning';
import { LoopFx } from '../views/LoopFx';
import type { PixelSheets, Tier } from './PixelSheets';

export interface Look {
  tier: Tier;
  weapon: string;
  shield: boolean;
  aura: boolean;
}

const BLACK = 0x000000;
/** Every channel to full, alpha kept: the hit flash. */
const WHITE_MATRIX = [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0] as const;

interface Playing {
  name: string;
  index: number;
  elapsed: number;
  done?: () => void;
  impact?: () => void;
}

/**
 * A paper-doll pixel fighter: one sprite per generated layer, stacked in the sheet's order, all switching frame
 * together. Equipment changes swap which rows the sprites read (weapon row, shield shown or not, tier sheet).
 */
export class PixelFighter extends Container {
  readonly doll = new Container();
  private readonly sprites = new Map<string, Sprite>();
  private readonly flashFilter = new ColorMatrixFilter();
  private readonly aura = new LoopFx(PIXEL_LAB.aura.fx);
  private playing: Playing;
  private scaleNow = 1;
  look: Look = { tier: 't1', weapon: 'sword', shield: true, aura: false };

  constructor(
    private readonly sheets: PixelSheets,
    readonly char: 'knight' | 'wolf',
    scale: number,
  ) {
    super();
    const meta = sheets.meta;
    const sh = PIXEL_LAB.shadow;
    const w = meta.frame * sh.width * scale;
    this.addChild(new Graphics().ellipse(0, sh.drop, w / 2, (w * sh.aspect) / 2).fill({ color: BLACK, alpha: sh.alpha }));
    this.addChild(this.aura, this.doll);
    for (const layer of meta[char].order) {
      const sprite = new Sprite();
      sprite.anchor.set(0.5, (meta.baseline + 1) / meta.frame);
      sprite.roundPixels = true;
      this.sprites.set(layer, sprite);
      this.doll.addChild(sprite);
    }
    (this.flashFilter.matrix as number[]).splice(0, WHITE_MATRIX.length, ...WHITE_MATRIX);
    this.setScale(scale);
    this.playing = { name: 'idle', index: 0, elapsed: 0 };
    this.show();
  }

  setScale(scale: number): void {
    this.scaleNow = scale;
    this.doll.scale.set(scale * Math.sign(this.doll.scale.x || 1), scale);
  }

  /** +1 keeps the art as drawn, -1 mirrors it (the knight running back to its slot). */
  set facing(dir: 1 | -1) {
    this.doll.scale.x = this.scaleNow * dir;
  }

  setLook(look: Partial<Look>): void {
    this.look = { ...this.look, ...look };
    const a = PIXEL_LAB.aura;
    if (this.look.aura) this.aura.place(0, -a.lift * (this.scaleNow / this.sheets.meta.scale), a.size * (this.scaleNow / this.sheets.meta.scale));
    else this.aura.hide();
    this.aura.alpha = a.alpha;
    this.show();
  }

  get anim(): string {
    return this.playing.name;
  }

  /** Loops `name` (idle, run). */
  loop(name: string): void {
    if (this.playing.name === name && !this.playing.done) return;
    this.playing = { name, index: 0, elapsed: 0 };
    this.show();
  }

  /** Plays `name` once; `onImpact` fires on its impact frame. Resolves on the last frame's end (it then holds). */
  play(name: string, onImpact?: () => void): Promise<void> {
    return new Promise((done) => {
      this.playing = { name, index: 0, elapsed: 0, done, ...(onImpact ? { impact: onImpact } : {}) };
      this.show();
      if (this.info().impact === 0) this.fireImpact();
    });
  }

  private info() {
    const anim = this.sheets.meta[this.char].anims[this.playing.name];
    if (!anim) throw new Error(`no animation ${this.playing.name}`);
    return anim;
  }

  private fireImpact(): void {
    const hit = this.playing.impact;
    delete this.playing.impact;
    hit?.();
  }

  /** Advances by `dt` ms of animation time (the page scales it by game speed and stops it in hit-stop). */
  update(dt: number): void {
    const anim = this.info();
    const p = this.playing;
    p.elapsed += dt;
    let frameMs = anim.ms[p.index] ?? anim.ms[0] ?? 1;
    while (p.elapsed >= frameMs) {
      p.elapsed -= frameMs;
      if (p.index + 1 < anim.count) p.index++;
      else if (anim.loop) p.index = 0;
      else {
        p.elapsed = 0;
        const done = p.done;
        delete p.done;
        done?.();
        break;
      }
      if (p.index === anim.impact) this.fireImpact();
      frameMs = anim.ms[p.index] ?? frameMs;
    }
    this.show();
  }

  /** Puts the current frame of every layer on its sprite. */
  private show(): void {
    const meta = this.sheets.meta[this.char];
    const index = this.info().start + this.playing.index;
    const front = meta.weaponFront?.[index] ?? false;
    for (const [layer, sprite] of this.sprites) {
      let row = layer;
      let visible = true;
      if (layer === 'weaponBack' || layer === 'weaponFront') {
        row = this.look.weapon;
        visible = (layer === 'weaponFront') === front;
      }
      if (layer === 'shield') visible = this.look.shield;
      sprite.visible = visible;
      if (visible) sprite.texture = this.sheets.texture(this.char, this.look.tier, row, index);
    }
  }

  /** White silhouette on (hit flash) or off. */
  setFlash(on: boolean): void {
    this.doll.filters = on ? [this.flashFilter] : [];
  }
}

import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { easeOut, type Tweener } from '../anim/tween';
import { prefersReducedMotion } from '../anim/tuning';
import { COMBO_PLATE, pictureOf } from '../anim/spiritArt';
import { SPIRIT_TUNING } from '../anim/spiritTuning';
import { FONT_FAMILY, UI_COLOR } from '../theme';

const S = SPIRIT_TUNING.slam;
const R = S.ribbon;
const TAU = Math.PI * 2;
const GEMS = [0xff3b5c, 0x3fe08a, 0x3f8cff];

/**
 * The combo's word slammed over the board on a plate: the painted `ui_combo_plate` when it exists, else a gold
 * ribbon drawn here. Text is always code (EN/TH). Rays turn behind it and a ring shocks out as it lands; it stays up
 * on its own clock (the fanfare event only waits for the landing), and `extend` keeps it up with a new line under it.
 */
export class SlamWord extends Container {
  private readonly rays = new Graphics();
  private readonly ring = new Graphics();
  private readonly ribbon = new Graphics();
  private readonly plate = new Sprite();
  private readonly word: Text;
  private readonly sub: Text;
  private clock = 0;
  private hold = 0;
  private color: number = UI_COLOR.gold;
  private active = false;

  constructor(private readonly tweener: Tweener) {
    super();
    this.eventMode = 'none';
    this.visible = false;
    this.position.set(S.x, S.y);
    this.plate.anchor.set(0.5);
    const style = { fontFamily: FONT_FAMILY, fontWeight: '900' as const, fill: UI_COLOR.gold, stroke: { color: UI_COLOR.black, width: 10 } };
    this.word = new Text({ text: '', style: { ...style, fontSize: S.word[2] ?? S.sub, dropShadow: { color: UI_COLOR.black, ...S.wordShadow, angle: Math.PI / 2 } } });
    this.sub = new Text({ text: '', style: { ...style, fontSize: S.sub, fill: UI_COLOR.text, stroke: { color: UI_COLOR.black, width: S.subStroke } } });
    this.word.anchor.set(0.5);
    this.sub.anchor.set(0.5);
    this.rays.blendMode = 'add';
    this.ring.blendMode = 'add';
    this.addChild(this.rays, this.ring, this.ribbon, this.plate, this.word, this.sub);
  }

  /** Slams `word` in; resolves once it has landed and had its beat (it then holds and leaves by itself). */
  async show(word: string, sub: string, color: number, intensity: number): Promise<void> {
    this.color = color;
    this.word.text = word;
    this.word.style.fill = color;
    this.word.style.fontSize = S.word[intensity] ?? S.word[2] ?? S.sub;
    this.drawPlate();
    // Long words (STRAIGHT!, the Thai ones) shrink to stay on the plate.
    const room = this.plate.visible ? this.plate.width * S.artWindow.w - S.artPad * 2 : S.plateW - S.fitPad * 2;
    this.word.scale.set(1);
    if (this.word.width > room) this.word.style.fontSize = Math.floor((this.word.style.fontSize * room) / this.word.width);
    this.word.style.stroke = { color: UI_COLOR.black, width: Math.round(this.word.style.fontSize * S.wordStroke) };
    this.hold = S.hold[intensity] ?? S.hold[2] ?? 0;
    this.setSub(sub);
    this.drawRays();
    this.clock = 0;
    this.active = true;
    this.visible = true;
    this.update(0);
    await this.tweener.wait((prefersReducedMotion() ? S.calmIn : S.slamIn + S.settle) + S.beat);
  }

  /** Keeps the word up a while longer with a new line under it (the jackpot's paid amount). */
  extend(sub: string): void {
    // Already gone (a long payout before it): it comes back without the slam, already landed.
    if (!this.active) {
      this.active = true;
      this.visible = true;
      this.clock = this.hold;
    }
    this.setSub(sub);
    this.clock = Math.min(this.clock, Math.max(S.slamIn + S.settle, this.hold - S.extendHold));
  }

  /** Leaves at once (a cut-in is coming over it). */
  dismiss(): void {
    if (this.active) this.clock = Math.max(this.clock, this.hold);
  }

  /** Stacks the word over its line inside the plate; the word shrinks when both would not fit (tall Thai marks). */
  private setSub(sub: string): void {
    this.sub.text = sub;
    this.sub.visible = sub.length > 0;
    const inner = this.plate.visible ? (this.plate.height * S.artWindow.h) / 2 - S.artPadY : S.plateH / 2 - S.fitPadY;
    const subH = this.sub.height;
    this.sub.y = inner - subH / 2;
    const bottom = this.sub.visible ? this.sub.y - subH / 2 - S.subGap : inner;
    const room = bottom + inner;
    this.word.scale.set(1);
    this.word.scale.set(Math.min(1, room / (this.word.height * S.wordInk)));
    this.word.y = (bottom - inner) / 2;
  }

  private drawPlate(): void {
    const art = pictureOf(COMBO_PLATE);
    this.plate.visible = art !== null;
    this.ribbon.visible = art === null;
    if (art) {
      this.plate.texture = art;
      this.plate.scale.set(S.plateArtW / art.width);
      return;
    }
    const w = S.plateW;
    const h = S.plateH;
    const g = this.ribbon.clear();
    // Tails fold back behind the body at both ends, notched like a ribbon.
    for (const side of [-1, 1]) {
      const x0 = (side * w) / 2;
      const x1 = x0 + side * R.tailW;
      g.poly([x0 - side * R.tailW, -h / 2 + R.tailDrop, x1, -h / 2 + R.tailDrop, x1 - side * R.tailW * R.notch, R.tailDrop / 2, x1, h / 2 + R.tailDrop, x0 - side * R.tailW, h / 2 + R.tailDrop]).fill(R.tail).stroke({ width: R.inner, color: R.rimColor });
      g.poly([x0, h / 2, x0 - side * R.tailW, h / 2 + R.tailDrop, x0 - side * R.tailW, h / 2]).fill(R.tailDeep);
    }
    g.roundRect(-w / 2, -h / 2, w, h, R.radius).fill(R.body).stroke({ width: R.rim, color: R.rimColor });
    const pad = R.rim + R.inner;
    g.roundRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2, R.radius - pad / 2).stroke({ width: R.inner / 2, color: R.innerColor, alpha: R.innerAlpha });
    for (let i = 0; i < R.gems; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / R.gems;
      for (const y of [-h / 2, h / 2]) g.poly([x, y - R.gem, x + R.gem, y, x, y + R.gem, x - R.gem, y]).fill(GEMS[i % GEMS.length] ?? R.rimColor).stroke({ width: R.gemLine, color: R.innerColor });
    }
  }

  private drawRays(): void {
    const g = this.rays.clear();
    for (let i = 0; i < S.rays; i++) {
      const a = (i / S.rays) * TAU;
      g.poly([0, 0, Math.cos(a - S.rayWidth) * S.rayLen, Math.sin(a - S.rayWidth) * S.rayLen, Math.cos(a + S.rayWidth) * S.rayLen, Math.sin(a + S.rayWidth) * S.rayLen]).fill({ color: 0xffffff, alpha: S.rayAlpha });
    }
    this.rays.tint = this.color;
  }

  update(deltaMs: number): void {
    if (!this.active) return;
    this.clock += deltaMs;
    const t = this.clock;
    const calm = prefersReducedMotion();
    const landed = calm ? S.calmIn : S.slamIn;
    if (t >= this.hold + S.out) {
      this.active = false;
      this.visible = false;
      return;
    }
    let scale = 1;
    if (!calm && t < S.slamIn) scale = S.from - (S.from - S.overshoot) * easeOut(t / S.slamIn);
    else if (!calm && t < S.slamIn + S.settle) scale = S.overshoot + (1 - S.overshoot) * easeOut((t - S.slamIn) / S.settle);
    this.scale.set(scale);
    const out = t > this.hold ? (t - this.hold) / S.out : 0;
    this.alpha = Math.min(1, t / landed) * (1 - out);
    this.rays.visible = !calm;
    this.rays.rotation = t * S.raySpin * TAU;
    this.ring.clear();
    const since = t - S.slamIn;
    if (calm || since < 0 || since > S.ring.time) return;
    const k = since / S.ring.time;
    this.ring.circle(0, 0, (S.plateW / 2) * (S.ring.from + (S.ring.to - S.ring.from) * easeOut(k))).stroke({ width: S.ring.width * (1 - k), color: this.color, alpha: 1 - k });
  }
}

import { Container, Graphics, NineSliceSprite, Rectangle, Texture, type Text } from 'pixi.js';
import { realFrame } from '../../artStore';
import { prefersReducedMotion } from '../../anim/tuning';
import { backOut, easeIn, easeOut, type Tweener } from '../../anim/tween';
import { UI_COLOR } from '../../theme';
import { num } from './itemModel';
import { txt } from './kit';
import { INV } from './tuning';

export interface StatChange {
  label: string;
  diff: number;
  suffix: string;
}

interface Line {
  box: Container;
  glow: Graphics;
  text: Text;
}

/**
 * The "what just changed" card over the portrait. Each line rushes in with a flash: gains in green with gold sparks
 * rising (power up), losses in red with embers falling (power down); then the card drifts away and fades.
 */
export class StatToast extends Container {
  private readonly back = new Graphics();
  /** `ui_stat_toast_gain` / `_loss` behind the lines; the drawn box above is the fallback. */
  private plate: NineSliceSprite | null = null;
  private plateTex: Texture | null = null;
  private readonly lines: Line[] = [];
  private readonly sparks: Graphics[] = [];
  private nextSpark = 0;
  private run = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    this.visible = false;
    this.eventMode = 'none';
    this.addChild(this.back);
    for (let i = 0; i < INV.statToast.fx.pool; i++) {
      const s = new Graphics().star(0, 0, 4, INV.statToast.fx.spark, INV.statToast.fx.spark * 0.4).fill(0xffffff);
      s.blendMode = 'add';
      s.visible = false;
      this.sparks.push(s);
    }
  }

  hide(): void {
    this.run++;
    this.visible = false;
  }

  show(changes: StatChange[]): void {
    const T = INV.statToast;
    const run = ++this.run;
    const calm = prefersReducedMotion();
    const allUp = changes.every((c) => c.diff > 0);
    const allDown = changes.every((c) => c.diff < 0);
    let textW = 0;
    changes.forEach((c, i) => {
      const line = this.lineAt(i);
      const up = c.diff > 0;
      line.text.text = `${up ? '▲' : '▼'} ${c.label} ${up ? '+' : ''}${num(c.diff)}${c.suffix}`;
      line.text.style.fill = up ? INV.statAnim.up : INV.statAnim.down;
      textW = Math.max(textW, line.text.width);
    });
    // Mixed changes take the plate of the first line (the net direction); the lines keep their own colours.
    const art = realFrame(changes[0] && changes[0].diff > 0 ? 'ui_stat_toast_gain' : 'ui_stat_toast_loss');
    const P = T.plate;
    const k = art ? Math.max(P.scale, textW / (P.w - P.left - P.right)) : 1;
    const width = art ? P.w * k : Math.max(T.w, textW + T.pad * 2);
    const inset = art ? P.left * k : T.pad;
    const top = art ? P.top * k + P.gap : T.pad;
    const height = art ? top + changes.length * T.lineH + P.bottom * k : T.pad * 2 + changes.length * T.lineH;
    this.back.clear();
    if (art) this.showPlate(art, k, height / k);
    else this.back.roundRect(0, 0, width, height, T.radius).fill({ color: T.back, alpha: T.backAlpha }).stroke({ width: 5, color: allUp ? INV.statAnim.up : allDown ? INV.statAnim.down : UI_COLOR.panelLine });
    if (this.plate) this.plate.visible = !!art;
    this.lines.forEach((line, i) => (line.box.visible = i < changes.length));
    for (const s of this.sparks) s.visible = false;
    this.position.set(T.x, T.y);
    this.alpha = 1;
    this.visible = true;
    changes.forEach((c, i) => {
      const line = this.lineAt(i);
      const up = c.diff > 0;
      const y = top + i * T.lineH;
      line.glow.clear().roundRect(-8, 2, width - inset * 2 + 16, T.lineH - 6, 10).fill(up ? T.fx.gold : INV.statAnim.down);
      line.glow.alpha = 0;
      line.box.position.set(inset, y);
      line.box.alpha = 1;
      if (calm) return;
      line.box.alpha = 0;
      void this.tweener.wait(i * T.fx.stagger).then(() => {
        if (run !== this.run) return;
        void this.tweener.run(T.fx.slide, (v) => {
          if (run !== this.run) return;
          line.box.x = inset - T.fx.from * (1 - v);
          line.box.alpha = Math.min(1, v * 2);
        }, backOut);
        void this.tweener.run(T.fx.flash, (v) => run === this.run && (line.glow.alpha = T.fx.flashAlpha * (1 - v)), easeOut);
        for (let n = 0; n < T.fx.perLine; n++) this.spark(run, up, inset + ((n + 0.5) / T.fx.perLine) * (width - inset * 2), y + T.lineH / 2, n);
      });
    });
    const drift = allDown ? T.fx.drift : -T.fx.drift;
    void this.tweener
      .wait(T.hold + (calm ? 0 : changes.length * T.fx.stagger))
      .then(() => (run === this.run ? this.tweener.run(T.fade, (v) => {
        if (run !== this.run) return;
        this.alpha = 1 - v;
        if (!calm) this.y = T.y + drift * v;
      }, easeIn) : undefined))
      .then(() => {
        if (run === this.run) this.visible = false;
      });
  }

  /** Lays the plate behind the lines: scaled uniformly by `k`, with only its middle stretching down to `rows` texture rows. */
  private showPlate(art: Texture, k: number, rows: number): void {
    const P = INV.statToast.plate;
    if (this.plateTex !== art || !this.plate) {
      this.plate?.destroy();
      const cut = new Texture({ source: art.source, frame: new Rectangle(art.frame.x + P.x, art.frame.y, P.w, art.height) });
      this.plate = new NineSliceSprite({ texture: cut, leftWidth: P.left, rightWidth: P.right, topHeight: P.top, bottomHeight: P.bottom });
      this.plateTex = art;
      this.addChildAt(this.plate, 1);
    }
    this.plate.scale.set(k);
    this.plate.width = P.w;
    this.plate.height = Math.max(P.top + P.bottom + 1, rows);
  }

  private lineAt(i: number): Line {
    let line = this.lines[i];
    if (!line) {
      const box = new Container();
      const glow = new Graphics();
      glow.blendMode = 'add';
      const text = txt('', INV.statToast.size, UI_COLOR.text, { bold: true });
      box.addChild(glow, text);
      // Sparks stay on top of every line.
      this.addChild(box, ...this.sparks);
      line = { box, glow, text };
      this.lines.push(line);
    }
    return line;
  }

  /** One spark: gains rise in gold and green, losses fall in red. */
  private spark(run: number, up: boolean, x: number, y: number, k: number): void {
    const F = INV.statToast.fx;
    const s = this.sparks[this.nextSpark++ % this.sparks.length];
    if (!s) return;
    s.tint = up ? (k % 2 === 0 ? F.gold : INV.statAnim.up) : INV.statAnim.down;
    s.visible = true;
    const travel = (up ? -1 : 1) * F.travel * (0.6 + 0.4 * ((k * 7) % 5) / 4);
    const sway = ((k % 3) - 1) * F.sway;
    void this.tweener.run(F.life + k * 40, (v) => {
      if (run !== this.run) return;
      s.position.set(x + sway * v, y + travel * v);
      s.alpha = 1 - v;
      s.scale.set(1.2 - 0.7 * v);
      s.rotation = v * 3;
    }, easeOut).then(() => {
      if (run === this.run) s.visible = false;
    });
  }
}

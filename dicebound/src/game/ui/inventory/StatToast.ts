import { Container, Graphics, type Text } from 'pixi.js';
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
    let width: number = T.w;
    changes.forEach((c, i) => {
      const line = this.lineAt(i);
      const up = c.diff > 0;
      line.text.text = `${up ? '▲' : '▼'} ${c.label} ${up ? '+' : ''}${num(c.diff)}${c.suffix}`;
      line.text.style.fill = up ? INV.statAnim.up : INV.statAnim.down;
      width = Math.max(width, line.text.width + T.pad * 2);
    });
    const height = T.pad * 2 + changes.length * T.lineH;
    this.back.clear().roundRect(0, 0, width, height, T.radius).fill({ color: T.back, alpha: T.backAlpha }).stroke({ width: 5, color: allUp ? INV.statAnim.up : allDown ? INV.statAnim.down : UI_COLOR.panelLine });
    this.lines.forEach((line, i) => (line.box.visible = i < changes.length));
    for (const s of this.sparks) s.visible = false;
    this.position.set(T.x, T.y);
    this.alpha = 1;
    this.visible = true;
    changes.forEach((c, i) => {
      const line = this.lineAt(i);
      const up = c.diff > 0;
      const y = T.pad + i * T.lineH;
      line.glow.clear().roundRect(-8, 2, width - T.pad * 2 + 16, T.lineH - 6, 10).fill(up ? T.fx.gold : INV.statAnim.down);
      line.glow.alpha = 0;
      line.box.position.set(T.pad, y);
      line.box.alpha = 1;
      if (calm) return;
      line.box.alpha = 0;
      void this.tweener.wait(i * T.fx.stagger).then(() => {
        if (run !== this.run) return;
        void this.tweener.run(T.fx.slide, (v) => {
          if (run !== this.run) return;
          line.box.x = T.pad - T.fx.from * (1 - v);
          line.box.alpha = Math.min(1, v * 2);
        }, backOut);
        void this.tweener.run(T.fx.flash, (v) => run === this.run && (line.glow.alpha = T.fx.flashAlpha * (1 - v)), easeOut);
        for (let k = 0; k < T.fx.perLine; k++) this.spark(run, up, T.pad + ((k + 0.5) / T.fx.perLine) * (width - T.pad * 2), y + T.lineH / 2, k);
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

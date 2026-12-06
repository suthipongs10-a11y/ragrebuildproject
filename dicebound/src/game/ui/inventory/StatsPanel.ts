import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { UnitStats } from '../../../sim/stats';
import { prefersReducedMotion } from '../../anim/tuning';
import { easeOut, type Tweener } from '../../anim/tween';
import { UI_COLOR } from '../../theme';
import { artStore } from '../../artStore';
import { num, STAT_LIST, type StatKey } from './itemModel';
import { txt } from './kit';
import { INV } from './tuning';

interface Row {
  label: Text;
  value: Text;
  delta: Text;
  shown: number;
  /** Bumped by every change so an older animation stops writing. */
  run: number;
}

/** The effective stats of one unit in two columns; a stat that changes counts to its new value and shows what it gained or lost. */
export class StatsPanel extends Container {
  private readonly rows = new Map<StatKey, Row>();
  private unit = -1;
  private readonly toast = new Container();
  private readonly toastBack = new Graphics();
  private readonly toastLines: Text[] = [];
  private toastRun = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    const { colW, colGap, rowH, labelSize, valueSize, iconSize } = INV.stats;
    const assets = artStore();
    STAT_LIST.forEach((entry, i) => {
      const x = (i % 2) * (colW + colGap);
      const y = Math.floor(i / 2) * rowH;
      const label = txt('', labelSize, UI_COLOR.dim, { bold: true });
      const value = txt('', valueSize, UI_COLOR.text, { bold: true });
      const delta = txt('', INV.text.small, UI_COLOR.heal, { bold: true });
      const iconId = `ui_stat_icons_${entry.key === 'maxHp' ? 'hp' : entry.key}`;
      const hasIcon = !!assets?.has(iconId);
      if (hasIcon && assets) {
        const icon = new Sprite(assets.frame(iconId));
        icon.width = icon.height = iconSize;
        icon.position.set(x, y + (rowH - iconSize) / 2 - 8);
        this.addChild(icon);
      }
      label.position.set(x + (hasIcon ? iconSize + 10 : 0), y);
      value.anchor.set(1, 0);
      value.position.set(x + colW - 4, y - 2);
      delta.anchor.set(1, 0);
      delta.position.set(x + colW - 4, y + valueSize);
      delta.alpha = 0;
      this.addChild(label, value, delta);
      this.rows.set(entry.key, { label, value, delta, shown: Number.NaN, run: 0 });
    });
    this.toast.visible = false;
    this.toast.eventMode = 'none';
    this.toast.addChild(this.toastBack);
    this.addChild(this.toast);
  }

  /** Shows `stats` for unit `uid`; numbers animate only when the same unit's stats changed since last time. */
  set(uid: number, stats: UnitStats): void {
    const same = uid === this.unit;
    const animate = same && !prefersReducedMotion();
    this.unit = uid;
    const changes: Array<{ label: string; diff: number; suffix: string }> = [];
    for (const entry of STAT_LIST) {
      const row = this.rows.get(entry.key);
      if (!row) continue;
      row.label.text = t(entry.label);
      const next = stats[entry.key];
      // A refresh with the same numbers (the game redraws more than once per action) must not cut a running count short.
      if (next === row.shown) continue;
      if (same && !Number.isNaN(row.shown)) changes.push({ label: t(entry.label), diff: next - row.shown, suffix: entry.suffix });
      if (Number.isNaN(row.shown) || !animate || next === row.shown) this.write(row, next, entry.suffix);
      else this.change(row, next, entry.suffix);
    }
    if (changes.length > 0) this.showToast(changes);
    else if (!same) this.toast.visible = false;
  }

  /** The big "what just changed" card over the portrait: green up arrows for gains, red down arrows for losses. */
  private showToast(changes: Array<{ label: string; diff: number; suffix: string }>): void {
    const { x, y, w, pad, size, lineH, radius, hold, fade, back, backAlpha } = INV.statToast;
    const run = ++this.toastRun;
    changes.forEach((c, i) => {
      let line = this.toastLines[i];
      if (!line) {
        line = txt('', size, UI_COLOR.text, { bold: true });
        this.toastLines.push(line);
        this.toast.addChild(line);
      }
      const up = c.diff > 0;
      line.text = `${up ? '▲' : '▼'} ${c.label} ${up ? '+' : ''}${num(c.diff)}${c.suffix}`;
      line.style.fill = up ? INV.statAnim.up : INV.statAnim.down;
      line.position.set(pad, pad + i * lineH);
      line.visible = true;
    });
    this.toastLines.forEach((line, i) => (line.visible = i < changes.length));
    const width = Math.max(w, ...this.toastLines.slice(0, changes.length).map((l) => l.width + pad * 2));
    this.toastBack.clear().roundRect(0, 0, width, pad * 2 + changes.length * lineH, radius).fill({ color: back, alpha: backAlpha }).stroke({ width: 4, color: UI_COLOR.panelLine });
    this.toast.position.set(x, y);
    this.toast.alpha = 1;
    this.toast.visible = true;
    void this.tweener
      .wait(hold)
      .then(() => (run === this.toastRun ? this.tweener.run(fade, (v) => run === this.toastRun && (this.toast.alpha = 1 - v)) : undefined))
      .then(() => {
        if (run === this.toastRun) this.toast.visible = false;
      });
  }

  private write(row: Row, value: number, suffix: string): void {
    row.run++;
    row.shown = value;
    row.value.text = `${num(value)}${suffix}`;
    row.value.style.fill = UI_COLOR.text;
    row.delta.alpha = 0;
  }

  private change(row: Row, to: number, suffix: string): void {
    const from = row.shown;
    const run = ++row.run;
    row.shown = to;
    const up = to > from;
    const tint = up ? INV.statAnim.up : INV.statAnim.down;
    row.delta.text = `${up ? '▲ +' : '▼ '}${num(to - from)}${suffix}`;
    row.delta.style.fill = tint;
    row.value.style.fill = tint;
    row.delta.alpha = 1;
    void this.tweener
      .run(INV.statAnim.duration, (v) => {
        if (row.run === run) row.value.text = `${num(from + (to - from) * v)}${suffix}`;
      }, easeOut)
      .then(() => {
        if (row.run === run) row.value.text = `${num(to)}${suffix}`;
        return this.tweener.wait(INV.statAnim.deltaHold);
      })
      .then(() => {
        if (row.run !== run) return;
        row.delta.alpha = 0;
        row.value.style.fill = UI_COLOR.text;
      });
  }
}

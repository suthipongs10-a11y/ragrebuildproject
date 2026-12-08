import { Container, Sprite, type Text } from 'pixi.js';
import { DUST_IDS, type DustId } from '../../../data/itemSchema';
import { artStore } from '../../artStore';
import { prefersReducedMotion } from '../../anim/tuning';
import { easeOut, type Tweener } from '../../anim/tween';
import { UI_COLOR } from '../../theme';
import { dustMark, txt } from './kit';
import { INV } from './tuning';

interface Entry {
  mark: Container;
  count: Text;
  shown: number | null;
  /** Shrink that keeps a long number inside its slot; the flash pop multiplies it. */
  fit: number;
  /** Bumped by every change so an older flash stops writing. */
  run: number;
}

/**
 * The three dust counters in the bag header: the dust icon and the amount, on the `ui_dust_counter` plate when it is there
 * (icons sit in its sockets); a count that changes pops in the dust colour. Without the plate the row is laid out from the
 * measured widths of the numbers, so a three-digit count never touches the next icon.
 */
export class DustRow extends Container {
  private readonly entries = new Map<DustId, Entry>();
  private readonly plated: boolean;

  constructor(private readonly tweener: Tweener) {
    super();
    const { icon, count, plate } = INV.dust;
    const store = artStore();
    this.plated = !!store?.hasImage('ui_dust_counter');
    if (this.plated && store) {
      const back = new Sprite(store.image('ui_dust_counter'));
      back.scale.set(plate.w / plate.tex.w);
      back.eventMode = 'none';
      this.addChild(back);
    }
    for (const id of DUST_IDS) {
      const mark = dustMark(id, icon);
      const text = txt('0', count, UI_COLOR.text, { bold: true });
      text.anchor.set(0, 0.5);
      this.addChild(mark, text);
      this.entries.set(id, { mark, count: text, shown: null, fit: 1, run: 0 });
    }
    this.layout();
  }

  /** Row height: the plate's, or the icon's with a little air. */
  private get rowH(): number {
    const { plate, icon } = INV.dust;
    return this.plated ? (plate.tex.h * plate.w) / plate.tex.w : icon + 16;
  }

  private layout(): void {
    const { plate, icon, gap, spacing } = INV.dust;
    const k = plate.w / plate.tex.w;
    const mid = this.rowH / 2;
    let x = icon / 2;
    DUST_IDS.forEach((id, i) => {
      const entry = this.entries.get(id);
      if (!entry) return;
      entry.count.scale.set(1);
      if (this.plated) {
        const cx = (plate.sockets[i] ?? 0) * k;
        const left = cx + plate.ring * k + plate.textGap;
        const next = plate.sockets[i + 1];
        const right = next === undefined ? plate.rightEdge * k : next * k - plate.ring * k - plate.textGap;
        entry.fit = Math.min(1, (right - left) / Math.max(1, entry.count.width));
        entry.mark.position.set(cx, mid);
        entry.count.position.set(left, mid);
      } else {
        entry.mark.position.set(x, mid);
        entry.count.position.set(x + icon / 2 + gap, mid);
        x += icon / 2 + gap + entry.count.width + spacing + icon / 2;
      }
      entry.count.scale.set(entry.fit);
    });
  }

  /** Where dust of `kind` arrives, in this row's parent's coordinates. */
  anchor(kind: DustId): { x: number; y: number } {
    const entry = this.entries.get(kind);
    return { x: this.x + (entry?.mark.x ?? 0), y: this.y + (entry?.mark.y ?? 0) };
  }

  set(dust: Record<DustId, number>): void {
    let moved = false;
    for (const id of DUST_IDS) {
      const entry = this.entries.get(id);
      if (!entry || entry.shown === dust[id]) continue;
      const changed = entry.shown !== null;
      entry.shown = dust[id];
      entry.count.text = String(dust[id]);
      moved = true;
      if (changed) this.flash(entry, INV.dust.color[id]);
    }
    if (moved) this.layout();
  }

  private flash(entry: Entry, color: number): void {
    const run = ++entry.run;
    entry.count.style.fill = color;
    const { flashMs, flashScale } = INV.dust;
    // Reduced motion keeps the colour cue and drops the pop.
    const pop = prefersReducedMotion()
      ? this.tweener.wait(flashMs)
      : this.tweener.run(flashMs, (v) => {
          if (run !== entry.run) return;
          const size = 1 + flashScale * (1 - v);
          entry.count.scale.set(size * entry.fit);
          entry.mark.scale.set(size);
        }, easeOut);
    void pop
      .then(() => {
        if (run !== entry.run) return;
        entry.count.style.fill = UI_COLOR.text;
      });
  }
}

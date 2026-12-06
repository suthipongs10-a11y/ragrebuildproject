import { Container, Graphics, type Text } from 'pixi.js';
import { DUST_IDS, type DustId } from '../../../data/itemSchema';
import { prefersReducedMotion } from '../../anim/tuning';
import { easeOut, type Tweener } from '../../anim/tween';
import { UI_COLOR } from '../../theme';
import { drawDiamond, txt } from './kit';
import { INV } from './tuning';

interface Entry {
  mark: Graphics;
  count: Text;
  shown: number | null;
  /** Bumped by every change so an older flash stops writing. */
  run: number;
}

/** The three dust counters in the bag header: a coloured diamond and the amount; a count that changes pops in the dust colour. */
export class DustRow extends Container {
  private readonly entries = new Map<DustId, Entry>();

  constructor(private readonly tweener: Tweener) {
    super();
    const { gem, count, step } = INV.dust;
    DUST_IDS.forEach((id, i) => {
      const mark = drawDiamond(new Graphics(), gem, INV.dust.color[id]);
      mark.position.set(i * step + gem, gem + 8);
      const text = txt('0', count, UI_COLOR.text, { bold: true });
      text.position.set(i * step + gem * 2 + 12, 0);
      this.addChild(mark, text);
      this.entries.set(id, { mark, count: text, shown: null, run: 0 });
    });
  }

  /** Where dust of `kind` arrives, in this row's parent's coordinates. */
  anchor(kind: DustId): { x: number; y: number } {
    const entry = this.entries.get(kind);
    return { x: this.x + (entry?.mark.x ?? 0), y: this.y + (entry?.mark.y ?? 0) };
  }

  set(dust: Record<DustId, number>): void {
    for (const id of DUST_IDS) {
      const entry = this.entries.get(id);
      if (!entry || entry.shown === dust[id]) continue;
      const changed = entry.shown !== null;
      entry.shown = dust[id];
      entry.count.text = String(dust[id]);
      if (changed) this.flash(entry, INV.dust.color[id]);
    }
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
          entry.count.scale.set(size);
          entry.mark.scale.set(size);
        }, easeOut);
    void pop
      .then(() => {
        if (run !== entry.run) return;
        entry.count.style.fill = UI_COLOR.text;
      });
  }
}

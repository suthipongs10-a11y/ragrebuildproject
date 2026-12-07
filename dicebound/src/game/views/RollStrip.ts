import { Container, Graphics, Text } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Combo } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { COMBO_COLOR, UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

const TAU = Math.PI * 2;

interface Chip {
  holder: Container;
  box: Graphics;
  digit: Text;
}

/**
 * The last dice walked with, plus the pending roll. When walking with the pending roll would
 * complete a combo the strip pulses in that combo's colour and names it, before the player commits.
 */
export class RollStrip extends Container {
  private readonly chips: Chip[] = [];
  private readonly caption = label('', TUNING.combo.strip.label, UI_COLOR.text, true);
  private preview: Combo | null = null;
  private clock = 0;

  /** `slots` is how many dice the rules remember: the history plus the pending roll never exceeds it. */
  constructor(slots: number) {
    super();
    const { chip, digit } = TUNING.combo.strip;
    for (let i = 0; i < slots; i++) {
      const box = new Graphics();
      const text = label('', digit, UI_COLOR.text, true);
      text.anchor.set(0.5);
      text.position.set(chip / 2, chip / 2);
      const holder = new Container();
      holder.addChild(box, text);
      this.addChild(holder);
      this.chips.push({ holder, box, digit: text });
    }
    this.caption.anchor.set(0.5);
    this.caption.position.set(0, TUNING.combo.strip.labelY - TUNING.combo.strip.chipY);
    this.addChild(this.caption);
    this.eventMode = 'none';
    this.visible = false;
  }

  /** Board-local centre of the pending chip when `history` dice walked so far sit beside it (same maths as `show`). */
  static pendingAt(history: number, slots: number): { x: number; y: number } {
    const { chip, gap, pendingGap, centerX, chipY } = TUNING.combo.strip;
    const old = Math.max(0, Math.min(history, slots - 1));
    const n = old + 1;
    const extra = old > 0 ? pendingGap - gap : 0;
    const left = -(n * chip + (n - 1) * gap + extra) / 2;
    return { x: centerX + left + old * (chip + gap) + extra + chip / 2, y: chipY };
  }

  /** `history` is what the pawn walked with; `pending` the roll waiting for the move button. */
  show(history: number[], pending: number | null, preview: Combo | null): void {
    const { chip, gap, pendingGap, radius, line, fill, fillAlpha, centerX, chipY } = TUNING.combo.strip;
    this.preview = preview;
    // The pending chip takes one slot, so the oldest die drops off the left.
    const keep = pending === null ? this.chips.length : this.chips.length - 1;
    const old = keep > 0 ? history.slice(-keep) : [];
    const values = pending === null ? old : [...old, pending];
    this.visible = values.length > 0;
    const comboColor = preview ? COMBO_COLOR[preview] : null;
    const extra = pending !== null && old.length > 0 ? pendingGap - gap : 0;
    let x = -(values.length * chip + (values.length - 1) * gap + extra) / 2;
    this.chips.forEach((slot, i) => {
      const value = values[i];
      slot.holder.visible = value !== undefined;
      if (value === undefined) return;
      const isPending = pending !== null && i === values.length - 1;
      if (isPending) x += extra;
      slot.holder.position.set(x, -chip / 2);
      x += chip + gap;
      // A triple lights the whole run; other combos light only the die about to be walked.
      const lit = comboColor !== null && (isPending || preview === 'triple');
      const stroke = lit && comboColor !== null ? comboColor : isPending ? UI_COLOR.text : UI_COLOR.dim;
      slot.box.clear().roundRect(0, 0, chip, chip, radius).fill({ color: fill, alpha: fillAlpha }).stroke({ width: isPending ? line + 1 : line, color: stroke });
      slot.digit.text = String(value);
      slot.digit.style.fill = isPending ? (comboColor ?? UI_COLOR.gold) : UI_COLOR.text;
    });
    this.position.set(centerX, chipY);
    this.caption.visible = preview !== null;
    if (preview) {
      this.caption.text = t(`combo.${preview}`);
      this.caption.style.fill = COMBO_COLOR[preview];
      this.caption.style.fontSize = preview === 'triple' ? TUNING.combo.strip.tripleLabel : TUNING.combo.strip.label;
    }
    this.alpha = 1;
    this.caption.scale.set(1);
  }

  hide(): void {
    this.visible = false;
    this.preview = null;
  }

  update(deltaMs: number): void {
    if (!this.visible || !this.preview) return;
    this.clock += deltaMs;
    const { pulsePeriod, pulseDepth } = TUNING.combo.strip;
    // Reduced motion keeps the colour and the name but holds still.
    const wave = prefersReducedMotion() ? 0 : Math.sin((this.clock / pulsePeriod) * TAU);
    this.caption.scale.set(1 + pulseDepth * 0.5 * (0.5 + 0.5 * wave) * (this.preview === 'triple' ? 1.4 : 1));
    this.alpha = 1 - pulseDepth * 0.25 * (0.5 - 0.5 * wave);
  }
}

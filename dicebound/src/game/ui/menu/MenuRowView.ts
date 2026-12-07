import { Container, Graphics, type Text } from 'pixi.js';
import type { MenuRow } from '../MenuView';
import { UI_COLOR } from '../../theme';
import { label } from '../widgets';
import { MenuButton } from './MenuButton';
import { MENU } from './tuning';

const STEP = { arrowWidth: 96, valueWidth: 230, gap: 6, pad: 24, labelSize: 32, labelMin: 22, valueSize: 34, plateRadius: 18, line: 4 };

/**
 * One row of a list menu. A row that does something is a big button; a row that only steps a value
 * (volume, language, on/off) is a plate with the label, a ‹ and a › button, and the value between them.
 */
export class MenuRowView extends Container {
  private readonly button: MenuButton | null = null;
  private readonly plate = new Graphics();
  private readonly value: Text | null = null;
  private readonly prev: MenuButton | null = null;
  private readonly next: MenuButton | null = null;
  private readonly caption: Text | null = null;
  private focused = false;

  constructor(
    private readonly row: MenuRow,
    private readonly w: number,
    private readonly h: number,
    big: boolean,
    onHover: () => void,
    onConfirm: () => void,
    onAdjust: (direction: -1 | 1) => void,
  ) {
    super();
    const stepper = row.adjust !== undefined && row.activate === undefined;
    if (!stepper) {
      const tone = row.primary ? 'gold' : (row.tone ?? 'purple');
      this.button = new MenuButton(w, h, row.label, onConfirm, tone, big ? MENU.button.textBig : MENU.button.text);
      this.button.on('pointerover', onHover);
      this.addChild(this.button);
    } else {
      this.caption = label(row.label, STEP.labelSize, UI_COLOR.text, true);
      this.caption.anchor.set(0, 0.5);
      this.value = label('', STEP.valueSize, UI_COLOR.gold, true);
      this.value.anchor.set(0.5);
      const cluster = STEP.arrowWidth * 2 + STEP.valueWidth + STEP.gap * 2;
      const x0 = w - STEP.pad - cluster;
      this.prev = new MenuButton(STEP.arrowWidth, h, '‹', () => onAdjust(-1), 'purple', MENU.button.textBig);
      this.next = new MenuButton(STEP.arrowWidth, h, '›', () => onAdjust(1), 'purple', MENU.button.textBig);
      this.prev.position.set(x0, 0);
      this.next.position.set(x0 + STEP.arrowWidth + STEP.valueWidth + STEP.gap * 2, 0);
      this.value.position.set(x0 + STEP.arrowWidth + STEP.gap + STEP.valueWidth / 2, h / 2);
      this.caption.position.set(STEP.pad, h / 2);
      this.caption.style.wordWrap = true;
      this.caption.style.breakWords = true;
      this.caption.style.wordWrapWidth = x0 - STEP.pad * 2;
      for (let size = STEP.labelSize; this.caption.height > h - 16 && size > STEP.labelMin; size--) this.caption.style.fontSize = size;
      // The plate itself is a target too: a click on it steps forward, like a toggle.
      this.plate.eventMode = 'static';
      this.plate.cursor = 'pointer';
      this.plate.on('pointerover', onHover);
      this.plate.on('pointertap', () => onAdjust(1));
      for (const b of [this.prev, this.next]) b.on('pointerover', onHover);
      this.addChild(this.plate, this.caption, this.value, this.prev, this.next);
    }
    this.eventMode = 'passive';
  }

  isEnabled(): boolean {
    return this.row.enabled !== false;
  }

  /** Re-reads the row's value and focus and redraws. */
  sync(focused: boolean): void {
    this.focused = focused;
    const enabled = this.isEnabled();
    if (this.button) {
      const text = this.row.value?.() ?? '';
      this.button.setText(text ? `${this.row.label}  ·  ${text}` : this.row.label);
      this.button.setEnabled(enabled);
      this.button.setFocused(focused && enabled);
      this.button.setIcon(this.row.icon?.() ?? null);
      return;
    }
    if (this.value) this.value.text = this.row.value?.() ?? '';
    this.plate.clear().roundRect(0, 0, this.w, this.h, STEP.plateRadius).fill({ color: UI_COLOR.panel, alpha: this.focused ? 1 : 0.8 }).stroke({ width: this.focused ? STEP.line + 2 : STEP.line, color: this.focused ? MENU.focus.color : UI_COLOR.panelLine });
    this.prev?.setEnabled(enabled);
    this.next?.setEnabled(enabled);
    this.alpha = enabled ? 1 : MENU.disabledAlpha;
  }
}

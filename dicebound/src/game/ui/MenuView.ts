import { Container, Graphics, type Text } from 'pixi.js';
import type { InputAction } from '../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from './widgets';

/** One line of a menu. `adjust` is for sliders and option lists (left/right); `activate` for confirm. */
export interface MenuRow {
  label: string;
  /** Current value shown on the right, re-read after every input. */
  value?: () => string;
  activate?: () => void;
  adjust?: (direction: -1 | 1) => void;
  /** Shown under the list while the row is focused. */
  hint?: () => string;
  enabled?: boolean;
}

const ROW = { width: 760, height: 62, gap: 8, radius: 10 };
const TITLE_Y = 120;
const LIST_Y = 240;
const DIM_ALPHA = 0.86;
const DISABLED_ALPHA = 0.4;
const HINT_GAP = 30;
const BODY_WIDTH = 1100;

/** A vertical list driven by up/down/left/right/confirm/cancel — the same on mouse, keyboard and gamepad. */
export class MenuView extends Container {
  private focus = 0;
  private readonly rowViews: Array<{ back: Graphics; value: Text | null }> = [];
  private readonly hintText: Text;

  constructor(
    title: string,
    private readonly rows: MenuRow[],
    private readonly onBack: (() => void) | null,
    /** Optional block of running text under the title (credits, unlock lists). */
    body = '',
  ) {
    super();
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: DIM_ALPHA });
    dim.eventMode = 'static';
    const heading = label(title, TEXT.big, UI_COLOR.gold, true);
    heading.anchor.set(0.5);
    heading.position.set(DESIGN_WIDTH / 2, TITLE_Y);
    this.addChild(dim, heading);

    let y = LIST_Y;
    if (body) {
      const text = label(body, TEXT.body, UI_COLOR.text);
      text.style.wordWrap = true;
      text.style.wordWrapWidth = BODY_WIDTH;
      text.style.align = 'center';
      text.anchor.set(0.5, 0);
      text.position.set(DESIGN_WIDTH / 2, y - 30);
      this.addChild(text);
      y += text.height + HINT_GAP;
    }
    const left = (DESIGN_WIDTH - ROW.width) / 2;
    rows.forEach((row, index) => {
      const view = new Container();
      view.position.set(left, y + index * (ROW.height + ROW.gap));
      const back = new Graphics();
      const name = label(row.label, TEXT.label, UI_COLOR.text, true);
      name.anchor.set(0, 0.5);
      name.position.set(24, ROW.height / 2);
      view.addChild(back, name);
      let value: Text | null = null;
      if (row.value) {
        value = label('', TEXT.label, UI_COLOR.gold, true);
        value.anchor.set(1, 0.5);
        value.position.set(ROW.width - 24, ROW.height / 2);
        view.addChild(value);
      }
      view.alpha = row.enabled === false ? DISABLED_ALPHA : 1;
      view.eventMode = 'static';
      view.cursor = 'pointer';
      view.on('pointerover', () => this.setFocus(index));
      // A click on the right half of an adjustable row steps forward, the left half back.
      view.on('pointertap', (event) => {
        this.setFocus(index);
        if (row.adjust && !row.activate) row.adjust(event.getLocalPosition(view).x < ROW.width / 2 ? -1 : 1);
        else this.handle('confirm');
        this.refresh();
      });
      this.rowViews.push({ back, value });
      this.addChild(view);
    });
    this.hintText = label('', TEXT.small, UI_COLOR.dim);
    this.hintText.anchor.set(0.5, 0);
    this.hintText.style.wordWrap = true;
    this.hintText.style.wordWrapWidth = BODY_WIDTH;
    this.hintText.style.align = 'center';
    this.hintText.position.set(DESIGN_WIDTH / 2, y + rows.length * (ROW.height + ROW.gap) + HINT_GAP / 2);
    this.addChild(this.hintText);
    this.focus = Math.max(0, rows.findIndex((row) => row.enabled !== false));
    this.refresh();
  }

  private setFocus(index: number): void {
    if (this.rows[index]?.enabled === false) return;
    this.focus = index;
    this.refresh();
  }

  private move(step: -1 | 1): void {
    for (let i = 1; i <= this.rows.length; i++) {
      const index = (this.focus + step * i + this.rows.length) % this.rows.length;
      if (this.rows[index]?.enabled !== false) return this.setFocus(index);
    }
  }

  refresh(): void {
    this.rowViews.forEach((view, index) => {
      const row = this.rows[index];
      const focused = index === this.focus;
      view.back
        .clear()
        .roundRect(0, 0, ROW.width, ROW.height, ROW.radius)
        .fill({ color: UI_COLOR.panel, alpha: focused ? 1 : 0.7 })
        .stroke({ width: focused ? 4 : 2, color: focused ? UI_COLOR.gold : UI_COLOR.panelLine });
      if (view.value && row?.value) view.value.text = row.adjust ? `‹ ${row.value()} ›` : row.value();
    });
    this.hintText.text = this.rows[this.focus]?.hint?.() ?? '';
  }

  handle(action: InputAction): void {
    const row = this.rows[this.focus];
    if (action === 'up') this.move(-1);
    else if (action === 'down') this.move(1);
    else if (action === 'left') row?.adjust?.(-1);
    else if (action === 'right') row?.adjust?.(1);
    else if (action === 'confirm') (row?.activate ?? (() => row?.adjust?.(1)))();
    else if (action === 'cancel' || action === 'pause') this.onBack?.();
    this.refresh();
  }
}

import { Container, Graphics, Sprite } from 'pixi.js';
import type { InputAction } from '../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { artStore } from '../artStore';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import type { MenuTone } from './menu/MenuButton';
import { MenuRowView } from './menu/MenuRowView';
import { TitleColumn, titleRows } from './menu/TitleColumn';
import { MENU } from './menu/tuning';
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
  /** The highlighted main choice: a big gold button on top, focused first. */
  primary?: boolean;
  /** Button colour of an activate row; purple when left out. */
  tone?: MenuTone;
  /** A way out (Back): drawn small and centred under the list. */
  back?: boolean;
  /** Frame id of a small emblem drawn on the row (pack 09 art); nothing when it returns null or the art is missing. */
  icon?: () => string | null;
}

/** A line under the body text with a small picture before it (the Bone Chip count). */
export interface BodyTail {
  text: string;
  frame: string;
}

const TAIL_ICON = 52;
const TAIL_GAP = 12;

/** Every row of a menu as a big button or stepper: list order is focus order (primary, the grid column by column, then Back). */
export class MenuView extends Container {
  private focus = 0;
  private readonly items: MenuRowView[] = [];
  private readonly hintText;
  /** Focus order: primary rows, the grid column by column, then Back. */
  private readonly rows: MenuRow[];

  constructor(
    title: string,
    rowsIn: MenuRow[],
    private readonly onBack: (() => void) | null,
    /** Optional block of running text under the title (credits, unlock lists). */
    body = '',
    tail: BodyTail | null = null,
    /** 'title' is the main menu over the animated title scene: a column on the left, no dimming. */
    mode: 'list' | 'title' = 'list',
  ) {
    super();
    this.rows = [...rowsIn.filter((r) => r.primary), ...rowsIn.filter((r) => !r.primary && !r.back), ...rowsIn.filter((r) => r.back && !r.primary)];
    this.hintText = label('', TEXT.small, UI_COLOR.dim);
    this.hintText.style.wordWrap = true;
    this.hintText.style.breakWords = true;
    if (mode === 'title') {
      this.addChild(new TitleColumn(body, tail, this.hintText));
      this.layoutTitle();
      this.addChild(this.hintText);
    } else {
      this.buildList(title, body, tail);
    }
    this.focus = Math.max(0, this.items.findIndex((item, i) => this.rows[i]?.primary === true && item.isEnabled()), this.items.findIndex((item) => item.isEnabled()));
    this.refresh();
  }

  private buildList(title: string, body: string, tail: BodyTail | null): void {
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: MENU.screen.dim });
    dim.eventMode = 'static';
    const heading = label(title, TEXT.big, UI_COLOR.gold, true);
    heading.anchor.set(0.5);
    heading.position.set(DESIGN_WIDTH / 2, MENU.screen.titleY);
    this.addChild(dim, heading);

    let y = MENU.list.top;
    if (body) {
      const text = label(body, TEXT.body, UI_COLOR.text);
      text.style.wordWrap = true;
      text.style.breakWords = true;
      text.style.wordWrapWidth = MENU.list.bodyWidth;
      text.style.align = 'center';
      text.anchor.set(0.5, 0);
      text.position.set(DESIGN_WIDTH / 2, y - 40);
      this.addChild(text);
      y += text.height + MENU.list.hintGap - 40;
    }
    if (tail) y += this.addTail(tail, y - 16);
    this.hintText.anchor.set(0.5, 0);
    this.hintText.style.wordWrapWidth = MENU.list.hintWidth;
    this.hintText.style.align = 'center';
    this.layout(y);
    this.addChild(this.hintText);
  }

  /** The title menu: every row stacked in one column, the focused row's hint in the corner. */
  private layoutTitle(): void {
    const geo = titleRows(this.rows.length, this.rows.filter((r) => r.primary).length);
    this.rows.forEach((row, i) => this.makeRow(row, i, geo.width, geo.heights[i] ?? MENU.button.height, row.primary === true).position.set(geo.x, geo.ys[i] ?? 0));
  }

  private makeRow(row: MenuRow, index: number, width: number, height: number, big: boolean): MenuRowView {
    const view = new MenuRowView(row, width, height, big, () => this.setFocus(index), () => {
      this.setFocus(index);
      this.handle('confirm');
    }, (direction) => {
      this.setFocus(index);
      row.adjust?.(direction);
      this.refresh();
    });
    this.items[index] = view;
    this.addChild(view);
    return view;
  }

  /** Primary rows span the full width on top, Back sits centred at the bottom, the rest fill one or two columns top-down. */
  private layout(top: number): void {
    const { gap, colGap, widthOne, widthTwo } = MENU.list;
    const primary = this.rows.filter((r) => r.primary);
    const backs = this.rows.filter((r) => r.back && !r.primary);
    const rest = this.rows.filter((r) => !r.primary && !r.back);
    // One column unless the list would run off the screen.
    const oneColumn = top + primary.length * (MENU.button.tall + gap * 1.5) + rest.length * (MENU.button.height + gap) + backs.length * (MENU.button.height + gap);
    const columns = oneColumn > MENU.list.bottomLimit ? 2 : 1;
    const colWidth = columns === 2 ? widthTwo : widthOne;
    const gridWidth = columns * colWidth + (columns - 1) * colGap;
    const left = (DESIGN_WIDTH - gridWidth) / 2;
    const make = (row: MenuRow, index: number, width: number, height: number, big: boolean): MenuRowView => this.makeRow(row, index, width, height, big);
    let y = top;
    const indexOf = (row: MenuRow): number => this.rows.indexOf(row);
    for (const row of primary) {
      make(row, indexOf(row), gridWidth, MENU.button.tall, true).position.set(left, y);
      y += MENU.button.tall + gap * 1.5;
    }
    const perColumn = Math.ceil(rest.length / columns);
    rest.forEach((row, i) => {
      const col = Math.floor(i / perColumn);
      const slot = i % perColumn;
      make(row, indexOf(row), colWidth, MENU.button.height, false).position.set(left + col * (colWidth + colGap), y + slot * (MENU.button.height + gap));
    });
    y += perColumn * (MENU.button.height + gap) + gap;
    for (const row of backs) {
      make(row, indexOf(row), widthOne / 2, MENU.button.height, false).position.set((DESIGN_WIDTH - widthOne / 2) / 2, y);
      y += MENU.button.height + gap;
    }
    this.hintText.position.set(DESIGN_WIDTH / 2, y + gap / 2);
  }

  /** Adds the picture-and-text line under the body; returns the height it used. */
  private addTail(tail: BodyTail, y: number): number {
    const text = label(tail.text, TEXT.body, UI_COLOR.text);
    text.anchor.set(0, 0.5);
    const art = artStore();
    const has = !!art?.has(tail.frame);
    const width = (has ? TAIL_ICON + TAIL_GAP : 0) + text.width;
    const left = (DESIGN_WIDTH - width) / 2;
    if (has && art) {
      const icon = new Sprite(art.frame(tail.frame));
      icon.width = icon.height = TAIL_ICON;
      icon.anchor.set(0, 0.5);
      icon.position.set(left, y + TAIL_ICON / 2);
      this.addChild(icon);
    }
    text.position.set(left + (has ? TAIL_ICON + TAIL_GAP : 0), y + TAIL_ICON / 2);
    this.addChild(text);
    return TAIL_ICON + TAIL_GAP;
  }

  private setFocus(index: number): void {
    if (!this.items[index]?.isEnabled()) return;
    this.focus = index;
    this.refresh();
  }

  private move(step: -1 | 1): void {
    for (let i = 1; i <= this.items.length; i++) {
      const index = (this.focus + step * i + this.items.length) % this.items.length;
      if (this.items[index]?.isEnabled()) return this.setFocus(index);
    }
  }

  refresh(): void {
    this.items.forEach((item, index) => item.sync(index === this.focus));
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

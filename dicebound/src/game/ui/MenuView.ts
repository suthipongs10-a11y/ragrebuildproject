import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import type { InputAction } from '../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { artStore } from '../artStore';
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
  /** The highlighted main choice: drawn in the accent fill and focused first. */
  primary?: boolean;
  /** Frame id of a small emblem drawn left of the value (pack 09 art); nothing when it returns null or the art is missing. */
  icon?: () => string | null;
  /** Standalone image shown beside the list while it returns an id (a map's card); nothing for null or missing art. */
  picture?: () => string | null;
}

/** A line under the body text with a small picture before it (the Bone Chip count). */
export interface BodyTail {
  text: string;
  frame: string;
}

const ROW = { width: 760, height: 62, gap: 8, radius: 10 };
const TITLE_Y = 120;
const LIST_Y = 240;
const DIM_ALPHA = 0.86;
const DISABLED_ALPHA = 0.4;
const HINT_GAP = 30;
const BODY_WIDTH = 1100;
const EMBLEM = 46;
const TAIL_ICON = 52;
const TAIL_GAP = 12;
/** The row picture (a map card): a square left of the list, its top level with the first row. */
const PICTURE = { size: 340, gap: 40, line: 4 };

/** A vertical list driven by up/down/left/right/confirm/cancel — the same on mouse, keyboard and gamepad. */
export class MenuView extends Container {
  private focus = 0;
  private readonly rowViews: Array<{ back: Graphics; value: Text | null; emblem: Sprite | null }> = [];
  private readonly hintText: Text;
  private readonly picture = new Sprite();
  private readonly pictureFrame = new Graphics();

  constructor(
    title: string,
    private readonly rows: MenuRow[],
    private readonly onBack: (() => void) | null,
    /** Optional block of running text under the title (credits, unlock lists). */
    body = '',
    tail: BodyTail | null = null,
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
    if (tail) y += this.addTail(tail, y - HINT_GAP - 20);
    const left = (DESIGN_WIDTH - ROW.width) / 2;
    this.picture.position.set(left - PICTURE.gap - PICTURE.size, y);
    this.pictureFrame.rect(0, 0, PICTURE.size, PICTURE.size).stroke({ width: PICTURE.line, color: UI_COLOR.gold });
    this.pictureFrame.position.copyFrom(this.picture.position);
    this.addChild(this.picture, this.pictureFrame);
    rows.forEach((row, index) => {
      const view = new Container();
      view.position.set(left, y + index * (ROW.height + ROW.gap));
      const back = new Graphics();
      const name = label(row.label, TEXT.label, UI_COLOR.text, true);
      name.anchor.set(0, 0.5);
      name.position.set(24, ROW.height / 2);
      view.addChild(back, name);
      let value: Text | null = null;
      let emblem: Sprite | null = null;
      if (row.icon) {
        emblem = new Sprite();
        emblem.anchor.set(0.5);
        view.addChild(emblem);
      }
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
      // A click right of the value's middle steps forward, anywhere left of it back: the two arrows around the value are the targets.
      view.on('pointertap', (event) => {
        this.setFocus(index);
        if (row.adjust && !row.activate) row.adjust(event.getLocalPosition(view).x < (value ? value.x - value.width / 2 : ROW.width / 2) ? -1 : 1);
        else this.handle('confirm');
        this.refresh();
      });
      this.rowViews.push({ back, value, emblem });
      this.addChild(view);
    });
    this.hintText = label('', TEXT.small, UI_COLOR.dim);
    this.hintText.anchor.set(0.5, 0);
    this.hintText.style.wordWrap = true;
    this.hintText.style.wordWrapWidth = BODY_WIDTH;
    this.hintText.style.align = 'center';
    this.hintText.position.set(DESIGN_WIDTH / 2, y + rows.length * (ROW.height + ROW.gap) + HINT_GAP / 2);
    this.addChild(this.hintText);
    this.focus = Math.max(0, rows.findIndex((row) => row.primary === true && row.enabled !== false), rows.findIndex((row) => row.enabled !== false));
    this.refresh();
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
        .fill({ color: row?.primary ? UI_COLOR.primaryFill : UI_COLOR.panel, alpha: focused || row?.primary ? 1 : 0.7 })
        .stroke({ width: focused || row?.primary ? 4 : 2, color: focused || row?.primary ? UI_COLOR.gold : UI_COLOR.panelLine });
      if (view.value && row?.value) view.value.text = row.adjust ? `‹ ${row.value()} ›` : row.value();
      if (view.emblem) {
        const id = row?.icon?.() ?? null;
        const art = id ? artStore() : null;
        view.emblem.visible = !!id && !!art?.has(id);
        if (id && art?.has(id) && view.value) {
          view.emblem.texture = art.frame(id);
          view.emblem.width = view.emblem.height = EMBLEM;
          view.emblem.position.set(ROW.width - 24 - view.value.width - EMBLEM / 2 - TAIL_GAP, ROW.height / 2);
        }
      }
    });
    this.hintText.text = this.rows[this.focus]?.hint?.() ?? '';
    this.showPicture();
  }

  /** The first row with a picture to show puts it beside the list. */
  private showPicture(): void {
    const art = artStore();
    const id = this.rows.map((row) => row.picture?.() ?? null).find((pick) => pick !== null) ?? null;
    const shown = id !== null && !!art?.hasImage(id);
    this.picture.visible = this.pictureFrame.visible = shown;
    // Beside a picture the hint keeps to the list's column, so it never runs over the card.
    this.hintText.style.wordWrapWidth = shown ? ROW.width : BODY_WIDTH;
    this.hintText.x = shown ? (DESIGN_WIDTH - ROW.width) / 2 + ROW.width / 2 : DESIGN_WIDTH / 2;
    if (!shown || !art) return;
    this.picture.texture = art.image(id);
    this.picture.width = this.picture.height = PICTURE.size;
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

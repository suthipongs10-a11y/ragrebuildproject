import { Container, Graphics } from 'pixi.js';
import { t } from '../../app/i18n';
import type { InputAction } from '../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { PathCard } from '../../sim/pathTypes';
import { hexColor } from '../anim/pathArt';
import { PATH_TUNING } from '../anim/pathTuning';
import { buildPathCard } from '../pathCard';
import { UI_COLOR } from '../theme';
import { txt } from '../ui/inventory/kit';

const C = PATH_TUNING.choice;

/** What the screen needs: the class on offer, the cards and who comes after. */
export interface PathChoiceModel {
  className: string;
  cards: PathCard[];
  /** Names of the classes still waiting for their own choice. */
  next: string[];
  /** The class already walks a path: this is its second ("Second Path"). */
  second: boolean;
  onPick: (pathId: string) => void;
}

/**
 * The path choice (phase 'path'): one card per path side by side. Arrow keys / d-pad move the ring, confirm or a digit
 * picks, a tap picks; there is no cancel, the choice is forced.
 */
export class PathChoiceView extends Container {
  private picks: Array<() => void> = [];
  private bounds: Array<{ x: number; y: number; w: number; h: number }> = [];
  private focus = 0;
  private colors: number[] = [];
  private ring = new Graphics();

  constructor() {
    super();
    this.visible = false;
  }

  hide(): void {
    this.visible = false;
    for (const child of this.removeChildren()) child.destroy({ children: true });
    this.picks = [];
    this.bounds = [];
  }

  show(model: PathChoiceModel): void {
    this.hide();
    this.visible = true;
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: C.dim });
    // Swallow clicks so the board underneath cannot be used while the choice is open.
    dim.eventMode = 'static';
    const keys = model.second ? 'path.choose.second' : 'path.choose';
    const title = txt(t(`${keys}.title`, { class: model.className }), C.titleSize, UI_COLOR.gold, { bold: true });
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, C.titleY);
    const sub = txt(t(`${keys}.subtitle`, { class: model.className }), C.subSize, UI_COLOR.text, { wrap: DESIGN_WIDTH - 200, align: 'center' });
    sub.anchor.set(0.5);
    sub.position.set(DESIGN_WIDTH / 2, C.subY);
    this.addChild(dim, title, sub);
    if (model.next.length > 0) {
      const next = txt(t('path.choose.next', { class: model.next.join(', ') }), C.nextSize, UI_COLOR.dim, { bold: true });
      next.anchor.set(1, 0.5);
      next.position.set(DESIGN_WIDTH - 48, C.titleY);
      this.addChild(next);
    }
    const count = model.cards.length;
    const total = count * C.cardW + (count - 1) * C.gap;
    model.cards.forEach((card, i) => {
      const view = buildPathCard(card);
      const x = (DESIGN_WIDTH - total) / 2 + i * (C.cardW + C.gap);
      view.position.set(x, C.cardsY);
      view.eventMode = 'static';
      view.cursor = 'pointer';
      const pick = (): void => model.onPick(card.pathId);
      view.on('pointertap', pick);
      view.on('pointerover', () => this.moveTo(i));
      this.picks.push(pick);
      this.bounds.push({ x, y: C.cardsY, w: C.cardW, h: C.cardH });
      this.addChild(view);
    });
    this.ring = new Graphics();
    this.addChild(this.ring);
    this.focus = 0;
    this.colors = model.cards.map((card) => hexColor(card.color));
    this.drawFocus();
  }

  private moveTo(index: number): void {
    this.focus = index;
    this.drawFocus();
  }

  private drawFocus(): void {
    const b = this.bounds[this.focus];
    this.ring.clear();
    if (!b) return;
    const color = this.colors[this.focus] ?? UI_COLOR.text;
    const pad = C.focusPad;
    this.ring.roundRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, C.radius + pad).stroke({ width: C.focusLine, color: UI_COLOR.text });
    this.ring.roundRect(b.x - pad - C.focusLine, b.y - pad - C.focusLine, b.w + pad * 2 + C.focusLine * 2, b.h + pad * 2 + C.focusLine * 2, C.radius + pad + C.focusLine).stroke({ width: 3, color, alpha: 0.9 });
  }

  handle(action: InputAction): void {
    const digit = /^digit(\d)$/.exec(action);
    if (digit) return this.picks[Number(digit[1]) - 1]?.();
    if (action === 'confirm') return this.picks[this.focus]?.();
    const step = action === 'left' || action === 'up' ? -1 : action === 'right' || action === 'down' ? 1 : 0;
    if (step === 0 || this.picks.length === 0) return;
    this.moveTo((this.focus + step + this.picks.length) % this.picks.length);
  }
}

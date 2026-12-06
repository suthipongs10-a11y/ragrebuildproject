import { Container, Graphics, Sprite } from 'pixi.js';
import { artStore } from '../artStore';
import { t } from '../../app/i18n';
import type { Wind } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

const HALF = 0.5;
/** Arrow shape as fractions of its size: a shaft and a head, pointing right. */
const SHAFT = { from: -0.5, to: 0.1, half: 0.16 };
const HEAD = { back: 0.05, tip: 0.5, half: 0.42 };

/** A small plate beside the board: this lap's wind (arrow + name + steps) over the next lap's forecast. */
export class WindIndicator extends Container {
  private readonly plate = new Graphics();
  private readonly arrow = new Graphics();
  private readonly nextArrow = new Graphics();
  /** Pack 09 vane badges (pointing the way the wind pushes); the drawn arrows above are the fallback. */
  private readonly badge = new Sprite();
  private readonly nextBadge = new Sprite();
  private readonly now = label('', TUNING.wind.indicator.font, UI_COLOR.text, true);
  private readonly next = label('', TUNING.wind.indicator.small, UI_COLOR.dim, true);
  private shown: string | null = null;

  constructor(private readonly tweener: Tweener) {
    super();
    this.now.anchor.set(0, HALF);
    this.next.anchor.set(0, HALF);
    for (const s of [this.badge, this.nextBadge]) s.anchor.set(HALF);
    this.addChild(this.plate, this.arrow, this.nextArrow, this.badge, this.nextBadge, this.now, this.next);
    this.position.set(TUNING.wind.indicator.x, TUNING.wind.indicator.y);
    this.eventMode = 'none';
    this.visible = false;
  }

  hide(): void {
    this.visible = false;
    this.shown = null;
  }

  /** Redraws for this wind; `steps` is the signed step change it gives. Pops when it differs from what was on show. */
  show(current: Wind, forecast: Wind, steps: number): void {
    const key = `${current}:${forecast}:${steps}`;
    if (key === this.shown) return;
    const changed = this.shown !== null;
    this.shown = key;
    const w = TUNING.wind.indicator;
    const sign = steps > 0 ? '+' : '';
    this.now.text = t('wind.now', { name: t(`wind.${current}`), steps: `${sign}${steps}` });
    this.now.style.fill = TUNING.wind.color[current];
    this.next.text = t('wind.next', { name: t(`wind.${forecast}`) });
    const rowOne = Math.max(w.arrow, this.now.height);
    const rowTwo = Math.max(w.arrow, this.next.height);
    const width = w.arrow + w.arrowGap + Math.max(this.now.width, this.next.width);
    const left = 0;
    const top = 0;
    this.drawArrow(this.arrow, current, w.arrow, left + w.arrow / 2, top + rowOne / 2, this.badge);
    this.drawArrow(this.nextArrow, forecast, w.arrow * w.small / w.font, left + w.arrow / 2, top + rowOne + w.gap + rowTwo / 2, this.nextBadge);
    this.now.position.set(left + w.arrow + w.arrowGap, top + rowOne / 2);
    this.next.position.set(left + w.arrow + w.arrowGap, top + rowOne + w.gap + rowTwo / 2);
    const height = rowOne + w.gap + rowTwo;
    this.plate
      .clear()
      .roundRect(left - w.padX, top - w.padY, width + w.padX * 2, height + w.padY * 2, w.radius)
      .fill({ color: w.plate, alpha: w.plateAlpha })
      .stroke({ color: TUNING.wind.color[current], width: w.line });
    this.visible = true;
    if (changed) void this.pop();
  }

  private drawArrow(g: Graphics, wind: Wind, size: number, x: number, y: number, badge: Sprite): void {
    const art = artStore();
    const id = wind === 'tailwind' ? 'ui_wind_indicator_right' : 'ui_wind_indicator_left';
    badge.visible = !!art?.has(id);
    if (art && badge.visible) {
      badge.texture = art.frame(id);
      badge.width = badge.height = size * TUNING.wind.indicator.badgeScale;
      badge.position.set(x, y);
      g.clear();
      return;
    }
    // A tailwind points the way the pawn walks (right), a headwind against it.
    const dir = wind === 'tailwind' ? 1 : -1;
    const p = (fx: number, fy: number): number[] => [x + dir * fx * size, y + fy * size];
    g.clear()
      .poly([...p(SHAFT.from, -SHAFT.half), ...p(SHAFT.to, -SHAFT.half), ...p(HEAD.back, -HEAD.half), ...p(HEAD.tip, 0), ...p(HEAD.back, HEAD.half), ...p(SHAFT.to, SHAFT.half), ...p(SHAFT.from, SHAFT.half)])
      .fill(TUNING.wind.color[wind])
      .stroke({ color: UI_COLOR.black, width: 2 });
  }

  private async pop(): Promise<void> {
    const { time, scale } = TUNING.wind.pop;
    await this.tweener.run(time, (v) => this.scale.set(scale - (scale - 1) * v), easeOut);
  }
}

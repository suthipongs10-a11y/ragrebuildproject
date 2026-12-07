import { Container, Sprite, type Text, type Texture } from 'pixi.js';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT } from '../../../app/viewport';
import { TITLE_ART } from '../../anim/titleArt';
import { TITLE } from '../../anim/titleTuning';
import { prefersReducedMotion } from '../../anim/tuning';
import { TEXT } from '../../layout';
import { UI_COLOR } from '../../theme';
import { gradientTexture, titleTexture } from '../../title/draw';
import { label } from '../widgets';
import { MENU } from './tuning';

const SHADE = [[0, 'rgba(10,4,16,0.92)'], [0.5, 'rgba(10,4,16,0.74)'], [0.8, 'rgba(10,4,16,0.3)'], [1, 'rgba(10,4,16,0)']] as const;
/** Text stand-in for the logo is a little bigger than a menu title. */
const TEXT_LOGO = 80;
const TAIL = { icon: 52, gap: 12, rowGap: 8 };
const HINT_WIDTH = 1100;

/** Where the rows of the title menu go: one column, tall enough to tap, shrinking a little when there are many. */
export interface RowGeometry {
  x: number;
  width: number;
  ys: number[];
  heights: number[];
}

export function titleRows(count: number, primaryCount: number): RowGeometry {
  const c = TITLE.column;
  const avail = c.bottom - c.top;
  const sum = (primary: number, rest: number): number => primaryCount * primary + (count - primaryCount) * rest;
  let primary: number = c.primaryH;
  let rest: number = MENU.button.height;
  if (sum(primary, rest) + (count - 1) * c.gap > avail) {
    primary = rest = MENU.minHit;
  }
  const gap = Math.max(c.gapMin, Math.min(c.gap, count > 1 ? (avail - sum(primary, rest)) / (count - 1) : 0));
  const heights = Array.from({ length: count }, (_, i) => (i < primaryCount ? primary : rest));
  let y: number = c.top;
  const ys = heights.map((h) => {
    const at = y;
    y += h + gap;
    return at;
  });
  return { x: c.x, width: c.width, ys, heights };
}

/**
 * The dressing of the title menu: a dark gradient for the buttons to sit on, the logo with a gentle bob and shine,
 * and the profile line and bone chips in the bottom-right corner.
 */
export class TitleColumn extends Container {
  private readonly logo: Container;
  private readonly glint: Sprite | null;
  private readonly shade: Texture;
  private readonly baseY = TITLE.column.logoY;
  /** Top edge of the corner info, for the focused row's hint to sit above. */
  readonly infoTop: number;

  constructor(body: string, tail: { text: string; frame: string } | null, hint: Text) {
    super();
    const c = TITLE.column;
    this.shade = gradientTexture(c.gradientW, 2, SHADE);
    const shade = new Sprite(this.shade);
    shade.width = c.gradientW;
    shade.height = DESIGN_HEIGHT;
    this.addChild(shade);

    const art = titleTexture(TITLE_ART.logo);
    this.logo = new Container();
    if (art) {
      const scale = c.logoWidth / art.width;
      const main = new Sprite(art);
      main.scale.set(scale);
      // A second copy added on top breathes brighter: the shine.
      this.glint = new Sprite(art);
      this.glint.scale.set(scale);
      this.glint.blendMode = 'add';
      this.glint.alpha = 0;
      this.logo.addChild(main, this.glint);
    } else {
      this.glint = null;
      const text = label(t('menu.title'), TEXT_LOGO, TITLE.colors.gold, true);
      text.position.set(c.width / 2, 0);
      text.anchor.set(0.5, 0);
      this.logo.addChild(text);
    }
    this.logo.position.set(c.x, this.baseY);
    this.addChild(this.logo);

    // Corner info, stacked from the bottom: profile line, bone chips, then the hint of the focused row.
    let y: number = c.infoY;
    if (body) {
      const text = label(body, c.infoSize, UI_COLOR.dim);
      text.style.align = 'right';
      text.anchor.set(1, 1);
      text.position.set(c.infoRight, y);
      this.addChild(text);
      y -= text.height + TAIL.rowGap;
    }
    if (tail) y -= this.addTail(tail, y);
    hint.anchor.set(1, 1);
    hint.style.wordWrapWidth = HINT_WIDTH;
    hint.style.align = 'right';
    hint.position.set(c.infoRight, y);
    this.infoTop = y;
    this.onRender = () => this.tick();
  }

  private addTail(tail: { text: string; frame: string }, bottom: number): number {
    const c = TITLE.column;
    const text = label(tail.text, TEXT.body, UI_COLOR.text);
    text.anchor.set(1, 0.5);
    text.position.set(c.infoRight, bottom - TAIL.icon / 2);
    const icon = titleTexture(tail.frame);
    if (icon) {
      const sprite = new Sprite(icon);
      sprite.anchor.set(1, 0.5);
      sprite.scale.set(TAIL.icon / Math.max(icon.width, icon.height));
      sprite.position.set(c.infoRight - text.width - TAIL.gap, bottom - TAIL.icon / 2);
      this.addChild(sprite);
    }
    this.addChild(text);
    return TAIL.icon + TAIL.rowGap;
  }

  /** Idle bob and shine of the logo (still with reduced motion). */
  private tick(): void {
    const c = TITLE.column;
    const now = performance.now();
    const still = prefersReducedMotion();
    this.logo.y = this.baseY + (still ? 0 : Math.sin((now / c.logoBobMs) * Math.PI * 2) * c.logoBobPx);
    if (this.glint) {
      const phase = (now % c.shineMs) / c.shineMs;
      this.glint.alpha = still ? 0 : c.shineAlpha * Math.max(0, Math.sin(phase * Math.PI * 2)) ** 3;
    }
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    super.destroy(options);
    this.shade.destroy(true);
  }
}

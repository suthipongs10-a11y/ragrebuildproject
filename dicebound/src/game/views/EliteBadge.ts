import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { backOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import type { EliteLook } from '../eliteLook';
import { LAYOUT } from '../layout';
import { FONT_FAMILY, UI_COLOR } from '../theme';

/** A plate over an elite monster's HP bar: its affix icons and names, edged in the affix colour. */
export class EliteBadge extends Container {
  private readonly plate = new Graphics();
  private half = 0;
  private baseY = 0;
  /** The monster it names; when the plate sits on a layer of its own it follows the monster there. */
  owner: Container | null = null;
  private readonly icons = new Container();
  private readonly text = new Text({
    text: '',
    style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: TUNING.difficulty.badge.font, fill: UI_COLOR.text, stroke: { color: UI_COLOR.black, width: TUNING.difficulty.badge.line } },
  });

  constructor(private readonly tweener: Tweener, private readonly assets: GameAssets) {
    super();
    this.text.anchor.set(0, 0.5);
    this.addChild(this.plate, this.icons, this.text);
    this.eventMode = 'none';
    this.onRender = () => this.keepInside();
  }

  /** Follows its monster, slid back inside the battle field when the monster stands near an edge (or walks in from one). */
  private keepInside(): void {
    const owner = this.owner ?? this.parent;
    if (!owner) return;
    const edge = TUNING.difficulty.badge.edge;
    const homeX = owner.x;
    const right = LAYOUT.battle.width - edge;
    const shift = homeX + this.half > right ? right - this.half - homeX : homeX - this.half < edge ? edge + this.half - homeX : 0;
    const apart = owner !== this.parent;
    this.x = (apart ? homeX : 0) + shift;
    this.y = (apart ? owner.y : 0) + this.baseY;
    if (apart) this.alpha = owner.alpha;
  }

  /** `bottom` is the y the plate sits on (the top of the HP bar). */
  show(look: EliteLook, bottom: number): void {
    const b = TUNING.difficulty.badge;
    this.text.text = look.label;
    this.text.style.fill = look.color;
    this.icons.removeChildren();
    look.icons.forEach((frame, i) => {
      const icon = new Sprite(this.assets.frame(frame));
      icon.anchor.set(0, 0.5);
      icon.width = icon.height = b.icon;
      icon.x = i * (b.icon + b.iconGap);
      this.icons.addChild(icon);
    });
    const iconsWidth = look.icons.length * (b.icon + b.iconGap);
    const width = iconsWidth + this.text.width + b.padX * 2;
    const height = Math.max(b.icon, this.text.height) + b.padY * 2;
    this.icons.x = -width / 2 + b.padX;
    this.text.x = this.icons.x + iconsWidth;
    this.plate.clear().roundRect(-width / 2, -height / 2, width, height, b.radius).fill({ color: b.plate, alpha: b.plateAlpha }).stroke({ width: b.line, color: look.color });
    this.half = width / 2;
    this.baseY = bottom - b.gap - height / 2;
    this.keepInside();
    this.visible = true;
    if (prefersReducedMotion()) return;
    void this.tweener.run(b.pop, (v) => this.scale.set(b.startScale - (b.startScale - 1) * backOut(v)));
  }
}

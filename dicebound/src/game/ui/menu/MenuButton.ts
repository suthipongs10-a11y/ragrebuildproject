import { Container, Graphics, NineSliceSprite, Rectangle, Sprite, type Text } from 'pixi.js';
import { prefersReducedMotion } from '../../anim/tuning';
import { artStore } from '../../artStore';
import { UI_COLOR } from '../../theme';
import { label } from '../widgets';
import { MENU } from './tuning';

export type MenuTone = 'gold' | 'purple' | 'green' | 'red';

const ART: Record<MenuTone, string> = { gold: 'btn_gold', purple: 'btn_purple', green: 'btn_green', red: 'btn_red' };
const FALLBACK_FILL: Record<MenuTone, number> = { gold: 0x8a5a1c, purple: 0x4a2f63, green: 0x2f8f4f, red: 0xa8322c };
const FALLBACK_EDGE: Record<MenuTone, number> = { gold: 0xffd36a, purple: 0x9a78bb, green: 0x8cf0a0, red: 0xff9a90 };

/** Anything on a pre-run screen that keyboard and gamepad focus can land on. */
export interface Focusable {
  readonly view: Container;
  /** Hit box in the parent's coordinates, for focus rings and nearest-neighbour moves. */
  box(): Rectangle;
  press(): void;
  isEnabled(): boolean;
  setFocused(on: boolean): void;
}

/**
 * A chunky pixel-art button: pressed, hover, focus and disabled looks, a small press squash, and a hit
 * area never shorter than `MENU.minHit`. Falls back to a drawn plate while the art is missing.
 */
export class MenuButton extends Container implements Focusable {
  readonly view = this;
  private readonly face = new Graphics();
  private art: NineSliceSprite | null = null;
  private readonly body = new Container();
  private readonly ring = new Graphics();
  private caption: Text;
  private icon: Sprite | null = null;
  private enabled = true;
  private down = false;
  private hover = false;
  private focused = false;
  private scaleNow = 1;
  private lastTick = performance.now();
  private readonly w: number;
  private readonly h: number;

  constructor(
    width: number,
    height: number,
    text: string,
    private readonly onPress: () => void,
    private tone: MenuTone = 'purple',
    private readonly textSize: number = MENU.button.text,
  ) {
    super();
    this.w = width;
    this.h = Math.max(height, MENU.minHit);
    this.caption = label(text, textSize, UI_COLOR.text, true);
    this.caption.anchor.set(0.5);
    this.body.addChild(this.face, this.caption);
    // Pivot at the centre so the press squash and hover lift grow from the middle.
    this.body.pivot.set(this.w / 2, this.h / 2);
    this.body.position.set(this.w / 2, this.h / 2);
    this.addChild(this.ring, this.body);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new Rectangle(0, 0, this.w, this.h);
    this.on('pointerdown', () => this.set({ down: true }));
    for (const name of ['pointerup', 'pointerupoutside'] as const) this.on(name, () => this.set({ down: false }));
    this.on('pointerover', () => this.set({ hover: true }));
    this.on('pointerout', () => this.set({ hover: false, down: false }));
    this.on('pointertap', () => {
      if (this.enabled) this.onPress();
    });
    this.onRender = () => this.tick();
    this.redraw();
  }

  box(): Rectangle {
    return new Rectangle(this.x, this.y, this.w, this.h);
  }

  press(): void {
    if (this.enabled) this.onPress();
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private set(state: { down?: boolean; hover?: boolean }): void {
    if (state.down !== undefined) this.down = state.down;
    if (state.hover !== undefined) this.hover = state.hover;
    this.redraw();
  }

  setFocused(on: boolean): void {
    this.focused = on;
    this.redraw();
  }

  setText(text: string): void {
    this.caption.text = text;
    this.redraw();
  }

  setTone(tone: MenuTone): void {
    this.tone = tone;
    this.redraw();
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.cursor = enabled ? 'pointer' : 'default';
    this.redraw();
  }

  /** A small emblem left of the caption (a difficulty badge, a map crest). */
  setIcon(frame: string | null): void {
    const store = artStore();
    if (!frame || !store?.has(frame)) {
      if (this.icon) this.icon.visible = false;
      return this.redraw();
    }
    if (!this.icon) {
      this.icon = new Sprite();
      this.icon.anchor.set(0.5);
      this.body.addChild(this.icon);
    }
    this.icon.texture = store.frame(frame);
    this.icon.scale.set(MENU.button.icon / Math.max(this.icon.texture.width, this.icon.texture.height));
    this.icon.visible = true;
    this.redraw();
  }

  /** Eases the squash and lift toward their target; instant when motion is reduced. */
  private tick(): void {
    const now = performance.now();
    const deltaMs = now - this.lastTick;
    this.lastTick = now;
    const target = this.targetScale();
    if (prefersReducedMotion()) this.scaleNow = target;
    else this.scaleNow += (target - this.scaleNow) * Math.min(1, deltaMs / MENU.feel.easeMs);
    this.body.scale.set(this.scaleNow);
  }

  private targetScale(): number {
    if (!this.enabled) return 1;
    if (this.down) return MENU.feel.pressScale;
    return this.focused ? MENU.feel.focusScale : this.hover ? MENU.feel.hoverScale : 1;
  }

  private frameId(): string {
    const base = ART[this.tone];
    if (!this.enabled) return base === 'btn_red' ? 'btn_purple_disabled' : `${base}_disabled`;
    return this.down && base !== 'btn_round' ? `${base}_pressed` : base;
  }

  private redraw(): void {
    const store = artStore();
    const id = this.frameId();
    const { slice } = MENU.button;
    if (store?.has(id)) {
      if (!this.art) {
        this.art = new NineSliceSprite({ texture: store.frame(id), leftWidth: slice, rightWidth: slice, topHeight: slice, bottomHeight: slice });
        this.art.width = this.w;
        this.art.height = this.h;
        this.body.addChildAt(this.art, 0);
      }
      this.art.texture = store.frame(id);
      this.art.visible = true;
      this.face.visible = false;
      // Red has no pressed-disabled art and the pressed frames are close to the normal: the tint carries the feedback.
      this.art.tint = this.down && this.enabled ? MENU.feel.pressTint : (this.hover || this.focused) && this.enabled ? MENU.feel.hoverTint : 0xffffff;
    } else {
      this.face.clear().roundRect(0, 0, this.w, this.h, MENU.button.padX / 2).fill(FALLBACK_FILL[this.tone]).stroke({ width: 4, color: FALLBACK_EDGE[this.tone] });
      this.face.visible = true;
      this.face.tint = this.down ? MENU.feel.pressTint : 0xffffff;
    }
    this.body.alpha = this.enabled ? 1 : MENU.disabledAlpha + 0.2;
    this.layoutCaption();
    this.ring.clear();
    if (this.focused && this.enabled) {
      const { pad, line, color, glowAlpha } = MENU.focus;
      this.ring.roundRect(-pad, -pad, this.w + pad * 2, this.h + pad * 2, MENU.button.padX / 2 + pad).fill({ color, alpha: glowAlpha }).stroke({ width: line, color });
    }
  }

  /** One line, shrunk to fit beside the icon; at the smallest size it wraps instead (long Thai captions). */
  private layoutCaption(): void {
    const iconRoom = this.icon?.visible ? MENU.button.icon + MENU.button.iconGap : 0;
    const room = this.w - MENU.button.padX * 2 - iconRoom;
    const style = this.caption.style;
    style.wordWrap = false;
    let size = this.textSize;
    style.fontSize = size;
    style.stroke = { color: UI_COLOR.black, width: Math.ceil(size / 8) };
    while (this.caption.width > room && size > MENU.button.textMin) {
      size -= 1;
      style.fontSize = size;
      style.stroke = { color: UI_COLOR.black, width: Math.ceil(size / 8) };
    }
    if (this.caption.width > room) {
      style.wordWrap = true;
      style.wordWrapWidth = room;
      style.align = 'center';
    }
    const lift = this.down ? 0 : MENU.button.textLift;
    const start = (this.w - iconRoom - this.caption.width) / 2 + iconRoom;
    this.caption.position.set(start + this.caption.width / 2, this.h / 2 - lift);
    if (this.icon?.visible) this.icon.position.set(start - MENU.button.iconGap - MENU.button.icon / 2, this.h / 2 - lift);
  }
}

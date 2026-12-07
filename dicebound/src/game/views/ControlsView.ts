import { Container, Graphics, Sprite, Text } from 'pixi.js';
import type { InputAction } from '../../app/input';
import { t } from '../../app/i18n';
import type { Action } from '../../sim/types';
import type { GameAssets } from '../assets';
import { LAYOUT, TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { NUDGE } from '../ui/charms/tuning';
import { TUNING } from '../anim/tuning';
import { Button, label } from '../ui/widgets';

export interface ControlsModel {
  actions: Action[];
  rerollsLeft: number;
  /** Price of the next reroll once the free ones are gone. */
  rerollCost: number;
  forceDice: number;
  upgradeCost: number | null;
  busy: boolean;
  /** Button names for the device in use, shown after the captions. */
  glyphs: { confirm: string; alt: string };
  /** Draw the focus outline (gamepad, or keyboard arrows in use). */
  showFocus: boolean;
}

const FACE_GAP = 10;
const WRAP_MARGIN = 8;
const INFO_LINE = 29;
const FOCUS_LINE = 4;
const FOCUS_PAD = 5;
const FACE_COUNT = 6;

/** Bottom-left: what the roll means, and the buttons for what you can do about it. */
export class ControlsView extends Container {
  private readonly info: Text;
  private readonly primary: Button;
  private readonly secondary: Button;
  private readonly faces = new Container();
  private readonly faceLabel: Text;
  private readonly faceSprites: Sprite[] = [];
  private readonly focusRing = new Graphics();
  /** Light round the ROLL button while the die begs to be rolled. */
  private readonly begGlow = new Graphics();
  /** 0 = gold button, 1 = purple button, 2.. = die faces. */
  private focus = 0;
  private showFocus = false;
  private docked = false;
  private primaryAction: Action | null = null;
  private secondaryAction: Action | null = null;

  constructor(assets: GameAssets, private readonly send: (action: Action) => void) {
    super();
    const { width, buttonY, buttonHeight, buttonGap, faceSize, faceY } = LAYOUT.controls;
    // Four lines must fit above the row of die faces.
    this.info = label('', TEXT.small);
    this.info.style.lineHeight = INFO_LINE;
    this.info.style.wordWrap = true;
    this.info.style.wordWrapWidth = width - WRAP_MARGIN;
    const half = (width - buttonGap) / 2;
    this.primary = new Button(assets.frame('btn_gold'), assets.frame('btn_gold_pressed'), half, buttonHeight, '', () => this.fire(this.primaryAction));
    this.secondary = new Button(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'), half, buttonHeight, '', () => this.fire(this.secondaryAction));
    // The gold button scales about its middle when it pulses.
    this.primary.pivot.set(half / 2, buttonHeight / 2);
    this.primary.position.set(half / 2, buttonY + buttonHeight / 2);
    this.secondary.position.set(half + buttonGap, buttonY);
    const glow = TUNING.living.button;
    this.begGlow.roundRect(-glow.glowPad, buttonY - glow.glowPad, half + glow.glowPad * 2, buttonHeight + glow.glowPad * 2, glow.radius).stroke({ width: glow.glowLine, color: glow.glow });
    this.begGlow.blendMode = 'add';
    this.begGlow.alpha = 0;

    this.faceLabel = label('', TEXT.small, UI_COLOR.dim);
    this.faceLabel.position.set(0, faceY + faceSize / 2);
    this.faceLabel.anchor.set(0, 0.5);
    this.faces.addChild(this.faceLabel);
    for (let face = 1; face <= 6; face++) {
      const sprite = new Sprite(assets.frame(`die_${face}`));
      sprite.width = faceSize;
      sprite.height = faceSize;
      sprite.position.set(width - (7 - face) * (faceSize + FACE_GAP) + FACE_GAP, faceY);
      sprite.eventMode = 'static';
      sprite.cursor = 'pointer';
      sprite.on('pointertap', () => this.fire(this.faceAction(face)));
      this.faces.addChild(sprite);
      this.faceSprites.push(sprite);
    }
    this.addChild(this.info, this.faces, this.begGlow, this.primary, this.secondary, this.focusRing);
  }

  private faceMode: 'forceDie' | 'warp' | 'placeFace' = 'forceDie';

  /** What clicking (or pressing the number of) a die face does right now, if anything. */
  faceAction(face: number): Action | null {
    return this.faces.visible ? { type: this.faceMode, face } : null;
  }

  private fire(action: Action | null): void {
    if (action) this.send(action);
  }

  setInfo(text: string): void {
    this.info.text = text;
    this.fitInfo();
  }

  /** The nudge row takes the space under the info text: the text moves up and squeezes into three lines. */
  setDock(on: boolean): void {
    this.docked = on;
    this.fitInfo();
  }

  private fitInfo(): void {
    const { dock } = NUDGE;
    this.info.scale.set(1);
    this.info.y = this.docked ? -dock.infoLift : 0;
    if (this.docked && this.info.height > dock.infoMaxHeight) this.info.scale.set(Math.max(dock.infoMinScale, dock.infoMaxHeight / this.info.height));
  }

  /** The ROLL button swells and glows with the die's beg (0 = at rest). */
  pulsePrimary(pulse: number): void {
    const on = pulse > 0 && this.primaryAction?.type === 'roll';
    const { scale, glowAlpha } = TUNING.living.button;
    this.primary.scale.set(on ? 1 + scale * pulse : 1);
    this.begGlow.alpha = on ? glowAlpha * pulse : 0;
  }

  /** The action bound to the big gold button (also the Space/Enter key). */
  get primaryChoice(): Action | null {
    return this.primaryAction;
  }

  get secondaryChoice(): Action | null {
    return this.secondaryAction;
  }

  sync(model: ControlsModel): void {
    const can = (type: Action['type']): boolean => !model.busy && model.actions.some((a) => a.type === type);
    this.primaryAction = null;
    this.secondaryAction = null;
    if (model.actions.some((a) => a.type === 'roll')) {
      this.primaryAction = { type: 'roll' };
      this.primary.setText(this.caption(t('ui.roll'), model.glyphs.confirm));
    } else if (model.actions.some((a) => a.type === 'move')) {
      this.primaryAction = { type: 'move' };
      this.primary.setText(this.caption(t('ui.move'), model.glyphs.confirm));
      this.secondaryAction = { type: 'reroll' };
      this.secondary.setText(this.caption(model.rerollsLeft > 0 ? t('ui.reroll', { n: model.rerollsLeft }) : t('ui.reroll_paid', { cost: model.rerollCost }), model.glyphs.alt));
    } else if (model.actions.some((a) => a.type === 'upgrade')) {
      this.primaryAction = { type: 'upgrade' };
      this.primary.setText(this.caption(t('ui.upgrade', { cost: model.upgradeCost ?? 0 }), model.glyphs.confirm));
      this.secondaryAction = { type: 'skipUpgrade' };
      this.secondary.setText(this.caption(t('ui.skip'), model.glyphs.alt));
    }
    this.primary.visible = this.primaryAction !== null;
    this.primary.setEnabled(this.primaryAction !== null && can(this.primaryAction.type));
    this.secondary.visible = this.secondaryAction !== null;
    this.secondary.setEnabled(this.secondaryAction !== null && can(this.secondaryAction.type));
    this.faceMode = can('placeFace') ? 'placeFace' : can('warp') ? 'warp' : 'forceDie';
    this.faces.visible = can(this.faceMode);
    this.faceLabel.text = this.faceMode === 'forceDie' ? t('ui.force_die', { n: model.forceDice }) : t(this.faceMode === 'warp' ? 'ui.warp' : 'ui.place_face');
    this.showFocus = model.showFocus && !model.busy;
    if (!this.targetAvailable(this.focus)) this.focus = this.firstTarget();
    this.drawFocus();
  }

  private caption(text: string, glyph: string): string {
    return `${text}  [${glyph}]`;
  }

  private targetAvailable(index: number): boolean {
    if (index === 0) return this.primary.visible;
    if (index === 1) return this.secondary.visible;
    return this.faces.visible;
  }

  private firstTarget(): number {
    return this.primary.visible ? 0 : this.faces.visible ? 2 : 0;
  }

  private drawFocus(): void {
    this.focusRing.clear();
    if (!this.showFocus || !this.targetAvailable(this.focus)) return;
    const { buttonY, buttonHeight, buttonGap, width, faceSize } = LAYOUT.controls;
    const half = (width - buttonGap) / 2;
    const face = this.faceSprites[this.focus - 2];
    const box = this.focus < 2 ? { x: this.focus * (half + buttonGap), y: buttonY, w: half, h: buttonHeight } : { x: face?.x ?? 0, y: face?.y ?? 0, w: faceSize, h: faceSize };
    this.focusRing.roundRect(box.x - FOCUS_PAD, box.y - FOCUS_PAD, box.w + FOCUS_PAD * 2, box.h + FOCUS_PAD * 2, 10).stroke({ width: FOCUS_LINE, color: UI_COLOR.text });
  }

  /** Arrow keys / d-pad move the focus; confirm presses whatever is focused. Returns the action to send, if any. */
  handle(action: InputAction): Action | null {
    if (action === 'alt') return this.secondaryAction;
    if (action === 'confirm') {
      if (this.focus === 1) return this.secondaryAction;
      if (this.focus >= 2) return this.faceAction(this.focus - 1);
      return this.primaryAction;
    }
    const onFaces = this.focus >= 2;
    let next: number;
    if (action === 'left') next = onFaces ? Math.max(2, this.focus - 1) : 0;
    else if (action === 'right') next = onFaces ? Math.min(FACE_COUNT + 1, this.focus + 1) : 1;
    else if (action === 'up') next = onFaces ? this.focus : 2;
    else if (action === 'down') next = onFaces ? 0 : this.focus;
    else return null;
    if (this.targetAvailable(next)) this.focus = next;
    this.showFocus = true;
    this.drawFocus();
    return null;
  }
}

import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import type { InputAction } from '../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { Button, label } from '../ui/widgets';

export interface ChoiceButton {
  label: string;
  enabled: boolean;
  onPress: () => void;
}

export interface ChoiceCard {
  icon: Texture;
  tag: string;
  /** Colour for the tag line; the dim default when left out. */
  tagColor?: number;
  title: string;
  body: string;
  footer: string;
  enabled: boolean;
  onPick: () => void;
  /** Border and tint of the card back (a wanderer's stall, a hare's gift); gold when left out. */
  accent?: number;
}

const CARD = { width: 400, height: 560, gap: 44, icon: 200, pad: 26, radius: 14, line: 4 };
const DIM_ALPHA = 0.78;
const TITLE_Y = 120;
const SUBTITLE_Y = 182;
const CARDS_Y = 220;
const BUTTON = { width: 340, height: 80, y: 850, gap: 28 };
const DISABLED_ALPHA = 0.45;
/** The host of a choice (Mossbell at his stall, the hare with its gifts) stands beside the title. */
const MASCOT = { height: 120, gap: 28, y: TITLE_Y + 52, tintAlpha: 0.12 };

/** A modal row of cards: used for picking a leader, a gate reward, and shopping. */
export class ChoiceOverlay extends Container {
  private picks: Array<(() => void) | null> = [];
  /** Cards first, then the bottom buttons: one focus order for d-pad and arrow keys. */
  private targets: Array<{ x: number; y: number; w: number; h: number; press: (() => void) | null }> = [];
  private focus = 0;
  private readonly ring = new Graphics();
  private closeAction: (() => void) | null = null;

  constructor(
    private readonly buttonNormal: Texture,
    private readonly buttonPressed: Texture,
    /** 1 hides whatever is under the overlay (the leader picker); the default lets the game show through. */
    private readonly backdropAlpha = DIM_ALPHA,
  ) {
    super();
    this.visible = false;
  }

  hide(): void {
    this.visible = false;
    this.removeChildren();
    this.picks = [];
    this.targets = [];
    this.closeAction = null;
  }

  /** Number keys pick a card; the close key presses the bottom button. */
  pick(index: number): void {
    this.picks[index]?.();
  }

  close(): void {
    this.closeAction?.();
  }

  /** `buttons` sit in a row under the cards; the last one is what the cancel key presses. */
  show(title: string, cards: ChoiceCard[], buttons: ChoiceButton[] = [], subtitle = '', mascot: Texture | null = null, titleColor: number = UI_COLOR.gold): void {
    this.hide();
    this.visible = true;
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: this.backdropAlpha });
    // Swallow clicks so the board underneath cannot be used while the choice is open.
    dim.eventMode = 'static';
    const heading = label(title, TEXT.big, titleColor, true);
    heading.anchor.set(0.5);
    heading.position.set(DESIGN_WIDTH / 2, TITLE_Y);
    this.addChild(dim, heading);
    if (mascot) {
      const host = new Sprite(mascot);
      host.anchor.set(1, 1);
      host.scale.set(MASCOT.height / mascot.height);
      host.position.set(heading.x - heading.width / 2 - MASCOT.gap, MASCOT.y);
      this.addChild(host);
    }
    if (subtitle) {
      const sub = label(subtitle, TEXT.label, UI_COLOR.text, true);
      sub.anchor.set(0.5);
      sub.position.set(DESIGN_WIDTH / 2, SUBTITLE_Y);
      this.addChild(sub);
    }

    // A long shelf (a bazaar with Mossbell's stall on it) shrinks to stay on screen.
    const full = cards.length * CARD.width + (cards.length - 1) * CARD.gap;
    const fit = Math.min(1, (DESIGN_WIDTH - CARD.gap * 2) / full);
    const total = full * fit;
    cards.forEach((card, i) => {
      const view = new Container();
      view.scale.set(fit);
      view.position.set((DESIGN_WIDTH - total) / 2 + i * (CARD.width + CARD.gap) * fit, CARDS_Y);
      const back = new Graphics()
        .roundRect(0, 0, CARD.width, CARD.height, CARD.radius)
        .fill({ color: UI_COLOR.panel })
        .stroke({ width: CARD.line, color: card.enabled ? (card.accent ?? UI_COLOR.gold) : UI_COLOR.panelLine });
      if (card.accent !== undefined) back.roundRect(0, 0, CARD.width, CARD.height, CARD.radius).fill({ color: card.accent, alpha: MASCOT.tintAlpha });
      const tag = label(card.tag, TEXT.small, card.tagColor ?? UI_COLOR.dim, true);
      tag.anchor.set(0.5, 0);
      tag.position.set(CARD.width / 2, CARD.pad - 8);
      const icon = new Sprite(card.icon);
      const scale = Math.min(CARD.icon / icon.texture.width, CARD.icon / icon.texture.height);
      icon.scale.set(scale);
      icon.anchor.set(0.5);
      icon.position.set(CARD.width / 2, CARD.pad + 30 + CARD.icon / 2);
      const name = label(card.title, TEXT.label, UI_COLOR.text, true);
      name.anchor.set(0.5, 0);
      name.position.set(CARD.width / 2, CARD.pad + 46 + CARD.icon);
      name.style.wordWrap = true;
      name.style.wordWrapWidth = CARD.width - CARD.pad * 2;
      name.style.align = 'center';
      const body = label(card.body, TEXT.small, UI_COLOR.text);
      body.anchor.set(0.5, 0);
      body.position.set(CARD.width / 2, CARD.pad + 130 + CARD.icon);
      body.style.wordWrap = true;
      body.style.wordWrapWidth = CARD.width - CARD.pad * 2;
      body.style.align = 'center';
      const footer = label(card.footer, TEXT.label, UI_COLOR.gold, true);
      footer.anchor.set(0.5, 1);
      footer.style.wordWrap = true;
      footer.style.wordWrapWidth = CARD.width - CARD.pad * 2;
      footer.style.align = 'center';
      footer.position.set(CARD.width / 2, CARD.height - CARD.pad + 6);
      view.addChild(back, tag, icon, name, body, footer);
      view.alpha = card.enabled ? 1 : DISABLED_ALPHA;
      if (card.enabled) {
        view.eventMode = 'static';
        view.cursor = 'pointer';
        view.on('pointertap', card.onPick);
      }
      this.picks.push(card.enabled ? card.onPick : null);
      this.targets.push({ x: view.x, y: view.y, w: CARD.width * fit, h: CARD.height * fit, press: card.enabled ? card.onPick : null });
      this.addChild(view);
    });

    const row = buttons.length * BUTTON.width + Math.max(0, buttons.length - 1) * BUTTON.gap;
    buttons.forEach((spec, i) => {
      const button = new Button(this.buttonNormal, this.buttonPressed, BUTTON.width, BUTTON.height, spec.label, spec.onPress);
      button.position.set((DESIGN_WIDTH - row) / 2 + i * (BUTTON.width + BUTTON.gap), BUTTON.y);
      button.setEnabled(spec.enabled);
      this.addChild(button);
      this.targets.push({ x: button.x, y: button.y, w: BUTTON.width, h: BUTTON.height, press: spec.enabled ? spec.onPress : null });
    });
    const last = buttons[buttons.length - 1];
    this.closeAction = last?.enabled ? last.onPress : null;
    this.focus = Math.max(0, this.targets.findIndex((target) => target.press !== null));
    this.addChild(this.ring);
    this.drawFocus();
  }

  private drawFocus(): void {
    const target = this.targets[this.focus];
    this.ring.clear();
    if (target) this.ring.roundRect(target.x - 6, target.y - 6, target.w + 12, target.h + 12, CARD.radius).stroke({ width: 5, color: UI_COLOR.text });
  }

  handle(action: InputAction): void {
    const digit = /^digit(\d)$/.exec(action);
    if (digit) return this.pick(Number(digit[1]) - 1);
    if (action === 'cancel' || action === 'alt') return this.close();
    if (action === 'confirm') return this.targets[this.focus]?.press?.();
    const step = action === 'left' || action === 'up' ? -1 : action === 'right' || action === 'down' ? 1 : 0;
    if (step === 0 || this.targets.length === 0) return;
    for (let i = 1; i <= this.targets.length; i++) {
      const index = (this.focus + step * i + this.targets.length) % this.targets.length;
      if (this.targets[index]?.press) {
        this.focus = index;
        break;
      }
    }
    this.drawFocus();
  }
}

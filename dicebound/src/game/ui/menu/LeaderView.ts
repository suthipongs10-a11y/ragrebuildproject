import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { InputAction } from '../../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import { TEXT } from '../../layout';
import { UI_COLOR } from '../../theme';
import { label } from '../widgets';
import { MenuButton, type Focusable } from './MenuButton';
import { lockMark, PickCard } from './PickCard';
import { MENU } from './tuning';

export interface LeaderOption {
  id: string;
  portrait: Texture;
  /** The leader's signature skill, or LOCKED. */
  tag: string;
  name: string;
  /** What the leader does, or how to unlock them. */
  body: string;
  open: boolean;
}

const LEADER = { tagSize: 28, nameSize: 44, bodySize: 30 };

class LeaderCard extends PickCard {
  constructor(option: LeaderOption, width: number, onPick: () => void, onHover: () => void) {
    super(width, MENU.leader.height, onPick, onHover);
    const { pad, portrait } = MENU.leader;
    this.locked = !option.open;
    const inner = width - pad * 2;
    const tag = label(option.tag, LEADER.tagSize, option.open ? UI_COLOR.dim : UI_COLOR.warn, true);
    tag.anchor.set(0.5, 0);
    tag.position.set(width / 2, pad - 4);
    const art = new Sprite(option.portrait);
    art.anchor.set(0.5);
    art.scale.set(Math.min(portrait / art.texture.width, portrait / art.texture.height));
    art.position.set(width / 2, pad + 40 + portrait / 2);
    if (!option.open) art.tint = 0x444444;
    const name = label(option.name, LEADER.nameSize, UI_COLOR.gold, true);
    name.anchor.set(0.5, 0);
    name.position.set(width / 2, pad + 60 + portrait);
    const body = label(option.body, LEADER.bodySize, UI_COLOR.text);
    body.anchor.set(0.5, 0);
    body.position.set(width / 2, name.y + LEADER.nameSize + 24);
    for (const text of [name, body]) {
      text.style.wordWrap = true;
      text.style.breakWords = true;
      text.style.wordWrapWidth = inner;
      text.style.align = 'center';
    }
    this.content.addChild(tag, art, name, body);
    if (!option.open) {
      const lock = lockMark(MENU.card.lock.size);
      lock.position.set(width / 2, pad + 40 + portrait / 2);
      this.content.addChild(lock);
    }
    this.paint();
  }
}

/** The leader picker: portrait cards, tap to choose, then a big start button. */
export class LeaderView extends Container {
  private picked: number;
  private readonly cards: LeaderCard[] = [];
  private readonly begin: MenuButton;
  private readonly back: MenuButton;
  /** Cards, then Back and Begin: one focus order. */
  private readonly slots: Focusable[] = [];
  private focus: number;

  constructor(
    title: string,
    private readonly options: LeaderOption[],
    private readonly onBegin: (id: string) => void,
    private readonly onBack: () => void,
  ) {
    super();
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: 1 });
    dim.eventMode = 'static';
    const heading = label(title, TEXT.big, UI_COLOR.gold, true);
    heading.anchor.set(0.5);
    heading.position.set(DESIGN_WIDTH / 2, MENU.screen.titleY);
    this.addChild(dim, heading);
    const { gap, y } = MENU.leader;
    const n = options.length;
    const width = Math.min(MENU.leader.width, (DESIGN_WIDTH - MENU.screen.sideMargin * 2 - gap * (n - 1)) / n);
    const left = (DESIGN_WIDTH - (n * width + (n - 1) * gap)) / 2;
    this.picked = Math.max(0, options.findIndex((o) => o.open));
    options.forEach((option, i) => {
      const card = new LeaderCard(option, width, () => this.choose(i), () => this.focusOn(i));
      card.position.set(left + i * (width + gap), y);
      this.cards.push(card);
      this.slots.push(card);
      this.addChild(card);
    });
    const { back, start, gap: bGap, y: by } = MENU.bottom;
    const bLeft = (DESIGN_WIDTH - (back + bGap + start)) / 2;
    this.back = new MenuButton(back, MENU.button.tall, t('menu.back'), onBack, 'purple');
    this.back.position.set(bLeft, by);
    this.begin = new MenuButton(start, MENU.button.tall, t('setup.begin'), () => this.go(), 'gold', MENU.button.textBig);
    this.begin.position.set(bLeft + back + bGap, by);
    this.slots.push(this.back, this.begin);
    this.addChild(this.back, this.begin);
    this.focus = this.picked;
    this.sync();
  }

  private go(): void {
    const option = this.options[this.picked];
    if (option?.open) this.onBegin(option.id);
  }

  private choose(index: number): void {
    this.picked = index;
    this.focus = index;
    this.sync();
  }

  private focusOn(index: number): void {
    this.focus = index;
    this.sync();
  }

  private sync(): void {
    this.cards.forEach((card, i) => card.setSelected(i === this.picked));
    this.begin.setEnabled(this.options[this.picked]?.open === true);
    this.slots.forEach((slot, i) => slot.setFocused(i === this.focus));
  }

  handle(action: InputAction): void {
    const digit = /^digit(\d)$/.exec(action);
    if (digit) return this.choose(Math.min(this.cards.length - 1, Number(digit[1]) - 1));
    if (action === 'cancel' || action === 'pause') return this.onBack();
    if (action === 'confirm') {
      const slot = this.slots[this.focus];
      slot?.press();
      // After choosing a card the next press should be Begin.
      if (this.focus < this.cards.length) this.focus = this.slots.length - 1;
      return this.sync();
    }
    const step = action === 'left' || action === 'up' ? -1 : action === 'right' || action === 'down' ? 1 : 0;
    if (step === 0) return;
    this.focus = (this.focus + step + this.slots.length) % this.slots.length;
    if (this.focus < this.cards.length) this.picked = this.focus;
    this.sync();
  }
}

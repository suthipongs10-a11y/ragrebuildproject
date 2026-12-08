import { Container, Graphics, Sprite, type Text, type Texture } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { InputAction } from '../../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import { UI_COLOR } from '../../theme';
import { label } from '../widgets';
import { MenuButton, type Focusable } from './MenuButton';
import { PickCard } from './PickCard';
import { MENU } from './tuning';

export interface LoadoutChoice {
  /** Loadout option id, or null for "nothing extra". */
  id: string | null;
  icon: Texture | null;
  name: string;
  desc: string;
}

/** Card grid of the loadout picker (1920x1080 scene pixels). */
const LOADOUT = { perRow: 6, cardW: 270, cardH: 250, gap: 24, top: 170, icon: 120, nameSize: 30, descY: 760, descSize: 32, descWidth: 1500 };

class LoadoutCard extends PickCard {
  constructor(choice: LoadoutChoice, onPick: () => void, onHover: () => void) {
    super(LOADOUT.cardW, LOADOUT.cardH, onPick, onHover);
    const { cardW, icon } = LOADOUT;
    if (choice.icon) {
      const art = new Sprite(choice.icon);
      art.anchor.set(0.5);
      art.scale.set(Math.min(icon / art.texture.width, icon / art.texture.height));
      art.position.set(cardW / 2, MENU.card.pad + icon / 2 + 10);
      this.content.addChild(art);
    }
    const name = label(choice.name, LOADOUT.nameSize, UI_COLOR.gold, true);
    name.anchor.set(0.5, 0);
    name.style.wordWrap = true;
    name.style.breakWords = true;
    name.style.wordWrapWidth = cardW - MENU.card.pad * 2;
    name.style.align = 'center';
    name.position.set(cardW / 2, MENU.card.pad + icon + 30);
    this.content.addChild(name);
    this.paint();
  }
}

/**
 * The run-start loadout picker (Bone Chip tree): one card per option the owned loadout nodes offer, plus "nothing
 * extra". Pick one, then Start. Mouse, touch, keyboard and pad: arrows move over the grid and down to the buttons.
 */
export class LoadoutView extends Container {
  private picked = 0;
  private focus = 0;
  private readonly cards: LoadoutCard[] = [];
  private readonly slots: Focusable[] = [];
  private readonly desc: Text;

  constructor(
    private readonly choices: LoadoutChoice[],
    private readonly onBegin: (id: string | null) => void,
    private readonly onBack: () => void,
  ) {
    super();
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: MENU.screen.setupDim });
    dim.eventMode = 'static';
    const heading = label(t('loadout.title'), MENU.screen.titleSize, UI_COLOR.gold, true);
    heading.anchor.set(0.5);
    heading.position.set(DESIGN_WIDTH / 2, MENU.screen.titleY);
    this.addChild(dim, heading);
    const { perRow, cardW, cardH, gap, top } = LOADOUT;
    // One grid, left-aligned under the first row, so up and down move straight between columns.
    const cols = Math.min(perRow, choices.length);
    const left = (DESIGN_WIDTH - (cols * cardW + (cols - 1) * gap)) / 2;
    choices.forEach((choice, i) => {
      const row = Math.floor(i / perRow);
      const card = new LoadoutCard(choice, () => this.choose(i), () => this.focusOn(i));
      card.position.set(left + (i % perRow) * (cardW + gap), top + row * (cardH + gap));
      this.cards.push(card);
      this.slots.push(card);
      this.addChild(card);
    });
    this.desc = label('', LOADOUT.descSize, UI_COLOR.text);
    this.desc.anchor.set(0.5, 0);
    this.desc.style.wordWrap = true;
    this.desc.style.breakWords = true;
    this.desc.style.wordWrapWidth = LOADOUT.descWidth;
    this.desc.style.align = 'center';
    this.desc.position.set(DESIGN_WIDTH / 2, LOADOUT.descY);
    const { back, start, gap: bGap, y } = MENU.bottom;
    const bLeft = (DESIGN_WIDTH - (back + bGap + start)) / 2;
    const backButton = new MenuButton(back, MENU.button.tall, t('menu.back'), onBack, 'purple');
    backButton.position.set(bLeft, y);
    const begin = new MenuButton(start, MENU.button.tall, t('loadout.begin'), () => this.go(), 'gold', MENU.button.textBig);
    begin.position.set(bLeft + back + bGap, y);
    this.slots.push(backButton, begin);
    this.addChild(this.desc, backButton, begin);
    this.sync();
  }

  private go(): void {
    const choice = this.choices[this.picked];
    if (choice) this.onBegin(choice.id);
  }

  private choose(index: number): void {
    this.picked = index;
    this.focus = index;
    this.sync();
  }

  private focusOn(index: number): void {
    this.focus = index;
    if (index < this.cards.length) this.picked = index;
    this.sync();
  }

  private sync(): void {
    this.cards.forEach((card, i) => card.setSelected(i === this.picked));
    this.slots.forEach((slot, i) => slot.setFocused(i === this.focus));
    const choice = this.choices[this.picked];
    this.desc.text = choice ? `${choice.name}: ${choice.desc}` : '';
  }

  handle(action: InputAction): void {
    if (action === 'cancel' || action === 'pause') return this.onBack();
    const cards = this.cards.length;
    if (action === 'confirm') {
      this.slots[this.focus]?.press();
      // After choosing a card the next press should be Start.
      if (this.focus < cards) this.focus = this.slots.length - 1;
      return this.sync();
    }
    const per = LOADOUT.perRow;
    const f = this.focus;
    const moves: Partial<Record<InputAction, number>> = {
      left: Math.max(0, f - 1),
      right: Math.min(this.slots.length - 1, f + 1),
      // Down from the last row lands on Start; up from the buttons returns to the last card.
      down: f < cards ? (f + per < cards ? f + per : cards + 1) : f,
      up: f >= cards ? Math.max(0, cards - 1) : f >= per ? f - per : f,
    };
    const next = moves[action];
    if (next !== undefined) this.focusOn(next);
  }
}

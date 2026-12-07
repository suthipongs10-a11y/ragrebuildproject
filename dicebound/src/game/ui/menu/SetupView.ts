import { Container, Graphics, type Text } from 'pixi.js';
import { ascensionText } from '../../../app/menus';
import { t } from '../../../app/i18n';
import type { InputAction } from '../../../app/input';
import type { Profile } from '../../../app/profile';
import { available } from '../../../app/profile';
import { blockedReason, type RunSetupChoice } from '../../../app/runSetup';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { difficultyOrder, difficultyUnlocked } from '../../../sim/difficulty';
import { defaultMapId, listedMaps, mapAllows, mapDef, mapUnlocked } from '../../../sim/maps';
import { TEXT } from '../../layout';
import { UI_COLOR } from '../../theme';
import { difficultyEmblem } from '../emblems';
import { label } from '../widgets';
import { MapCard } from './MapCard';
import { MenuButton, type Focusable } from './MenuButton';
import { LOCK_FRAME } from './PickCard';
import { MENU } from './tuning';

/** What a focusable does when keyboard focus arrives on it by a sideways move (a radio choice picks itself). */
interface Slot {
  item: Focusable;
  pickOnArrow: boolean;
  hint: () => string;
}


/**
 * The New Run screen: map picture cards, difficulty and board as chunky choices, ascension as a stepper,
 * and a big Start. It only changes the pick; starting goes through `onStart` exactly as the old list did.
 */
export class SetupView extends Container {
  private readonly pick: RunSetupChoice;
  private readonly boards: string[];
  private readonly levels;
  private readonly maps: string[];
  private readonly cards: MapCard[] = [];
  private readonly segments: MenuButton[] = [];
  private readonly boardChips: MenuButton[] = [];
  private ascValue: Text | null = null;
  private readonly hint: Text;
  private readonly start: MenuButton;
  /** Focus rows, top to bottom; sideways moves stay in a row. */
  private readonly rows: Slot[][] = [[], [], []];
  private at = { row: 0, col: 0 };

  constructor(
    private readonly content: Content,
    private readonly profile: Profile,
    private readonly onStart: (pick: RunSetupChoice) => void,
    private readonly onBack: () => void,
  ) {
    super();
    this.boards = available(content, profile, 'board');
    this.levels = difficultyOrder(content);
    this.maps = listedMaps(content);
    this.pick = { mapId: defaultMapId(content), ascension: 0, boardId: this.boards[0] ?? content.rules.startingBoard, difficulty: this.levels[0] ?? 'normal' };
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: MENU.screen.setupDim });
    dim.eventMode = 'static';
    const title = label(t('setup.title'), TEXT.big, UI_COLOR.gold, true);
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, MENU.screen.setupTitleY);
    this.addChild(dim, title);
    this.buildCards();
    this.buildControls();
    this.hint = label('', MENU.hint.size, UI_COLOR.text);
    this.hint.anchor.set(0.5, 0);
    this.hint.style.wordWrap = true;
    this.hint.style.breakWords = true;
    this.hint.style.wordWrapWidth = MENU.hint.width;
    this.hint.style.align = 'center';
    this.hint.position.set(DESIGN_WIDTH / 2, MENU.hint.y);
    this.addChild(this.hint);
    const { back, start, gap, y } = MENU.bottom;
    const total = back + gap + start;
    const left = (DESIGN_WIDTH - total) / 2;
    const backButton = new MenuButton(back, MENU.button.tall, t('menu.back'), onBack, 'purple');
    backButton.position.set(left, y);
    this.start = new MenuButton(start, MENU.button.tall, t('setup.start'), () => this.tryStart(), 'gold', MENU.button.textBig);
    this.start.position.set(left + back + gap, y);
    this.addChild(backButton, this.start);
    this.rows[2] = [
      { item: backButton, pickOnArrow: false, hint: () => '' },
      { item: this.start, pickOnArrow: false, hint: () => blockedReason(content, profile, this.pick) ?? '' },
    ];
    this.at = { row: 0, col: Math.max(0, this.maps.indexOf(this.pick.mapId)) };
    this.sync();
  }

  private buildCards(): void {
    const { gap, maxWidth } = MENU.card;
    const n = this.maps.length;
    const width = Math.min(maxWidth, (DESIGN_WIDTH - MENU.screen.sideMargin * 2 - gap * (n - 1)) / n);
    const left = (DESIGN_WIDTH - (n * width + (n - 1) * gap)) / 2;
    this.maps.forEach((id, i) => {
      const card = new MapCard(this.content, id, mapUnlocked(this.content, this.profile, id), this.profile.mapWins[id] ?? {}, width, () => this.choose({ mapId: id }), () => this.focusOn(0, i));
      card.position.set(left + i * (width + gap), MENU.card.y);
      this.cards.push(card);
      this.addChild(card);
      this.rows[0]?.push({ item: card, pickOnArrow: true, hint: () => '' });
    });
  }

  /** Difficulty segments, the ascension stepper and the board chips share one row of the screen. */
  private buildControls(): void {
    const { height, gap, segMin, segMax, groupGap, ascValue, labelSize, labelY } = MENU.choice;
    const showAsc = this.profile.ascensionUnlocked > 0;
    const showBoards = this.boards.length > 1;
    const stepW = MENU.arrow.size * 2 + ascValue + MENU.arrow.gap * 2;
    const fixed = (showAsc ? stepW + groupGap : 0) + (showBoards ? groupGap : 0);
    const segments = this.levels.length + (showBoards ? this.boards.length : 0);
    const segW = Math.max(segMin, Math.min(segMax, (DESIGN_WIDTH - MENU.screen.sideMargin * 2 - fixed - gap * (segments - 2)) / segments));
    const groupW = (n: number): number => n * segW + (n - 1) * gap;
    const contentW = groupW(this.levels.length) + (showAsc ? groupGap + stepW : 0) + (showBoards ? groupGap + groupW(this.boards.length) : 0);
    let x = (DESIGN_WIDTH - contentW) / 2;
    const y = labelY + labelSize + 12;
    const groupLabel = (text: string, at: number): void => {
      const l = label(text, labelSize, UI_COLOR.dim, true);
      l.position.set(at, labelY);
      this.addChild(l);
    };
    const row = this.rows[1] as Slot[];

    groupLabel(t('setup.difficulty'), x);
    this.levels.forEach((level, i) => {
      const button = new MenuButton(segW, height, t(`difficulty.${level}.name`), () => this.choose({ difficulty: level }), 'purple', MENU.button.textSeg);
      button.position.set(x + i * (segW + gap), y);
      button.on('pointerover', () => this.focusOn(1, row.findIndex((slot) => slot.item === button)));
      this.segments.push(button);
      this.addChild(button);
      row.push({ item: button, pickOnArrow: true, hint: () => this.hintOf() });
    });
    x += groupW(this.levels.length) + groupGap;

    if (showAsc) {
      groupLabel(t('setup.ascension'), x);
      const step = (d: -1 | 1): void => this.choose({ ascension: Math.min(this.profile.ascensionUnlocked, Math.max(0, this.pick.ascension + d)) });
      (['‹', '›'] as const).forEach((glyph, i) => {
        const b = new MenuButton(MENU.arrow.size, height, glyph, () => step(i === 0 ? -1 : 1), 'purple', MENU.button.textBig);
        b.position.set(x + i * (MENU.arrow.size + MENU.arrow.gap * 2 + ascValue), y);
        b.on('pointerover', () => this.focusOn(1, row.findIndex((slot) => slot.item === b)));
        this.addChild(b);
        row.push({ item: b, pickOnArrow: false, hint: () => ascensionText(this.pick.ascension) });
      });
      const value = label('0', MENU.button.textBig, UI_COLOR.gold, true);
      value.anchor.set(0.5);
      value.position.set(x + MENU.arrow.size + MENU.arrow.gap + ascValue / 2, y + height / 2);
      this.ascValue = value;
      this.addChild(value);
      x += stepW + groupGap;
    }

    if (showBoards) {
      groupLabel(t('setup.board'), x);
      this.boards.forEach((id, i) => {
        const button = new MenuButton(segW, height, t(`board.${id}.name`), () => this.choose({ boardId: id }), 'purple', MENU.button.textSeg);
        button.position.set(x + i * (segW + gap), y);
        button.on('pointerover', () => this.focusOn(1, row.findIndex((slot) => slot.item === button)));
        this.boardChips.push(button);
        this.addChild(button);
        row.push({ item: button, pickOnArrow: true, hint: () => '' });
      });
    }
  }

  private hintOf(): string {
    return blockedReason(this.content, this.profile, this.pick) ?? t(`difficulty.${this.pick.difficulty}.desc`);
  }

  private choose(change: Partial<RunSetupChoice>): void {
    Object.assign(this.pick, change);
    if (change.mapId !== undefined) {
      const at = this.maps.indexOf(change.mapId);
      this.at = { row: 0, col: at };
    }
    this.sync();
  }

  private tryStart(): void {
    if (blockedReason(this.content, this.profile, this.pick) === null) this.onStart({ ...this.pick });
  }

  private focusOn(row: number, col: number): void {
    if (col < 0 || !this.rows[row]?.[col]) return;
    this.at = { row, col };
    this.sync();
  }

  /** Redraws every part from the current pick and focus. */
  private sync(): void {
    const { pick, content, profile } = this;
    const reason = blockedReason(content, profile, pick);
    this.cards.forEach((card) => card.setSelected(card.mapId === pick.mapId));
    this.segments.forEach((button, i) => {
      const level = this.levels[i];
      if (level === undefined) return;
      const usable = difficultyUnlocked(content, profile, level) && mapAllows(content, pick.mapId, level);
      button.setTone(level === pick.difficulty ? 'gold' : 'purple');
      button.setIcon(usable ? difficultyEmblem(i) : LOCK_FRAME);
    });
    this.boardChips.forEach((button, i) => {
      const own = mapDef(content, pick.mapId).board !== null;
      const id = this.boards[i];
      button.setTone(id === (own ? mapDef(content, pick.mapId).board : pick.boardId) ? 'gold' : 'purple');
      button.setEnabled(!own);
    });
    if (this.ascValue) this.ascValue.text = String(pick.ascension);
    this.start.setEnabled(reason === null);
    this.rows.forEach((row, r) => row.forEach((slot, c) => slot.item.setFocused(r === this.at.row && c === this.at.col)));
    const slot = this.rows[this.at.row]?.[this.at.col];
    const text = reason ?? slot?.hint() ?? '';
    this.hint.text = text || this.hintOf();
    this.hint.style.fill = reason ? UI_COLOR.warn : UI_COLOR.text;
  }

  handle(action: InputAction): void {
    const rowNow = this.rows[this.at.row] ?? [];
    if (action === 'cancel' || action === 'pause') return this.onBack();
    if (action === 'confirm') {
      rowNow[this.at.col]?.item.press();
      // Choosing a map or level is the end of that row's job: hop to the next row so Start is two presses away.
      if (this.at.row === 0) this.focusOn(1, this.segmentIndex());
      return;
    }
    if (action === 'left' || action === 'right') {
      const col = this.at.col + (action === 'left' ? -1 : 1);
      const next = rowNow[col];
      if (!next) return;
      this.at = { ...this.at, col };
      if (next.pickOnArrow) next.item.press();
      this.sync();
      return;
    }
    if (action === 'up' || action === 'down') {
      const row = this.at.row + (action === 'up' ? -1 : 1);
      if (row < 0 || row > 2) return;
      this.at = { row, col: this.nearest(row) };
      this.sync();
    }
  }

  private segmentIndex(): number {
    return Math.max(0, this.levels.indexOf(this.pick.difficulty));
  }

  /** The slot in `row` whose centre is closest to the focused one; the picked difficulty when entering that row from the cards. */
  private nearest(row: number): number {
    const here = this.rows[this.at.row]?.[this.at.col]?.item.box();
    const cx = here ? here.x + here.width / 2 : 0;
    const slots = this.rows[row] ?? [];
    let best = 0;
    let bestDistance = Infinity;
    slots.forEach((slot, i) => {
      const box = slot.item.box();
      const d = Math.abs(box.x + box.width / 2 - cx);
      if (d < bestDistance) {
        best = i;
        bestDistance = d;
      }
    });
    return best;
  }
}

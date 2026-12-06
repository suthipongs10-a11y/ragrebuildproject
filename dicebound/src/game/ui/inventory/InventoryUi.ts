import { Container } from 'pixi.js';
import type { InputAction } from '../../../app/input';
import type { Content } from '../../../data/content';
import { manageActions } from '../../../sim/manage';
import type { Action, GameEvent, RunState } from '../../../sim/types';
import type { Tweener } from '../../anim/tween';
import type { GameAssets } from '../../assets';
import { BagButton } from './BagButton';
import { CharacterSheet } from './CharacterSheet';
import { bagHasUpgrade } from './itemModel';
import { INV } from './tuning';

/** Entry points of the equipment screen: the BAG button on the main screen and the unit taps; owns the sheet. */
export class InventoryUi extends Container {
  private readonly button: BagButton;
  private readonly sheet: CharacterSheet;
  private state: RunState | null = null;
  private busy = false;

  constructor(private readonly content: Content, assets: GameAssets, tweener: Tweener, send: (action: Action) => void) {
    super();
    this.button = new BagButton(tweener, () => this.open());
    this.button.position.set(INV.bagButton.x, INV.bagButton.y);
    this.button.visible = false;
    this.sheet = new CharacterSheet(content, assets, tweener, send);
    this.addChild(this.button, this.sheet);
  }

  /** Opens the sheet on `uid`, or the first unit. Read-only whenever the game would not take a management action. */
  open(uid?: number): void {
    const state = this.state;
    const unit = state?.team.find((u) => u.uid === uid) ?? state?.team[0];
    if (state && unit) this.sheet.open(state, unit.uid, this.editable(state));
  }

  /** Esc: true if it closed something. */
  close(): boolean {
    return this.sheet.close();
  }

  /** Swallows input while open (except the speed key); arrows switch units, cancel closes. */
  handle(action: InputAction): boolean {
    if (!this.sheet.isOpen || action === 'speed') return false;
    this.sheet.handle(action);
    return true;
  }

  private editable(state: RunState): boolean {
    return !this.busy && manageActions(this.content, state).length > 0;
  }

  /** Item events of an action, before the state is synced (the sheet still shows the old bag). */
  onEvents(events: GameEvent[]): void {
    this.sheet.onEvents(events);
  }

  sync(state: RunState | null, busy: boolean): void {
    this.state = state;
    this.busy = busy;
    this.button.visible = state !== null;
    if (!state) {
      this.sheet.close();
      return;
    }
    this.button.set(state.inventory.length, bagHasUpgrade(this.content, state));
    if (this.sheet.isOpen) this.sheet.refresh(state, this.editable(state));
  }
}

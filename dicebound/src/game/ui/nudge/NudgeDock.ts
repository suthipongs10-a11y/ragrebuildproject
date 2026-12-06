import { Container } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import { chainTargets } from '../../../sim/chain';
import { comboPreview } from '../../../sim/combos';
import { nudgesPerLap } from '../../../sim/mods';
import { nudgeOptions } from '../../../sim/nudge';
import { omenRarity } from '../../../sim/rarity';
import type { Action, RunState } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { tileName } from '../../describe';
import { UI_COLOR } from '../../theme';
import type { BoardView } from '../../views/BoardView';
import { txt } from '../inventory/kit';
import { NUDGE } from '../charms/tuning';
import { NudgeButton, type NudgePreview } from './NudgeButton';
import { NudgeMarks } from './NudgeMarks';

const DIRS = [-1, 1] as const;

/**
 * The two nudge buttons under the roll info (a nudge moves at once, so each button shows where it lands and what it sets
 * off) and the matching marks on the board. Lives inside the controls; `sync` says whether the row is showing.
 */
export class NudgeDock extends Container {
  private readonly buttons: NudgeButton[];
  private readonly marks = new NudgeMarks();
  private readonly count = txt('', NUDGE.text.count, UI_COLOR.gold, { bold: true });
  private readonly caption = txt('', NUDGE.text.label, UI_COLOR.dim, { bold: true });
  private overBoard = false;

  constructor(private readonly content: Content, private readonly assets: GameAssets, private readonly board: BoardView, send: (action: Action) => void) {
    super();
    const { dock } = NUDGE;
    this.position.y = dock.y;
    this.visible = false;
    this.buttons = DIRS.map((dir) => {
      const button = new NudgeButton(assets, dir, () => send({ type: 'nudge', dir }));
      button.position.x = dir > 0 ? dock.w + dock.gap : 0;
      return button;
    });
    this.count.anchor.set(0.5);
    this.count.position.set(dock.w + dock.gap / 2, dock.h * 0.6);
    this.caption.anchor.set(0.5);
    this.caption.position.set(dock.w + dock.gap / 2, dock.h * 0.22);
    this.addChild(...this.buttons, this.caption, this.count);
  }

  /** The preview for the nudge in direction `dir`, or null when that direction is shut. */
  private previewOf(state: RunState, dir: 1 | -1): NudgePreview | null {
    const option = nudgeOptions(this.content, state).find((o) => o.dir === dir);
    const tile = option ? state.board[option.tileIndex] : undefined;
    if (!option || !tile) return null;
    return {
      value: option.value,
      tileName: tileName(tile),
      tileIcon: this.assets.frame(this.content.tiles[tile.tileId]?.icon ?? ''),
      combo: comboPreview(this.content, state, option.value),
      rarity: omenRarity(this.content, state, option.tileIndex, option.value),
      chain: chainTargets(this.content, state, option.tileIndex).length > 0,
    };
  }

  /** Updates the row and the board marks; true while the row is on screen (the info text above makes room for it). */
  sync(state: RunState, busy: boolean): boolean {
    const show = state.phase === 'decide' && !state.turnState.warp && (state.nudges > 0 || nudgesPerLap(this.content, state) > 0);
    this.visible = show;
    if (!show) {
      this.marks.hide();
      return false;
    }
    this.caption.text = t('nudge.label');
    this.caption.scale.set(Math.min(1, (NUDGE.dock.gap - NUDGE.dock.fitPad) / (this.caption.width / this.caption.scale.x)));
    this.count.text = `×${state.nudges}`;
    const spots: Array<{ dir: 1 | -1; x: number; y: number }> = [];
    for (const button of this.buttons) {
      const preview = this.previewOf(state, button.dir);
      button.set(preview, !busy && preview !== null);
      const option = nudgeOptions(this.content, state).find((o) => o.dir === button.dir);
      if (option && !busy) spots.push({ dir: button.dir, ...this.board.center(option.tileIndex) });
    }
    // The tiles are built on the first board sync, after our layer: stay above them.
    if (!this.overBoard || this.board.children.at(-1) !== this.marks) {
      this.board.addChild(this.marks);
      this.overBoard = true;
    }
    this.marks.show(spots);
    return true;
  }
}

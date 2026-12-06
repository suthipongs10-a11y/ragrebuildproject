import type { GameEvent } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import { LAYOUT } from './layout';
import type { BoardView } from './views/BoardView';

const D = TUNING.diceFx;

/** Pack 09 dice vfx around the die in the middle of the board: trail while it tumbles, dust when it lands, and one flourish per roll kind. */
export class DiceCues {
  private readonly at = { x: LAYOUT.board.size / 2, y: LAYOUT.board.size / 2 };

  constructor(private readonly board: BoardView) {}

  /** Just before the tumble: a reroll swirls, a forced die glows, every roll leaves a trail. */
  begin(event: Extract<GameEvent, { type: 'DiceRolled' }>): void {
    if (prefersReducedMotion()) return;
    const { x, y } = this.at;
    const fx = this.board.fx;
    void fx.play('fx_dice_trail', x, y - D.trailLift, D.trailScale);
    if (event.source === 'reroll') void fx.play('fx_dice_reroll_swirl', x, y, D.swirlScale);
    if (event.source === 'forced') void fx.play('fx_dice_force_glow', x, y, D.glowScale);
  }

  /** The die has settled: dust at its feet, and the red burst on a six. */
  settled(event: Extract<GameEvent, { type: 'DiceRolled' }>): void {
    if (prefersReducedMotion()) return;
    const { x, y } = this.at;
    void this.board.fx.play('fx_dice_land_dust', x, y + D.dustDrop, D.dustScale);
    if (event.crit) void this.board.fx.play('fx_dice_crit_six', x, y, D.critScale);
  }

  /** A nudge slid the die one pip: the arrow shows which way. */
  nudged(): void {
    if (!prefersReducedMotion()) void this.board.fx.play('fx_dice_nudge_arrow', this.at.x, this.at.y, D.arrowScale);
  }
}

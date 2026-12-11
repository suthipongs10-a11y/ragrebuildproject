import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { pickArt } from './anim/livingBoardArt';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import { LAYOUT } from './layout';
import type { LandingCues } from './LandingCues';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';
import type { LandingStyle } from './views/landingStyles';
import { RollStrip } from './views/RollStrip';
import { sfx } from './sfx/sfx';

const D = TUNING.diceFx;
const I = TUNING.living.impact;
/** Sparks thrown off the die as it slams down: a landing burst shape, all round, short lived. */
const SPARKS: LandingStyle = {
  color: I.color,
  accent: I.accent,
  shape: 'spark',
  alt: 'star',
  count: I.sparks,
  speed: I.sparkSpeed,
  size: I.sparkSize,
  gravity: 0,
  cone: Math.PI,
  life: I.sparkLife,
  additive: true,
  weight: 'light',
  flash: I.color,
};

type Rolled = Extract<GameEvent, { type: 'DiceRolled' }>;

/** The die's beat in the middle of the board: launch streak, the slam's dust, sparks and shake, and one flourish per roll kind. */
export class DiceCues {
  private readonly at = { x: LAYOUT.board.size / 2, y: LAYOUT.board.size / 2 };

  constructor(
    private readonly content: Content,
    private readonly board: BoardView,
    private readonly hud: HudView,
    private readonly landing: LandingCues,
  ) {}

  /** The whole roll: lights out, launch, tumble, slam, then the rarity sting (`sting`) and a six's banner. */
  async rolled(event: Rolled, after: RunState, sting: () => Promise<void>): Promise<void> {
    const { board, hud } = this;
    // A reroll or a forced die: the old light goes out before the new one runs.
    board.setTarget(null);
    board.path.clear();
    hud.announceRoll(null);
    this.begin(event);
    const chip = RollStrip.pendingAt(after.rollHistory.length, this.content.rules.rollCombos.history);
    // The tumble is heard as the die leaves the hand (a forced or warped die is placed, not thrown), the slam as it lands.
    if (event.source !== 'forced' && event.source !== 'warp') sfx('dice_roll');
    await hud.rollDie(event.value, event.crit, { x: chip.x - this.at.x, y: chip.y - this.at.y }, () => {
      sfx(event.crit ? 'six' : 'dice_land');
      this.settled(event);
      this.landing.dieSettled(event, after);
    });
    // The die and the pawn already show a plain roll and where it landed; the log keeps only what they cannot.
    if (event.source === 'forced' || event.source === 'warp') hud.log(t('log.forced', { value: event.value }));
    await sting();
    if (event.face) hud.log(t('log.face', { name: t(`face.${event.face}.name`) }));
    if (event.crit) {
      hud.log(t('log.crit'));
      if (!prefersReducedMotion()) void board.fx.play('fx_six_burst', this.at.x, this.at.y, D.sixBurstScale);
      await hud.banner('banner_six', TUNING.dice.critHold);
    }
  }

  /** Just before the launch: a reroll swirls, a forced die glows, every roll leaves a streak. */
  private begin(event: Rolled): void {
    if (prefersReducedMotion()) return;
    const { x, y } = this.at;
    const fx = this.board.fx;
    const streak = pickArt('dieLaunch');
    if (streak) void fx.playArt(streak, x, y);
    if (event.source === 'reroll') void fx.play('fx_dice_reroll_swirl', x, y, D.swirlScale);
    if (event.source === 'forced') void fx.play('fx_dice_force_glow', x, y, D.glowScale);
  }

  /** The die hits the board: dust and sparks at its feet, a light shake, and the red-gold burst on a six. */
  private settled(event: Rolled): void {
    if (prefersReducedMotion()) return;
    const { x, y } = this.at;
    const slam = pickArt('dieSlam');
    if (slam) void this.board.fx.playArt(slam, x, y);
    this.board.landing.burst({ x, y: y + D.dustDrop }, SPARKS, null);
    this.board.shake('light', I.shakeScale);
    if (event.crit) void this.board.fx.play('fx_dice_crit_six', x, y, D.critScale);
  }
}

/** A nudge slid the die one pip: the arrow over the die shows which way. */
export function nudgeArrow(board: BoardView): void {
  const mid = LAYOUT.board.size / 2;
  if (!prefersReducedMotion()) void board.fx.play('fx_dice_nudge_arrow', mid, mid, D.arrowScale);
}

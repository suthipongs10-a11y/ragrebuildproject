import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { comboPreview } from '../sim/combos';
import type { GameEvent, RunState } from '../sim/types';
import { TUNING } from './anim/tuning';
import { LAYOUT, TEXT } from './layout';
import { COMBO_COLOR, UI_COLOR } from './theme';
import type { BoardView } from './views/BoardView';
import { heavier, landingStyle, type TravelTo } from './views/landingStyles';

const FATE_COLOR = 0xc58bff;
const BUFF_COLOR = 0xff9a4a;
const CRIT_COLOR = 0xffc83a;
const CALM_COLOR = 0xfff0c4;
const FLOAT_ROWS = 3;
/** The battle panel's team side, as a share of its width: where recruits and xp stars fly to. */
const TEAM_SHARE = 0.22;

/** What the board does when something lands on it: the punch, ring, particles, shake, the "+N" and the die's glow. */
export class LandingCues {
  private anchor = 0;
  private rows = 0;
  private readonly spent = new Set<string>();
  private readonly dieAt = { x: LAYOUT.board.size / 2, y: LAYOUT.board.size / 2 };

  constructor(
    private readonly content: Content,
    private readonly board: BoardView,
  ) {}

  private target(to: TravelTo | undefined): { x: number; y: number } | null {
    const top = LAYOUT.topBar;
    const { board, battle } = LAYOUT;
    if (to === 'gold') return { x: top.goldX + top.iconSize / 2 - board.x, y: top.y + top.iconSize / 2 - board.y };
    if (to === 'battle') return { x: battle.x + battle.width * TEAM_SHARE - board.x, y: battle.y + battle.ground - battle.height * 0.3 - board.y };
    return null;
  }

  /** One landing: shake, flash, ring, crack and fountain all start together; resolves when the tile's punch ends. */
  async hit(index: number, tileId: string, boost = false): Promise<void> {
    const style = landingStyle(this.content.tiles[tileId]?.effect.kind);
    const at = this.board.center(index);
    const fx = this.board.landing;
    const l = TUNING.landing;
    this.anchor = index;
    this.rows = 0;
    this.spent.clear();
    this.board.shake(boost ? heavier(style.weight) : style.weight);
    void fx.flash(at, style.flash, l.flash.alpha, l.flash.time);
    fx.rings2(at, style.color, style.accent, boost ? 1.2 : 1);
    if (style.crack) fx.crack(at);
    fx.burst(at, style, this.target(style.travel));
    await this.board.pulse(index, boost ? l.pop * 1.08 : l.pop, l.popTime);
  }

  async landed(event: Extract<GameEvent, { type: 'TileLanded' }>, after: RunState): Promise<void> {
    await this.hit(event.index, event.tileId, after.turnState.crit);
  }

  /** The die has settled: a ring of light, and a steady glow in the combo's colour while a combo waits on this roll. */
  dieSettled(event: Extract<GameEvent, { type: 'DiceRolled' }>, after: RunState): void {
    const pending = after.phase === 'decide' && after.turnState.roll === event.value ? comboPreview(this.content, after, event.value) : null;
    const color = pending ? COMBO_COLOR[pending] : event.crit ? CRIT_COLOR : CALM_COLOR;
    this.board.landing.dieRing(this.dieAt, color, pending ? TUNING.landing.die.comboBoost : 1);
    this.board.landing.setDieGlow(this.dieAt, pending ? COMBO_COLOR[pending] : null);
    if (event.crit) this.board.shake('heavy');
  }

  clearDie(): void {
    this.board.landing.setDieGlow(this.dieAt, null);
  }

  /** Floats the reward of the tile just landed on, large enough to read on a phone, stacked so several never overlap. */
  private reward(text: string, color: number, key: string, size: number = TUNING.landing.float.size): void {
    if (this.spent.has(key)) return;
    this.spent.add(key);
    const at = this.board.center(this.anchor);
    const row = this.rows++ % FLOAT_ROWS;
    this.board.fx.float(text, at.x, at.y - TUNING.landing.float.lift - row * TUNING.landing.float.rowGap, color, size, true);
  }

  /** Called for every event; picks out the ones that pay something onto the tile. */
  react(event: GameEvent): void {
    switch (event.type) {
      case 'GoldChanged':
        if (event.delta === 0 || !['tile', 'gamble', 'jackpot', 'effect'].includes(event.reason)) return;
        this.reward(event.delta > 0 ? `+${event.delta}` : String(event.delta), event.delta > 0 ? UI_COLOR.gold : UI_COLOR.warn, 'gold');
        return;
      case 'UnitXpGained':
        this.reward(t('float.xp', { n: event.xp }), 0x9fd8ff, 'xp', TEXT.title + 12);
        return;
      case 'UnitRecruited':
        this.reward(t(`unit.${event.unitId}.name`), UI_COLOR.text, 'recruit', TEXT.title + 12);
        return;
      case 'TeamHealed': {
        const total = event.amounts.reduce((sum, a) => sum + a.amount, 0);
        if (total > 0) this.reward(`+${total}`, UI_COLOR.heal, 'heal');
        return;
      }
      case 'TeamDamaged': {
        const total = event.amounts.reduce((sum, a) => sum + a.amount, 0);
        if (total > 0) this.reward(`-${total}`, UI_COLOR.warn, 'hurt');
        return;
      }
      case 'BuffApplied':
        this.reward(`+${event.value}%`, event.kind === 'team_atk_pct' ? BUFF_COLOR : event.kind === 'team_shield' ? UI_COLOR.shield : UI_COLOR.warn, 'buff');
        return;
      case 'JackpotWon':
        this.reward(`+${event.amount}`, UI_COLOR.gold, 'gold');
        return;
      case 'FateDrawn':
        this.reward(t(`fate.${event.fateId}.name`), FATE_COLOR, 'fate', TEXT.title + 12);
        return;
      default:
        return;
    }
  }
}

import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent } from '../sim/events';
import { GAIN } from './anim/gainTuning';
import type { Tweener } from './anim/tween';
import { GainCard, type GainSpec } from './views/GainCard';
import type { BoardView } from './views/BoardView';

/**
 * Shows what the player just got (a buff, a heal, gold, a relic...) on a card before the usual effect plays on the
 * receiver. Returns nothing: the normal handler of the event still runs afterwards.
 */
export class GainCues {
  private readonly card: GainCard;

  constructor(private readonly content: Content, tweener: Tweener, private readonly board: BoardView) {
    this.card = new GainCard(tweener);
  }

  async show(event: GameEvent): Promise<void> {
    const spec = this.specOf(event);
    const parent = this.board.parent;
    if (!spec || !parent) return;
    // Added last: above the board, the battle and the HUD.
    parent.addChild(this.card);
    await this.card.show(spec);
  }

  private specOf(event: GameEvent): GainSpec | null {
    const { dest, color } = GAIN;
    switch (event.type) {
      case 'BuffApplied':
        if (event.kind === 'team_atk_pct') return { icon: 'icon_attack', title: t('gain.atk', { n: event.value }), sub: t('gain.this_turn'), color: color.good, dest: dest.team };
        if (event.kind === 'team_shield') return { icon: 'icon_star', title: t('gain.shield', { n: event.value }), sub: t('gain.team'), color: color.holy, dest: dest.team };
        return { icon: 'icon_attack', title: t('gain.enemy_atk', { n: event.value }), sub: t('gain.ambush'), color: color.bad, dest: dest.enemy };
      case 'TeamHealed': {
        const total = event.amounts.reduce((sum, a) => sum + a.amount, 0);
        return total > 0 ? { icon: 'icon_potion', title: t('gain.heal', { n: Math.round(total) }), sub: t('gain.team'), color: color.good, dest: dest.team } : null;
      }
      case 'GoldChanged':
        if (event.delta <= 0 || (event.reason !== 'tile' && event.reason !== 'gamble' && event.reason !== 'jackpot' && event.reason !== 'effect')) return null;
        return { icon: 'icon_gold', title: t('gain.gold', { n: event.delta }), color: color.gold, dest: dest.gold, hold: GAIN.goldHold };
      case 'FateDrawn':
        return { icon: null, title: t(`fate.${event.fateId}.name`), sub: t(event.good ? 'gain.fate_good' : 'gain.fate_bad'), color: event.good ? color.gold : color.bad, dest: dest.team };
      case 'RelicGained':
        return { icon: this.content.relics[event.relicId]?.icon ?? null, title: t(`relic.${event.relicId}.name`), sub: t('gain.relic'), color: color.gold, dest: dest.team };
      case 'ForceDiceChanged':
        return event.delta > 0 ? { icon: 'icon_force_die', title: t('gain.force_die', { n: event.delta }), color: color.gold, dest: dest.dice } : null;
      case 'RerollsChanged':
        return event.delta > 0 ? { icon: 'icon_reroll', title: t('gain.reroll', { n: event.delta }), color: color.gold, dest: dest.dice } : null;
      case 'HeartGained':
        return { icon: 'icon_heart', title: t('gain.heart'), color: color.bad, dest: dest.hearts };
      default:
        return null;
    }
  }
}

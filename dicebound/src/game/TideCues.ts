import { t } from '../app/i18n';
import type { GameEvent } from '../sim/types';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

/**
 * Stand-in playback for The Ebbing Reach (the tide, its tiles, its monsters and bosses) until its art exists:
 * log lines, the pawn put where the water left it, HP bars and the team line kept honest. No overlays or effects yet.
 */
export class TideCues {
  constructor(
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {}

  private monsterName(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  /** Plays the event if it is one of the tide ones; returns false for anything else. */
  async play(event: GameEvent): Promise<boolean> {
    const { hud, battle, board } = this;
    switch (event.type) {
      case 'TideTurned':
        hud.log(t('log.tide', { tide: t(`tide.${event.tide}`) }));
        return true;
      case 'TideFrozen':
        hud.log(t('log.tide_frozen', { n: event.rolls }));
        return true;
      case 'PawnSwept':
      case 'PawnDragged':
        board.placePawn(event.to);
        hud.log(t(event.type === 'PawnSwept' ? 'log.swept' : 'log.dragged'));
        return true;
      case 'PearlBedResolved': {
        const result = event.result;
        if (result.kind === 'clam') battle.actor(result.uid)?.changeHp(-result.damage);
        hud.log(result.kind === 'dust' ? t('log.pearl_dust', { n: result.amount }) : t(`log.pearl_${result.kind}`));
        return true;
      }
      case 'ShoalPity':
        hud.log(t('log.shoal_pity'));
        return true;
      case 'UnitMarked':
        hud.log(t('log.marked'));
        return true;
      case 'CrowdControlResisted':
        hud.log(t('log.cc_resisted'));
        return true;
      case 'EnemySurged':
        hud.log(t('log.surge', { name: this.monsterName(event.uid) }));
        return true;
      case 'LineReordered':
        // The line itself is redrawn from the state once the action has played out.
        hud.log(t('log.reordered', { name: this.monsterName(event.source) }));
        return true;
      case 'TollChanged':
      case 'MonsterStunned':
        return true;
      case 'GreatToll':
        hud.log(t('log.great_toll', { name: this.monsterName(event.uid) }));
        return true;
      case 'MonsterDived':
        battle.actor(event.uid)?.changeHp(event.healed);
        hud.log(t('log.dived', { name: this.monsterName(event.uid) }));
        return true;
      case 'MonsterSurfaced':
        hud.log(t('log.surfaced', { name: this.monsterName(event.uid) }));
        return true;
      default:
        return false;
    }
  }
}

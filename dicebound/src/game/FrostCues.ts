import { t } from '../app/i18n';
import type { GameEvent } from '../sim/types';
import type { BattleView } from './views/BattleView';
import type { HudView } from './views/HudView';

/**
 * Stand-in playback for Cinderfrost Deeps (frostcrust board, its monsters and bosses) until its art exists:
 * log lines, HP bars kept honest, fled monsters leave. No overlays or effects yet.
 */
export class FrostCues {
  constructor(
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {}

  private monsterName(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  /** Plays the event if it is one of the frost ones; returns false for anything else. */
  async play(event: GameEvent): Promise<boolean> {
    const { hud, battle } = this;
    switch (event.type) {
      case 'TilesFrozen':
        hud.log(t('log.frozen', { n: event.indices.length }));
        return true;
      case 'TileShattered':
        hud.log(t('log.shattered', { n: event.amount, dust: t(`dust.${event.dust}`) }));
        return true;
      case 'TileMoltenUsed':
        hud.log(t('log.molten_used', { n: event.multiplier }));
        return true;
      case 'BoardBurn':
        for (const { uid, amount } of event.amounts) battle.actor(uid)?.changeHp(-amount);
        hud.log(t('log.board_burn'));
        return true;
      case 'SlagVentResolved':
        hud.log(t(event.won ? 'log.slag_won' : 'log.slag_lost'));
        return true;
      case 'DustGained':
        if (event.source !== 'shatter') hud.log(t('log.dust_gained', { n: event.amount, dust: t(`dust.${event.dust}`) }));
        return true;
      case 'DustStolen':
        hud.log(t('log.dust_stolen', { name: this.monsterName(event.uid), n: event.amount, dust: t(`dust.${event.dust}`) }));
        return true;
      case 'MonsterFled': {
        hud.log(t('log.fled', { name: this.monsterName(event.uid) }));
        await battle.actor(event.uid)?.die(null);
        return true;
      }
      case 'UnitBurned':
        battle.actor(event.uid)?.changeHp(-event.damage);
        return true;
      case 'UnitChilled':
      case 'EnemyRallied':
        return true;
      case 'PoolLaid':
        hud.log(t('log.pool', { name: this.monsterName(event.uid) }));
        return true;
      case 'PlatesChanged':
        if (event.reason !== 'block') hud.log(t(event.reason === 'regen' ? 'log.plate_regen' : 'log.plates_break', { name: this.monsterName(event.uid) }));
        return true;
      case 'BossPhaseChanged':
        hud.log(t('log.boss_phase', { name: t(`monster.${event.monsterId}.name`) }));
        return true;
      default:
        return false;
    }
  }
}

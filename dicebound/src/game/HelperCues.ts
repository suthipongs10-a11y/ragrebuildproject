import { t } from '../app/i18n';
import { isHelperUid } from '../sim/helpers';
import type { GameEvent } from '../sim/types';
import type { BattleView } from './views/BattleView';
import type { HudView } from './views/HudView';

/** Helper events: the altar's log lines, helpers arriving at a fight, falling and leaving. Hits and heals use the unit cues. */
export class HelperCues {
  constructor(
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {}

  /** True when the event was a helper's and has been shown. */
  async play(event: GameEvent): Promise<boolean> {
    const { battle, hud } = this;
    switch (event.type) {
      case 'HelperCrafted':
        hud.log(t(event.stars > 1 ? 'log.helper_starred' : 'log.helper_crafted', { name: t(`helper.${event.helperId}.name`), stars: '★'.repeat(event.stars) }));
        return true;
      case 'HelperDismissed':
        hud.log(t('log.helper_dismissed', { name: t(`helper.${event.helperId}.name`) }));
        battle.squad.dismiss(event.helperId);
        return true;
      case 'HelpersSummoned':
        await battle.squad.summon(event.helpers);
        return true;
      case 'HelpersLeft':
        hud.log(t('log.helpers_left'));
        await battle.squad.leave(event.uids);
        return true;
      case 'UnitDied':
        if (!isHelperUid(event.uid)) return false;
        await battle.squad.fall(event.uid);
        return true;
      default:
        return false;
    }
  }
}

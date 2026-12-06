import { t } from '../app/i18n';
import type { GameEvent } from '../sim/types';
import { prefersReducedMotion } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { DiceCues } from './DiceCues';
import { LAYOUT } from './layout';
import { UI_COLOR } from './theme';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';
import type { CharmBar } from './ui/charms/CharmBar';
import type { CharmOffer } from './ui/charms/CharmOffer';
import { CHARM, NUDGE } from './ui/charms/tuning';

/** The charm views the event playback drives. */
export interface CharmParts {
  bar: CharmBar;
  offer: CharmOffer;
}

/** Playback for charms and nudges: the pick leaving the offer for the bar, an icon flashing when its charm acts, the die sliding. */
export class CharmCues {
  private readonly dice: DiceCues;

  constructor(
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    private readonly parts: CharmParts,
    private readonly cue: (id: string) => void,
  ) {
    this.dice = new DiceCues(board);
  }

  /** True when the event was handled here. */
  async play(event: GameEvent): Promise<boolean> {
    const { bar, offer } = this.parts;
    switch (event.type) {
      case 'RunStarted':
        bar.clear();
        return false;
      case 'CharmOffered':
        this.hud.log(t('log.charm_offered'));
        return true;
      case 'CharmGained': {
        this.hud.log(t('log.charm_gained', { name: t(`charm.${event.charmId}.name`) }));
        this.cue('level_up');
        const from = offer.pickedAt;
        void offer.dismiss();
        await bar.gain(event.charmId, from);
        return true;
      }
      case 'CharmSkipped':
        this.hud.log(t('log.charm_skipped', { gold: event.gold }));
        await offer.dismiss();
        return true;
      case 'CharmTriggered':
        this.hud.log(t('log.charm_trigger', { name: t(`charm.${event.charmId}.name`) }));
        this.cue('upgrade');
        bar.flash(event.charmId);
        await this.tweener.wait(prefersReducedMotion() ? 0 : CHARM.pop.hold);
        return true;
      case 'NudgesChanged':
        if (event.delta > 0) this.hud.log(t('log.nudges', { n: event.total }));
        return true;
      case 'RollNudged': {
        this.hud.log(t('log.nudged', { from: event.from, to: event.to }));
        const dir = event.to > event.from ? 1 : -1;
        this.board.setTarget(null);
        this.board.path.clear();
        const mid = LAYOUT.board.size / 2;
        this.board.fx.float(dir > 0 ? '+1' : '\u22121', mid, mid - NUDGE.float.dy, UI_COLOR.gold, NUDGE.float.size);
        this.dice.nudged();
        await this.hud.nudgeDie(event.to, dir);
        return true;
      }
      default:
        return false;
    }
  }
}

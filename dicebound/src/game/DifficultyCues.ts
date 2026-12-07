import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import { ComboBanner } from './views/ComboBanner';
import { EliteCues } from './EliteCues';
import type { HudView } from './views/HudView';

/** Presentation for the difficulty systems: run curses, elites (EliteCues), entry shields and boss second phases. */
export class DifficultyCues {
  private readonly banner: ComboBanner;
  private readonly elites: EliteCues;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {
    this.banner = new ComboBanner(tweener);
    this.elites = new EliteCues(content, tweener, battle, hud);
    hud.addChild(this.banner);
  }

  /** Plays the event if it belongs here; false means the caller should try elsewhere. */
  async play(event: GameEvent): Promise<boolean> {
    if (await this.elites.play(event)) return true;
    const d = TUNING.difficulty;
    const { battle, hud } = this;
    switch (event.type) {
      case 'RunModifiers': {
        if (event.ids.length === 0) return true;
        for (const id of event.ids) hud.log(`${t(`modifier.${id}.name`)}: ${t(`modifier.${id}.desc`)}`);
        const names = event.ids.map((id) => t(`modifier.${id}.name`)).join('\n');
        await this.banner.show(t('modifier.title'), names, d.modifiers.color, false, { subSize: d.modifiers.sub, hold: prefersReducedMotion() ? d.modifiers.holdCalm : d.modifiers.hold });
        return true;
      }
      case 'EnemyShielded':
        for (const { uid, amount } of event.amounts) {
          const actor = battle.actor(uid);
          if (!actor) continue;
          actor.addShield(amount);
          battle.fx.float(`+${amount}`, actor.x, actor.y - d.shieldFloat.lift - actor.body.height, UI_COLOR.shield, d.shieldNumber.font);
        }
        return true;
      case 'BossPhaseShift': {
        const actor = battle.actor(event.uid);
        const name = this.nameOf(event.uid);
        hud.log(t('log.boss_phase', { name }));
        actor?.setBasePose('enraged');
        if (actor) void battle.fx.play(d.phase.fx, actor.x, actor.y - d.phase.fxLift, d.phase.fxScale);
        battle.shake(d.phase.shake);
        await this.banner.show(name, t('banner.boss_phase'), d.phase.color, true, { subSize: d.phase.sub, hold: d.phase.hold });
        return true;
      }
      default:
        return false;
    }
  }

  private nameOf(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }
}

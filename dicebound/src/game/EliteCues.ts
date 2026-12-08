import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent } from '../sim/types';
import { TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { affixColor, eliteLook } from './eliteLook';
import type { BattleView } from './views/BattleView';
import type { HudView } from './views/HudView';

/** Elites on the field: their entrance, the pop when an affix goes off (and a summoner's warning), and the kill's spoils. */
export class EliteCues {
  /** Last pop time per elite and affix: thorns or an iron hide go off on every hit, the pop only now and then. */
  private readonly lastPop = new Map<string, number>();

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {}

  /** Plays the event if it belongs here; false means the caller should try elsewhere. */
  async play(event: GameEvent): Promise<boolean> {
    const e = TUNING.difficulty.elite;
    const { battle, hud } = this;
    switch (event.type) {
      case 'EliteAppeared': {
        const actor = battle.actor(event.uid);
        if (!actor) return true;
        const look = eliteLook(this.content, event.affixes);
        actor.markElite(look, event.hp, battle.tagLayer);
        hud.log(t('log.elite', { name: this.nameOf(event.uid), trait: look.label }));
        void battle.fx.play(e.fx, actor.x, actor.y - e.fxLift, e.fxScale, look.color);
        await this.tweener.wait(e.wait);
        return true;
      }
      case 'EliteAffixTriggered': {
        const warn = event.warn === true;
        if (!warn && !this.due(event.uid, event.affix)) return true;
        this.pop(event.uid, event.affix, warn);
        if (warn) {
          hud.log(t('log.elite_warn', { name: this.nameOf(event.uid) }));
          await this.tweener.wait(e.warnHold);
        }
        return true;
      }
      case 'EliteSlain':
        hud.log(t('log.elite_slain', { name: this.nameOf(event.uid), n: event.amount, dust: t(`dust.${event.dust}`), gold: event.gold }));
        await this.tweener.wait(e.slainWait);
        return true;
      default:
        return false;
    }
  }

  private due(uid: number, affix: string): boolean {
    const key = `${uid}:${affix}`;
    const now = performance.now();
    if (now - (this.lastPop.get(key) ?? -Infinity) < TUNING.difficulty.elite.popCooldown) return false;
    this.lastPop.set(key, now);
    return true;
  }

  private pop(uid: number, affix: string, warn: boolean): void {
    const actor = this.battle.actor(uid);
    const def = this.content.elites.affixes[affix];
    if (!actor || !def) return;
    const e = TUNING.difficulty.elite;
    const text = t(warn ? `elite.${affix}.warn` : `elite.${affix}.pop`);
    this.battle.fx.float(text, actor.x, actor.y - actor.body.height - e.popLift, affixColor(def.color), e.popSize, true);
  }

  private nameOf(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }
}

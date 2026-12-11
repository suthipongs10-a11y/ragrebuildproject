import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { isHelperUid } from '../sim/helpers';
import { SFX } from './anim/sfxTuning';
import { sfx } from './sfx/sfx';
import type { GameEvent, RunState } from '../sim/types';
import type { CombatFx } from './CombatFx';
import { TEXT } from './layout';
import { UI_COLOR } from './theme';
import type { Tweener } from './anim/tween';
import type { GameAssets } from './assets';
import type { Actor } from './views/Actor';
import type { BattleView } from './views/BattleView';
import { DragonCutIn } from './views/DragonCutIn';
import { FamiliarCues } from './FamiliarCues';
import type { HudView } from './views/HudView';

const SHIELD_FLOAT_LIFT = 190;

/**
 * Helper events: the altar's log lines, helpers arriving at a fight, falling and leaving, and the dragons' own moves
 * (bite, fire breath, moon shield, the awakening cut-in). Other hits and heals use the unit cues.
 */
export class HelperCues {
  /** Full-screen; the scene puts it above everything. */
  readonly cutIn: DragonCutIn;
  /** Runs whose first craft of each dragon has been shown (`seed:helperId`). */
  private readonly awakened = new Set<string>();
  /** A dragon whose moon shield is being cast: the next TeamShielded is its. */
  private moonCaster: number | null = null;
  /** Familiars ride their heroes; their events are routed through here (FamiliarCues.ts). */
  private readonly familiars: FamiliarCues;

  constructor(
    private readonly content: Content,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly combat: CombatFx,
    assets: GameAssets,
    tweener: Tweener,
  ) {
    this.cutIn = new DragonCutIn(assets, tweener);
    this.familiars = new FamiliarCues(battle, hud, combat, assets, tweener);
  }

  private isDragon(helperId: string): boolean {
    return this.content.helpers.byId[helperId]?.tier === 'dragon';
  }

  /** True when the event was a helper's and has been shown. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    const { battle, hud } = this;
    if (await this.familiars.play(event, after)) return true;
    switch (event.type) {
      case 'HelperCrafted': {
        hud.log(t(event.stars > 1 ? 'log.helper_starred' : 'log.helper_crafted', { name: t(`helper.${event.helperId}.name`), stars: '★'.repeat(event.stars) }));
        const key = `${after.seed}:${event.helperId}`;
        if (event.stars === 1 && this.isDragon(event.helperId) && !this.awakened.has(key)) {
          this.awakened.add(key);
          await this.cutIn.play(event.helperId);
        }
        return true;
      }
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
      case 'HelperSpecial':
        await this.special(event, after);
        return true;
      case 'UnitAttacked': {
        // A dragon's single bite gets its own lunge; breath hits follow the breath already played (same swing).
        const dragon = battle.squad.dragonActor(event.source);
        if (!dragon || event.area) return false;
        await battle.squad.dragonMoves.bite(dragon, battle.actor(event.target));
        await this.combat.attack(event, after, false);
        return true;
      }
      case 'TeamShielded':
        if (this.moonCaster === null) return false;
        await this.moonShield(event, this.moonCaster);
        this.moonCaster = null;
        return true;
      default:
        return false;
    }
  }

  private async special(event: Extract<GameEvent, { type: 'HelperSpecial' }>, after: RunState): Promise<void> {
    const { battle } = this;
    const def = this.content.helpers.byId[event.helperId];
    const dragon = battle.squad.dragonActor(event.uid);
    if (this.isDragon(event.helperId)) this.hud.log(t('log.helper_special', { name: t(`helper.${event.helperId}.name`), skill: t(`dragon.special.${event.helperId}`) }));
    if (!def?.special || !dragon) return;
    const kinds = def.special.effects.map((e) => e.kind);
    if (kinds.includes('damage')) {
      const foes = after.enemies.map((e) => battle.actor(e.uid)).filter((a): a is Actor => a !== undefined && !a.dead);
      await battle.squad.dragonMoves.breath(dragon, foes, (amount) => battle.shake(amount));
      this.combat.beginSwing(event.uid);
    } else if (kinds.includes('shield')) {
      this.moonCaster = event.uid;
      await battle.squad.dragonMoves.castMoon(dragon);
    }
  }

  private async moonShield(event: Extract<GameEvent, { type: 'TeamShielded' }>, caster: number): Promise<void> {
    const { battle } = this;
    sfx(SFX.shield);
    for (const { uid, amount } of event.amounts) {
      const actor = battle.actor(uid);
      if (!actor || actor.dead) continue;
      actor.changeHp(0, amount);
      battle.squad.dragonMoves.moonDome(actor);
      battle.fx.float(`+${amount}`, actor.x, actor.y - SHIELD_FLOAT_LIFT, UI_COLOR.shield, TEXT.body);
    }
    const dragon = battle.squad.dragonActor(caster);
    if (dragon) await battle.squad.dragonMoves.endMoon(dragon);
  }
}

import { Sprite, type Container, type Texture } from 'pixi.js';
import { t } from '../app/i18n';
import type { GameEvent, RunState } from '../sim/types';
import { TUNING, prefersReducedMotion } from './anim/tuning';
import { arc, easeOut, type Tweener } from './anim/tween';
import type { GameAssets } from './assets';
import type { CombatFx } from './CombatFx';
import { TEXT } from './layout';
import { UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { HudView } from './views/HudView';

type Proc = Extract<GameEvent, { type: 'FamiliarProc' }>;
interface Spot { x: number; y: number }

/**
 * Familiar events: the altar's log lines, a familiar settling on its hero, and every proc shown on the host:
 * ember a streak along the hit and a burn on the target, dew a droplet to the healed ally (the heal that follows plays
 * here too), hawk a CRIT stamp and a feather burst.
 */
export class FamiliarCues {
  /** The dew heal announced by the last proc: the UnitHealed that follows is shown as the droplet landing. */
  private pendingHeal: { source: number; target: number; amount: number } | null = null;
  private readonly shots: Sprite[] = [];

  constructor(
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly combat: CombatFx,
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
  ) {}

  private name(id: string): string {
    return t(`helper.${id}.name`);
  }

  private hero(after: RunState, uid: number | null): string {
    const unit = uid === null ? undefined : after.team.find((u) => u.uid === uid);
    return unit ? t(`unit.${unit.unitId}.name`) : '';
  }

  /** True when the event was a familiar's and has been shown. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    switch (event.type) {
      case 'FamiliarCrafted':
        this.hud.log(t(event.stars > 1 ? 'log.familiar_starred' : 'log.familiar_crafted', { name: this.name(event.familiarId), hero: this.hero(after, event.uid), stars: '★'.repeat(event.stars) }));
        await this.settle(event.familiarId, after);
        return true;
      case 'FamiliarAttached':
        this.hud.log(t('log.familiar_attached', { name: this.name(event.familiarId), hero: this.hero(after, event.uid) }));
        await this.settle(event.familiarId, after);
        return true;
      case 'FamiliarDetached':
        this.hud.log(t('log.familiar_detached', { name: this.name(event.familiarId) }));
        this.battle.syncFamiliars(after);
        return true;
      case 'FamiliarProc':
        await this.proc(event);
        return true;
      case 'UnitHealed': {
        const heal = this.pendingHeal;
        if (!heal || heal.source !== event.source || heal.target !== event.target || heal.amount !== event.amount) return false;
        this.pendingHeal = null;
        this.landHeal(event.target, event.amount);
        return true;
      }
      default:
        return false;
    }
  }

  /** The familiar takes its perch with a small portal and its attack-frame hop. */
  private async settle(familiarId: string, after: RunState): Promise<void> {
    this.battle.syncFamiliars(after);
    const at = this.battle.perches.pointOf(familiarId, this.battle.fx);
    if (at) void this.battle.fx.play('fx_summon_portal', at.x, at.y, TUNING.helpers.portal.scale * TUNING.helpers.familiar.perch.scale * 2);
    await this.battle.perches.flash(familiarId);
  }

  private chest(uid: number): Spot | null {
    const actor = this.battle.actor(uid);
    if (!actor || actor.dead) return null;
    return { x: actor.x, y: actor.y - TUNING.helpers.familiar.chest };
  }

  private async proc(event: Proc): Promise<void> {
    const F = TUNING.helpers.familiar;
    const { fx, perches } = this.battle;
    const from = perches.pointOf(event.familiarId, fx);
    void perches.flash(event.familiarId);
    const color = F.colors[event.kind];
    if (event.kind === 'ember') {
      const target = event.targets[0];
      const to = target === undefined ? null : this.chest(target);
      if (!to) return;
      if (from) await this.fly(F.shot.frame, from, to, F.shot.scale, color);
      void fx.playFrames(this.assets.sequence(F.burn.prefix), to.x, to.y - F.burn.lift + F.chest, F.burn.scale, color, TUNING.fx.frame, this.assets.blendOf(`${F.burn.prefix}_0`));
      void fx.playFrames(this.assets.sequence(F.poisonPop.prefix), to.x, to.y - F.poisonPop.lift + F.chest, F.poisonPop.scale, UI_COLOR.heal, TUNING.fx.frame, this.assets.blendOf(`${F.poisonPop.prefix}_0`));
      if (event.amount > 0) fx.float(`+${event.amount}`, to.x + 40, to.y - 30, color, TEXT.small);
      return;
    }
    if (event.kind === 'dew') {
      const target = event.targets[0];
      const to = target === undefined ? null : this.chest(target);
      if (target === undefined || !to) return;
      this.pendingHeal = { source: event.hostUid, target, amount: event.amount };
      if (from) await this.fly(F.shot.drop, from, to, F.shot.dropScale, color);
      return;
    }
    await this.hawk(event, color);
  }

  private async hawk(event: Proc, color: number): Promise<void> {
    const F = TUNING.helpers.familiar;
    const { fx } = this.battle;
    const calm = prefersReducedMotion();
    for (const uid of event.targets) {
      const at = this.chest(uid);
      if (!at) continue;
      void fx.playFrames(this.assets.sequence(F.feathers.prefix), at.x, at.y - F.feathers.lift + F.chest, event.first ? F.feathers.scale : F.feathers.smallScale, color, TUNING.fx.frame, this.assets.blendOf(`${F.feathers.prefix}_0`));
    }
    const first = event.targets[0];
    const head = first === undefined ? null : this.combat.headOf(first);
    if (!head) return;
    if (event.first) {
      fx.float(t('float.crit'), head.x, head.y - F.stamp.lift, color, F.stamp.size, !calm);
      if (!calm) this.battle.shake(TUNING.shake.light);
    }
    if (event.amount > 0) fx.float(`+${event.amount}`, head.x + 50, head.y + 10, color, TEXT.small);
    await this.tweener.wait(event.first ? F.flash : F.flash / 2);
  }

  /** The heal number and bloom as the droplet lands (what the plain heal cue shows, tinted with the dew's colour). */
  private landHeal(uid: number, amount: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const head = this.combat.headOf(uid);
    actor.changeHp(amount);
    void this.battle.fx.play('fx_heal_bloom', actor.x, actor.y - TUNING.fx.bloomLift, TUNING.fx.bloomScale, TUNING.helpers.familiar.colors.dew);
    this.battle.fx.float(`+${amount}`, head.x, head.y, UI_COLOR.heal);
  }

  /** A sprite flown along a low arc from the familiar to a point, then gone. */
  private async fly(prefix: string, from: Spot, to: Spot, scale: number, tint: number): Promise<void> {
    const F = TUNING.helpers.familiar.shot;
    const frames: Texture[] = this.assets.sequence(prefix);
    const first = frames[0];
    if (!first) return;
    const sprite = this.shots.pop() ?? new Sprite();
    sprite.texture = first;
    sprite.anchor.set(0.5);
    sprite.scale.set(scale);
    sprite.tint = tint;
    sprite.blendMode = this.assets.blendOf(`${prefix}_0`);
    sprite.alpha = 1;
    const layer: Container = this.battle.fx;
    layer.addChild(sprite);
    await this.tweener.run(F.ms, (v) => {
      sprite.position.set(from.x + (to.x - from.x) * v, from.y + (to.y - from.y) * v - F.arc * arc(v));
      sprite.texture = frames[Math.min(frames.length - 1, Math.floor(v * frames.length))] as Texture;
    }, easeOut);
    layer.removeChild(sprite);
    this.shots.push(sprite);
  }
}

import { takeBlocked } from './cinder/blockedHits';
import { t } from '../app/i18n';
import type { GameEvent, RunState } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { FxKit } from './skillfx/kit';
import { SKILL_COLOR, UI_COLOR } from './theme';
import type { Actor } from './views/Actor';
import type { BattleView } from './views/BattleView';
import type { HudView } from './views/HudView';

const S = TUNING.strike;
const WHITE = 0xffffff;
const HIT_LIFT = 90;

/** Writes the number of a hit. A critical hit gets a bigger, gold, slammed-in number and a "CRIT!" above it. */
export function showDamage(battle: BattleView, head: { x: number; y: number }, event: Extract<GameEvent, { type: 'UnitAttacked' }>): void {
  // A plate swallowed it: the block is shown in place of a "0".
  if (event.side === 'team' && event.damage === 0 && takeBlocked(event.target)) return;
  const color = event.side === 'team' ? UI_COLOR.damage : UI_COLOR.warn;
  if (event.crit !== true) return battle.fx.float(String(event.damage), head.x, head.y, color);
  battle.fx.float(t('float.crit'), head.x, head.y - S.crit.labelLift, S.crit.labelColor, S.crit.label, true);
  battle.fx.float(String(event.damage), head.x, head.y, S.crit.numberColor, S.crit.number, true);
}

/** The sharper strike of a crit: a hard flash on the target and a short shake. Returns true when it was one. */
export function critImpact(battle: BattleView, target: Actor, event: Extract<GameEvent, { type: 'UnitAttacked' }>): boolean {
  if (event.crit !== true) return false;
  void battle.fx.play('fx_crit_flash', target.x, target.y - HIT_LIFT, S.crit.flashScale);
  if (!prefersReducedMotion()) void battle.fx.play('fx_crit_slash', target.x, target.y - HIT_LIFT, S.crit.slashScale);
  if (!prefersReducedMotion()) battle.shake(TUNING.shake.light);
  return true;
}

/** Bonus actions from speed: a streak of speed lines and a small word over the unit. */
export class StrikeCues {
  private readonly kit: FxKit;

  constructor(
    private readonly battle: BattleView,
    tweener: Tweener,
    private readonly hud: HudView,
  ) {
    this.kit = new FxKit(battle, tweener);
  }

  async extra(event: Extract<GameEvent, { type: 'ExtraAction' }>, after: RunState): Promise<void> {
    const actor = this.battle.actor(event.uid);
    const unit = after.team.find((u) => u.uid === event.uid);
    if (unit) this.hud.log(t('log.extra_action', { unit: t(`unit.${unit.unitId}.name`) }));
    if (!actor) return;
    const { lines, speed, length, spread, label, lean } = S.extra;
    this.battle.fx.float(t('float.extra'), actor.x, actor.y - S.extra.lift, SKILL_COLOR.team, label);
    if (prefersReducedMotion()) return;
    for (let i = 0; i < lines; i++) {
      const y = actor.y - spread * (i + 1);
      this.kit.parts.emit({ x: actor.x - actor.facing * length * 0.4, y, vx: actor.facing * speed, vy: 0, life: S.extra.time, size: length, endSize: length * 0.6, color: i % 2 === 0 ? WHITE : SKILL_COLOR.team, shape: 'streak', add: true });
    }
    this.kit.flashActor(actor, SKILL_COLOR.team, S.extra.time);
    await this.kit.moveBody(actor, actor.facing * lean, 0, S.extra.time / 2);
    await this.kit.moveBody(actor, 0, 0, S.extra.time / 2);
  }
}

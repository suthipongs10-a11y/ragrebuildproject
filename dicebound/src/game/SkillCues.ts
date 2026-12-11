import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import { easeOut, type Tweener } from './anim/tween';
import { TEXT } from './layout';
import { FxKit } from './skillfx/kit';
import { SKILL_FX } from './skillfx';
import type { CastCtx, SkillCastEvent, SkillFxDef } from './skillfx/types';
import { classSkillOf, skillName } from './skillText';
import { critImpact, showDamage } from './StrikeCues';
import { SKILL_COLOR, UI_COLOR } from './theme';
import type { Actor } from './views/Actor';
import { DIM_Z, type BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';
import { SkillBanner } from './views/SkillBanner';
import { SkillCallout } from './views/SkillCallout';
import { LAYOUT } from './layout';
import { SFX } from './anim/sfxTuning';
import { castSound, impactSounds } from './sfx/combatSounds';
import { sfx } from './sfx/sfx';

const S = TUNING.skill;
const HEAD_OFFSET = 150;
const BOSS_HEAD_OFFSET = 300;
const WHITE = 0xffffff;
const SEED_MUL = 7919;
const COUNT_CAP = 2;
/** Events that end the cast the plain-hit visuals were replaced for. */
const ENDS_CAST = new Set(['RoundStarted', 'BossWindup', 'BossSpecial', 'WaveSpawned', 'GateFightStarted', 'WaveCleared', 'UnitRecruited']);

interface Active {
  c: CastCtx;
  def: SkillFxDef | undefined;
}

/** Everything the battle shows for skills: gauge, cast moment, per-skill effects, taunt, level-ups. */
export class SkillCues {
  private readonly kit: FxKit;
  private readonly callouts: SkillCallout;
  private readonly banner: SkillBanner;
  private cur: Active | null = null;
  private dimToken = 0;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string) => void,
  ) {
    this.kit = new FxKit(battle, tweener);
    this.callouts = new SkillCallout(battle.fx, tweener);
    this.banner = new SkillBanner(tweener, LAYOUT.board.size / 2);
    board.fx.addChild(this.banner);
  }

  /** A batch of events is over: the next action starts fresh. */
  endBatch(): void {
    this.cur = null;
    this.dimToken++;
    this.battle.dim.visible = false;
    this.battle.dim.alpha = 0;
  }

  /** Returns true when the event was played here, false to let the usual playback handle it. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    if (ENDS_CAST.has(event.type)) {
      this.cur = null;
      this.battle.closeInfo();
      return false;
    }
    switch (event.type) {
      case 'UnitCharge':
        this.battle.actor(event.uid)?.setCharge(event.charge, event.max, true);
        return true;
      case 'SkillCast':
        await this.cast(event);
        return true;
      case 'TauntApplied': {
        const actor = this.battle.actor(event.uid);
        actor?.setTaunt(event.attacks);
        if (actor) this.battle.fx.float(t('float.taunt'), actor.x, actor.y - this.headOffset(event.uid), 0xff9a5a, TEXT.title);
        return true;
      }
      case 'SkillLevelUp':
        await this.levelUp(event, after);
        return true;
      default:
        return this.effect(event);
    }
  }

  private headOffset(uid: number): number {
    const id = this.battle.monsterIdOf(uid);
    return id !== undefined && this.content.monsters[id]?.traits.includes('boss') ? BOSS_HEAD_OFFSET : HEAD_OFFSET;
  }

  private actorsOf(uids: number[], enemy: boolean): Actor[] {
    return uids.flatMap((uid) => {
      const actor = this.battle.actor(uid);
      return actor && (this.battle.monsterIdOf(uid) !== undefined) === enemy ? [actor] : [];
    });
  }

  private makeCtx(event: SkillCastEvent, caster: Actor): CastCtx {
    const size = (1 + (event.level - 1) * S.cast.levelScale) * S.cast.tierScale[event.tier];
    let seed = event.source * SEED_MUL + event.level;
    const casterIsEnemy = event.side === 'enemy';
    return {
      kit: this.kit,
      event,
      caster,
      foes: this.actorsOf(event.targets, !casterIsEnemy),
      friends: this.actorsOf(event.targets, casterIsEnemy),
      dir: casterIsEnemy ? -1 : 1,
      size,
      color: event.tier === 'normal' ? SKILL_COLOR[event.side === 'team' ? 'team' : 'enemy'] : SKILL_COLOR[event.tier],
      hits: new Map(),
      wave: { x: 0, live: false },
      n: (base) => Math.min(Math.round(base * size), base * COUNT_CAP),
      rand: () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      },
    };
  }

  private async cast(event: SkillCastEvent): Promise<void> {
    const caster = this.battle.actor(event.source);
    this.cur = null;
    if (!caster) return;
    this.battle.closeInfo();
    const c = this.makeCtx(event, caster);
    const def = SKILL_FX[event.skillId];
    const calm = prefersReducedMotion();
    this.hud.log(t('log.skill_cast', { name: this.nameOf(event), skill: skillName(event.skillId) }));
    sfx(castSound(this.content, event.skillId, event.side).cast);
    if (event.tier !== 'normal') sfx(SFX.tierSting[event.tier]);
    void this.callout(c);
    this.kit.flashActor(caster, WHITE, S.cast.flash);
    if (calm) return;
    this.cur = { c, def };
    if (event.side === 'team') this.dim(caster);
    if (def?.step !== false) void this.step(caster);
    if (def) await def.windup(c);
  }

  private nameOf(event: SkillCastEvent): string {
    if (event.side === 'team') {
      const unitId = this.battle.unitIdOf(event.source);
      return unitId ? t(`unit.${unitId}.name`) : '';
    }
    const id = this.battle.monsterIdOf(event.source);
    return id ? t(`monster.${id}.name`) : '';
  }

  private async step(caster: Actor): Promise<void> {
    const { step, stepIn, stepOut } = S.cast;
    await this.tweener.run(stepIn, (v) => {
      caster.body.x = caster.facing * step * v;
    }, easeOut);
    await this.tweener.run(stepOut, (v) => {
      caster.body.x = caster.facing * step * (1 - v);
    });
  }

  private dim(caster: Actor): void {
    const { alpha, in: fadeIn, hold, out } = S.cast.dim;
    const { dim } = this.battle;
    const token = ++this.dimToken;
    const home = caster.zIndex;
    dim.visible = true;
    caster.zIndex = DIM_Z + 1;
    void this.tweener.run(fadeIn, (v) => {
      if (token === this.dimToken) dim.alpha = alpha * v;
    }, easeOut)
      .then(() => this.tweener.wait(hold))
      .then(() => this.tweener.run(out, (v) => {
        if (token === this.dimToken) dim.alpha = alpha * (1 - v);
      }))
      .then(() => {
        if (caster.zIndex === DIM_Z + 1) caster.zIndex = home;
        if (token === this.dimToken) dim.visible = false;
      });
  }

  private async callout(c: CastCtx): Promise<void> {
    const { callout, tierSparks } = S.cast;
    const { event, caster } = c;
    const team = event.side === 'team';
    const size = event.tier !== 'normal' ? callout[event.tier] : team ? callout.team : callout.enemy;
    const color = event.tier === 'normal' ? c.color : event.tier === 'mythic' ? 0xff5566 : SKILL_COLOR.legendary;
    const x = Math.max(callout.margin, Math.min(LAYOUT.battle.width - callout.margin, caster.x));
    // SkillCallout stacks it into the first free vertical slot when casts come close together.
    const y = caster.y - this.headOffset(event.source) - callout.lift;
    if (event.tier !== 'normal' && !prefersReducedMotion()) {
      for (let i = 0; i < tierSparks[event.tier]; i++) {
        const angle = (i / tierSparks[event.tier]) * Math.PI * 2;
        this.kit.parts.emit({ x, y, vx: Math.cos(angle) * tierSparks.radius * 2, vy: Math.sin(angle) * tierSparks.radius * 1.2, life: 520, size: 30, endSize: 8, color, shape: 'spark' });
      }
    }
    await this.callouts.show(skillName(event.skillId), x, y, { size, color, accent: event.tier === 'normal' ? null : color, stroke: callout.stroke });
  }

  /** The effect events that follow a cast: its own visuals in place of the plain hit. */
  private async effect(event: GameEvent): Promise<boolean> {
    const cur = this.cur;
    if (!cur?.def) return false;
    const { c, def } = cur;
    const { battle } = this;
    switch (event.type) {
      case 'UnitAttacked': {
        if (event.source !== c.event.source || event.side !== c.event.side) {
          this.cur = null;
          return false;
        }
        const target = battle.actor(event.target);
        if (!target) return true;
        await def.hit?.(c, target, event);
        c.hits.set(event.target, (c.hits.get(event.target) ?? 0) + 1);
        for (const id of impactSounds(event, castSound(this.content, c.event.skillId, c.event.side).hit)) sfx(id);
        target.hurt();
        target.changeHp(-event.damage, -event.absorbed);
        const head = { x: target.x, y: target.y - this.headOffset(event.target) };
        if (event.absorbed > 0) battle.fx.float(t('float.shield'), head.x, head.y - 30, UI_COLOR.shield, TEXT.small);
        showDamage(battle, head, event);
        critImpact(battle, target, event);
        await this.tweener.wait(def.hitGap ?? S.cast.hitGap);
        return true;
      }
      case 'UnitHealed':
      case 'EnemyHealed': {
        if (event.source !== c.event.source) return false;
        const target = battle.actor(event.target);
        if (!target) return true;
        target.changeHp(event.amount);
        sfx(SFX.heal, event.type === 'EnemyHealed' ? { rate: SFX.enemyHealRate } : undefined);
        if (def.heal) def.heal(c, target, event.amount);
        else void battle.fx.play('fx_heal_bloom', target.x, target.y - TUNING.fx.bloomLift, TUNING.fx.bloomScale);
        battle.fx.float(`+${event.amount}`, target.x, target.y - this.headOffset(event.target), UI_COLOR.heal);
        await this.tweener.wait(S.cast.healGap);
        return true;
      }
      case 'TeamShielded': {
        if (c.event.side !== 'team') return false;
        sfx(SFX.shield);
        for (const { uid, amount } of event.amounts) {
          const actor = battle.actor(uid);
          if (!actor || actor.dead) continue;
          actor.changeHp(0, amount);
          battle.fx.float(`+${amount}`, actor.x, actor.y - this.headOffset(uid) - 40, UI_COLOR.shield, TEXT.body);
          if (def.shield) def.shield(c, actor);
          else void battle.fx.play('fx_shield_bubble', actor.x, actor.y - 90, 1.1);
        }
        await this.tweener.wait(S.cast.shieldHold);
        return true;
      }
      case 'EnemyEnraged': {
        const actor = battle.actor(event.uid);
        const id = battle.monsterIdOf(event.uid);
        this.hud.log(t('log.enraged', { name: id ? t(`monster.${id}.name`) : '' }));
        actor?.setBasePose('enraged');
        sfx(SFX.enrage);
        if (actor) def.enrage?.(c, actor);
        await this.tweener.wait(TUNING.fx.frame * 3);
        return true;
      }
      case 'PoisonApplied': {
        const actor = battle.actor(event.uid);
        if (actor && def.poison) {
          def.poison(c, actor);
          sfx(SFX.status.poison);
        }
        return false;
      }
      default:
        return false;
    }
  }

  private async levelUp(event: Extract<GameEvent, { type: 'SkillLevelUp' }>, after: RunState): Promise<void> {
    const def = classSkillOf(this.content, after, event.unitId);
    const skill = def ? skillName(def.id) : '';
    const unit = t(`unit.${event.unitId}.name`);
    const level = t('skill.up_level', { n: event.level });
    this.hud.log(t('log.skill_up', { unit, skill, level: event.level }));
    this.cue('level_up');
    const calm = prefersReducedMotion();
    for (const member of after.team) {
      const actor = member.unitId === event.unitId ? this.battle.actor(member.uid) : undefined;
      if (!actor || actor.dead) continue;
      this.kit.flashActor(actor, SKILL_COLOR.legendary, TUNING.skill.levelUp.flash);
      this.battle.fx.float(level, actor.x, actor.y - HEAD_OFFSET - 20, SKILL_COLOR.legendary, TEXT.title);
      if (!calm) void this.battle.fx.play('fx_level_up_beam', actor.x, actor.y - 100, S.levelUp.beamScale, SKILL_COLOR.legendary);
    }
    void this.banner.play(unit, skill, level);
    await this.tweener.wait(S.levelUp.wait);
  }
}

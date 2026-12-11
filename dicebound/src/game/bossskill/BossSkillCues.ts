import { CanvasTextMetrics, TextStyle } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { GameEvent, RunState } from '../../sim/types';
import { BOSS_SKILL_TUNING as T } from '../anim/bossSkillTuning';
import type { Tweener } from '../anim/tween';
import type { CombatFx } from '../CombatFx';
import { BOSS_WINDUP } from '../hitTable';
import { TUNING } from '../anim/tuning';
import { LAYOUT, TEXT } from '../layout';
import { FxKit } from '../skillfx/kit';
import { FONT_FAMILY, UI_COLOR } from '../theme';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';
import type { HudView } from '../views/HudView';
import { WindIndicator } from '../views/WindIndicator';
import { hexLook } from './hexLook';
import { coinLook, diceLook, wheelLook } from './luckLooks';
import type { LookCtx } from './stage';
import { columnLook, grinderLook, infernoLook, rockfallLook } from './strikeLooks';
import { TargetMarks } from './TargetMarks';
import { SFX } from '../anim/sfxTuning';
import { sfx } from '../sfx/sfx';

/** The look of each signature move as it lands, by signature id; dice, coin and wheel show their luck on BossRolled. */
const CAST_LOOKS: Record<string, (c: LookCtx) => Promise<void>> = {
  rockfall: rockfallLook,
  lightning_column: columnLook,
  gear_grinder: grinderLook,
  inferno_breath: infernoLook,
  hex_cauldron: hexLook,
};

const NAME_STYLE = new TextStyle({ fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: T.windup.nameSize });

/** The move's name pops over the boss, nudged in so a long name (or a long translation) stays on the stage. */
function nameX(text: string, x: number): number {
  const half = (CanvasTextMetrics.measureText(text, NAME_STYLE).width * TUNING.landing.float.overshoot) / 2;
  const right = LAYOUT.battle.width - T.windup.nameMargin - half;
  return Math.max(T.windup.nameMargin + half, Math.min(x, right));
}

/** Events that end a fight: any marks still up come down. */
const FIGHT_OVER = new Set(['GateFightEnded', 'WaveCleared', 'TeamWiped', 'HeartLost']);

/**
 * Boss signature moves (docs/BOSS_SKILLS.md): the wind-up names the move over the boss and marks the heroes it will
 * strike; the move plays its own look, then its hits follow as plain area hits (CombatFx, hitTable BOSS_SPECIAL).
 * Bosses without a signature keep the shared special, only their wind-up gets their own effect (BOSS_WINDUP).
 */
export class BossSkillCues {
  private batch: GameEvent[] = [];
  private readonly marks: TargetMarks;
  private readonly kit: FxKit;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly combat: CombatFx,
  ) {
    // The wind plate sits over the battle's top-left corner, where the back row's reticles would rise.
    this.marks = new TargetMarks(battle, tweener, () => hud.children.filter((child) => child instanceof WindIndicator));
    this.kit = new FxKit(battle, tweener);
  }

  /** The batch about to play: a move's look reads the hits that follow it to know whom it reaches. */
  begin(events: GameEvent[]): void {
    this.batch = events;
  }

  /** Returns true when the event was played here. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    if (FIGHT_OVER.has(event.type)) this.marks.clearAll();
    switch (event.type) {
      case 'BossWindup':
        if (event.move === undefined) {
          this.ownWindup(event.uid);
          return false;
        }
        await this.windup(event);
        return true;
      case 'BossSpecial':
        if (event.move === undefined) return false;
        await this.cast(event, after);
        return true;
      case 'BossRolled':
        await this.rolled(event, after);
        return true;
      case 'UnitDied':
        if (event.side === 'enemy') this.marks.clear(event.uid);
        return false;
      default:
        return false;
    }
  }

  private name(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  /** A boss with the shared special still winds up in its own colours (Brannoch's plates, Kaldrith's sun...). */
  private ownWindup(uid: number): void {
    const look = BOSS_WINDUP[this.battle.monsterIdOf(uid) ?? ''];
    const actor = this.battle.actor(uid);
    if (look && actor) void this.battle.fx.play(look.fx, actor.x + look.dx, actor.y + look.dy, look.scale);
  }

  private async windup(event: Extract<GameEvent, { type: 'BossWindup' }>): Promise<void> {
    const actor = this.battle.actor(event.uid);
    const move = t(`signature.${event.move ?? ''}.name`);
    actor?.setPose('windup');
    sfx(SFX.windup);
    const head = this.combat.headOf(event.uid);
    this.battle.fx.float(t('float.warning'), head.x, head.y, UI_COLOR.warn, TEXT.big);
    this.battle.fx.float(move, nameX(move, head.x), head.y - T.windup.nameLift, UI_COLOR.gold, T.windup.nameSize, true);
    this.hud.log(t('log.windup', { name: this.name(event.uid), skill: move }));
    if (event.targets && event.targets.length > 0) this.marks.show(event.uid, event.targets);
    await this.tweener.wait(T.windup.hold);
  }

  /** The heroes (front first) the events after `from` touch: hits by the boss, or poison it lays. */
  private reached(from: GameEvent, uid: number, after: RunState): Actor[] {
    const start = this.batch.indexOf(from);
    const uids: number[] = [];
    for (const event of this.batch.slice(start + 1)) {
      if (event.type === 'RoundStarted' || event.type === 'BossSpecial') break;
      if (event.type === 'UnitAttacked' && event.side === 'enemy' && event.source === uid && !uids.includes(event.target)) uids.push(event.target);
      if (event.type === 'PoisonApplied' && !uids.includes(event.uid)) uids.push(event.uid);
    }
    // Marked heroes that fell before the move still get their boulder, landing on the empty spot.
    for (const mark of this.marks.targets(uid)) if (!uids.includes(mark)) uids.push(mark);
    const actors = uids.map((target) => this.battle.actor(target)).filter((a): a is Actor => a !== undefined);
    // A move that touches nobody directly (the wheel's curse) is shown on the whole team.
    const reach = actors.length > 0 ? actors : after.team.map((u) => this.battle.actor(u.uid)).filter((a): a is Actor => a !== undefined && !a.dead);
    // The team stands on the left: the front hero is the one furthest right.
    return reach.sort((a, b) => b.x - a.x);
  }

  private ctx(uid: number, targets: Actor[]): LookCtx | null {
    const boss = this.battle.actor(uid);
    if (!boss) return null;
    return { content: this.content, battle: this.battle, tweener: this.tweener, kit: this.kit, hud: this.hud, boss, bossUid: uid, targets };
  }

  private async cast(event: Extract<GameEvent, { type: 'BossSpecial' }>, after: RunState): Promise<void> {
    const move = event.move ?? '';
    this.hud.log(t('log.special', { name: this.name(event.uid), skill: t(`signature.${move}.name`) }));
    const c = this.ctx(event.uid, this.reached(event, event.uid, after));
    this.marks.clear(event.uid);
    const look = CAST_LOOKS[move];
    if (c && look) await look(c);
    else if (c) await c.boss.attack('special', undefined, () => sfx(SFX.signature.heave, { gain: SFX.layerGain }));
    // The hits that follow belong to the move just shown: no swing of their own.
    this.combat.beginSwing(event.uid);
  }

  private async rolled(event: Extract<GameEvent, { type: 'BossRolled' }>, after: RunState): Promise<void> {
    const c = this.ctx(event.uid, this.reached(event, event.uid, after));
    const name = this.name(event.uid);
    if (event.outcome === 'heads' || event.outcome === 'tails') {
      this.hud.log(t(event.outcome === 'heads' ? 'log.boss_coin_heads' : 'log.boss_coin_tails', { name }));
      if (c) await coinLook(c, event.outcome === 'heads');
    } else if (event.outcome !== undefined) {
      this.hud.log(t(event.outcome === 'sun' ? 'log.boss_wheel_sun' : 'log.boss_wheel_skull', { name }));
      const sig = this.content.monsters[this.battle.monsterIdOf(event.uid) ?? '']?.signature?.move;
      const segments = sig?.kind === 'wheel' ? sig.segments : [];
      if (c) await wheelLook(c, segments, event.faces[0] ?? 0, event.outcome);
    } else {
      this.hud.log(t('log.boss_dice', { name, pips: event.faces.join(' + ') }));
      if (c) await diceLook(c, event.faces);
    }
    this.combat.beginSwing(event.uid);
  }
}

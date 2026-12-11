import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { BOSS_HIT, BOSS_SPECIAL, DEFAULT_HIT, DEFAULT_SPECIAL, ROLE_HIT, UNIT_HIT, type HitFx } from './hitTable';
import { TEXT } from './layout';
import { critImpact, showDamage } from './StrikeCues';
import { UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { Actor } from './views/Actor';
import { shotColor } from './views/DuelMoves';
import { duelKindOf, type DuelKind } from './duelMode';
import { SFX, type AttackSound } from './anim/sfxTuning';
import { attackSound, bossSpecialSound, impactSounds } from './sfx/combatSounds';
import { sfx } from './sfx/sfx';

const HEAD_OFFSET = 150;
const BOSS_HEAD_OFFSET = 300;
const HIT_LIFT = 90;

/** Attacks and boss specials: picks the effect from hitTable and plays swing, impact and numbers. */
export class CombatFx {
  /** The attacker whose swing the current run of area hits belongs to. */
  private areaSource = -1;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
  ) {}

  /** Called when a batch of events ends. */
  /** Waits until every duelling fighter is back in its slot (before any cue that reads positions). */
  settle(): Promise<void> {
    return this.battle.duel.settle();
  }

  endBatch(): void {
    this.areaSource = -1;
  }

  headOf(uid: number): { x: number; y: number } {
    const actor = this.battle.actor(uid);
    if (!actor) return { x: 0, y: 0 };
    const id = this.battle.monsterIdOf(uid);
    const tall = id !== undefined && this.content.monsters[id]?.traits.includes('boss');
    return { x: actor.x, y: actor.y - (tall ? BOSS_HEAD_OFFSET : HEAD_OFFSET) };
  }

  async bossSpecial(event: Extract<GameEvent, { type: 'BossSpecial' }>): Promise<void> {
    const actor = this.battle.actor(event.uid);
    if (actor) {
      const { cast } = this.specialOf(event.uid);
      const sound = bossSpecialSound(this.battle.monsterIdOf(event.uid));
      await actor.attack('special', TUNING.attack, () => sfx(SFX.monster.boss.voice, { gain: SFX.layerGain }));
      void this.battle.fx.play(cast.fx, actor.x + cast.dx, actor.y + cast.dy, cast.scale);
      sfx(sound.cast);
      this.battle.shake(TUNING.shake.heavy);
      await this.tweener.wait(TUNING.hurt.hitStop);
    }
    // The hits that follow belong to this one swing.
    this.areaSource = event.uid;
  }

  private specialOf(uid: number) {
    return BOSS_SPECIAL[this.battle.monsterIdOf(uid) ?? ''] ?? DEFAULT_SPECIAL;
  }

  private hitFor(event: Extract<GameEvent, { type: 'UnitAttacked' }>, after: RunState): { hit: HitFx; fx: string; scale: number } {
    let hit: HitFx;
    if (event.side === 'team') {
      const unit = after.team.find((u) => u.uid === event.source);
      const def = unit ? this.content.units[unit.unitId] : undefined;
      hit = (def && UNIT_HIT[def.id]) ?? ROLE_HIT[def?.role ?? 'melee'] ?? DEFAULT_HIT;
    } else if (event.area) hit = this.specialOf(event.source).hit;
    else hit = BOSS_HIT[this.battle.monsterIdOf(event.source) ?? ''] ?? DEFAULT_HIT;
    const crit = event.side === 'team' && after.turnState.crit ? hit.crit : undefined;
    return { hit, fx: crit?.fx ?? hit.fx, scale: crit?.scale ?? hit.scale };
  }

  /** The area hits that follow belong to a swing already played (a dragon's breath): no wind-up for them. */
  beginSwing(uid: number): void {
    this.areaSource = uid;
  }

  /** `swing` false: the attacker's move was already played by its own cue (a dragon's bite). */
  async attack(event: Extract<GameEvent, { type: 'UnitAttacked' }>, after: RunState, swing = true): Promise<void> {
    const { battle, tweener } = this;
    const source = battle.actor(event.source);
    const target = battle.actor(event.target);
    // One swing can hit several targets: only the first hit plays the wind-up.
    const sameSwing = event.area && this.areaSource === event.source;
    const duel = battle.duelOn && !event.area && swing && !sameSwing && source !== undefined && target !== undefined && !target.dead;
    const kind = duel ? this.duelKind(event, after) : 'none';
    const sound = this.soundOf(event, after, sameSwing || !swing);
    if (source && !sameSwing && swing) await this.swing(source, target, kind, event, after, sound);
    this.areaSource = event.area ? event.source : -1;
    if (!target) return;
    const head = this.headOf(event.target);
    const { hit, fx, scale } = this.hitFor(event, after);
    void battle.fx.play(fx, target.x, target.y - HIT_LIFT, scale);
    // The blow is heard on the frame it lands: the hit flash, the knock-back and the number all start here.
    for (const id of impactSounds(event, sound.impact)) sfx(id);
    target.hurt(duel);
    if (source && (kind === 'melee' || kind === 'flyer')) battle.duel.back(source, kind === 'flyer');
    target.changeHp(-event.damage, -event.absorbed);
    if (event.absorbed > 0) battle.fx.float(t('float.shield'), head.x, head.y - 30, UI_COLOR.shield, TEXT.small);
    showDamage(battle, head, event);
    if (critImpact(battle, target, event)) await tweener.wait(TUNING.hurt.hitStop);
    else if (duel) await tweener.wait(TUNING.duel.hit.hitStop);
    else if (after.turnState.crit && event.side === 'team') battle.shake(TUNING.shake.light);
    if (!sameSwing) await tweener.wait(duel && kind !== 'none' ? TUNING.duel.strike.stagger : TUNING.attack.stagger);
    else if (hit.stagger) await tweener.wait(TUNING.attack.areaStagger);
  }

  private duelKind(event: Extract<GameEvent, { type: 'UnitAttacked' }>, after: RunState): DuelKind {
    const unit = event.side === 'team' ? after.team.find((u) => u.uid === event.source) : undefined;
    return duelKindOf(this.content, unit?.unitId, event.side === 'team' ? undefined : this.battle.monsterIdOf(event.source));
  }

  /**
   * The sounds of this hit. A hit that follows a swing already shown (the rest of an area attack, a boss special, a
   * dragon's breath) lands with the special's or the area's own impact.
   */
  private soundOf(event: Extract<GameEvent, { type: 'UnitAttacked' }>, after: RunState, followUp: boolean): AttackSound {
    const own = attackSound(this.content, after, event, this.battle.monsterIdOf(event.source));
    if (!followUp || !event.area) return own;
    const special = event.side === 'enemy' && this.content.monsters[this.battle.monsterIdOf(event.source) ?? '']?.traits.includes('boss');
    return { impact: special ? bossSpecialSound(this.battle.monsterIdOf(event.source)).hit : own.impact };
  }

  /** The attacker's move up to the moment of impact: a run in, a shot from its slot, or the standing lunge. */
  private async swing(source: Actor, target: Actor | undefined, kind: DuelKind, event: Extract<GameEvent, { type: 'UnitAttacked' }>, after: RunState, sound: AttackSound): Promise<void> {
    const { battle } = this;
    // The swing's whoosh (or the spell / shot leaving) as the lunge starts; a voice under it.
    const lunge = (): void => {
      sfx(sound.swing ?? sound.launch);
      sfx(sound.voice, { gain: SFX.layerGain });
    };
    if (!target || kind === 'none') return source.attack('attack', TUNING.attack, lunge);
    if (kind === 'ranged') {
      await source.attack('attack', TUNING.duel.ranged);
      const unit = after.team.find((u) => u.uid === event.source);
      // The shot leaves now and is heard landing with the hit.
      sfx(sound.launch ?? sound.swing);
      await battle.duel.shoot(source, target, unit?.unitId === 'archer', shotColor(unit?.unitId));
      return;
    }
    const big = this.battle.monsterIdOf(event.target) !== undefined && this.content.monsters[this.battle.monsterIdOf(event.target) ?? '']?.traits.includes('boss') === true;
    // A flyer's swoop is heard as it leaves its perch.
    if (kind === 'flyer') sfx(sound.launch);
    await battle.duel.runIn(source, target, kind === 'flyer', big);
    await source.attack('attack', TUNING.duel.strike, () => {
      if (kind !== 'flyer') sfx(sound.swing ?? sound.launch);
      sfx(sound.voice, { gain: SFX.layerGain });
    });
  }
}

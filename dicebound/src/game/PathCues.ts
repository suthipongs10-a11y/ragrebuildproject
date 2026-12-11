import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { PathEvent } from '../sim/pathTypes';
import type { GameEvent, RunState } from '../sim/types';
import { knackArt, pathColor, type KnackKind } from './anim/pathArt';
import { PATH_TUNING } from './anim/pathTuning';
import { prefersReducedMotion } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { pathName, tierText } from './pathText';
import { FxKit } from './skillfx/kit';
import { UltimateCues } from './UltimateCues';
import { LAYOUT } from './layout';
import { SKILL_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';
import { markOf, PathBoard } from './views/PathBoard';
import { SkillBanner } from './views/SkillBanner';
import { SFX } from './anim/sfxTuning';
import { sfx } from './sfx/sfx';

const Q = PATH_TUNING.cue;
const HEAD = 150;
const BOSS_HEAD = 300;
const MID = 90;
const EMBER = 0xff9a3c;
const NUMBER = 0xffb066;
const LEAP_TIME = 260;
const LEAP_WIDTH = 10;
const SKIP_HOLD = 320;
const VIGIL_HOLD = 700;
const EMBERS = 4;
const WHITE = 0xffffff;
/** Traits whose procs wear a drawn cue of their own, by trait id. */
const TRAIT_KNACK: Partial<Record<string, KnackKind>> = { the_sixth_pip: 'fated', crosswind: 'crosswind' };

type Of<K extends PathEvent['type']> = Extract<PathEvent, { type: K }>;

/**
 * Everything the skill paths show besides the choice screen: the awaken flash, tier banners, the hero emblems and
 * ultimate pips, the ultimate itself, status icons and the small pops of traits, synergies, burns and brands.
 * Reads events and the state only; no number is worked out here.
 */
export class PathCues {
  readonly ultimate: UltimateCues;
  readonly board: PathBoard;
  private readonly kit: FxKit;
  private readonly banner: SkillBanner;
  private unlocks = 0;
  private clock = 0;
  private readonly lastTrait = new Map<string, number>();

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    boardView: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string, rate?: number) => void,
  ) {
    this.ultimate = new UltimateCues(content, tweener, battle, hud);
    this.board = new PathBoard(content, tweener, battle);
    this.kit = new FxKit(battle, tweener);
    this.banner = new SkillBanner(tweener, LAYOUT.board.size / 2);
    boardView.fx.addChild(this.banner);
  }

  update(deltaMs: number): void {
    this.clock += deltaMs;
    this.board.update(deltaMs);
  }

  /** A batch of events is over. */
  endBatch(): void {
    this.unlocks = 0;
  }

  sync(state: RunState): void {
    this.board.sync(state);
  }

  private head(uid: number): number {
    const id = this.battle.monsterIdOf(uid);
    return id !== undefined && this.content.monsters[id]?.traits.includes('boss') ? BOSS_HEAD : HEAD;
  }

  /** A short word or number over a fighter's head; above its status icons when it wears some. */
  private pop(uid: number, text: string, color: number, size: number = Q.size): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const row = this.board.row(uid);
    const top = row && row.count > 0 ? row.top - PATH_TUNING.status.floatLift : -this.head(uid) - Q.lift;
    this.battle.fx.float(text, actor.x, actor.y + top, color, size);
  }

  private heroName(after: RunState, uid: number): string {
    const unit = after.team.find((u) => u.uid === uid);
    return unit ? t(`unit.${unit.unitId}.name`) : '';
  }

  /** True when the event was a path event and has been shown. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    if (!this.content.paths.enabled) return false;
    switch (event.type) {
      case 'GateFightStarted':
      case 'WaveSpawned':
        this.ultimate.newFight();
        return false;
      case 'PathOffered':
        this.hud.log(t(event.second ? 'path.choose.second.title' : 'path.choose.title', { class: t(`unit.${event.unitId}.name`) }));
        return true;
      case 'PathChosen':
        if (event.second) this.hud.log(t('log.path_learned', { unit: t(`unit.${event.unitId}.name`), path: pathName(event.pathId) }));
        else await this.chosen(event);
        return true;
      case 'PathSwitched':
        this.hud.log(t('log.path_switched', { unit: t(`unit.${event.classId}.name`), path: pathName(event.to) }));
        this.board.sync(after);
        return true;
      case 'PathTierUnlocked':
        await this.unlocked(event);
        return true;
      case 'UltGaugeChanged':
        this.gauge(event);
        return true;
      case 'UltimateFired':
        await this.ultimate.fire(event, after);
        return true;
      case 'PathStatusApplied':
        this.applied(event);
        return true;
      case 'PathStatusExpired':
        this.board.row(event.uid)?.set(markOf(event.status), false, true);
        return true;
      case 'PoisonBloomed': // Bramble's Bloom: the burn drop plus its own flower burst.
        this.burned(event.uid, event.damage);
        sfx(SFX.status.bloom);
        this.knack('bloom', event.uid, event.uid, 'pathfloat.bloom');
        return true;
      case 'PathStatusTicked':
      case 'EnemyBurned':
        sfx(SFX.status.burn);
        this.burned(event.uid, event.damage);
        return true;
      case 'Intercepted':
        sfx(SFX.status.intercept);
        this.knack('intercept', event.uid, event.uid, 'pathfloat.intercept');
        return true;
      case 'PathCounter':
        this.counter(event);
        return true;
      case 'ThornsDamage': // Only a hero wearing the Thornoath status gets the cue; the damage itself is shown elsewhere.
        if (this.board.row(event.source)?.has('thorns')) this.knack('thorns', event.target, event.target, 'status.thorns.name');
        return false;
      case 'BrandInverted':
        this.inverted(event);
        return true;
      case 'FrozenSkipped':
        sfx(SFX.status.freeze);
        this.pop(event.uid, t('pathfloat.skip'), PATH_TUNING.statusColor.frozen, Q.bigSize);
        await this.tweener.wait(SKIP_HOLD);
        return true;
      case 'ChargeDrained':
        sfx(SFX.status.drain);
        this.pop(event.uid, t('pathfloat.drain', { n: event.before - event.after }), PATH_TUNING.statusColor.chill);
        return true;
      case 'VigilCast':
        await this.vigil(event);
        return true;
      case 'PathTraitTriggered':
        this.trait(event);
        return true;
      case 'PathSynergy':
        this.synergy(event, after);
        return true;
      default:
        return false;
    }
  }

  /** The awaken flash on every hero of the class: a ring and star in the path colour, its name floating up. */
  private async chosen(event: Of<'PathChosen'>): Promise<void> {
    const color = pathColor(this.content, event.pathId);
    this.hud.log(t('log.path_chosen', { unit: t(`unit.${event.unitId}.name`), path: pathName(event.pathId) }));
    this.cue('level_up');
    const calm = prefersReducedMotion();
    for (const uid of event.uids) {
      const actor = this.battle.actor(uid);
      if (!actor) continue;
      this.board.mark(uid, event.pathId)?.set(0, this.content.paths.gauge.max, false);
      this.kit.flashActor(actor, color, Q.awaken.flash);
      this.pop(uid, pathName(event.pathId), color, Q.bigSize);
      if (calm) continue;
      const at = { x: actor.x, y: actor.y - MID };
      void this.battle.fx.play('fx_path_awaken', at.x, at.y, Q.awaken.scale, color);
      void this.kit.ring(actor.x, actor.y, { rx: 60, ry: 18, color, line: 8, time: Q.awaken.ring, from: 0.4, to: Q.awaken.scale });
      void this.kit.star(at.x, at.y, { points: 8, outer: 90, inner: 36, color, time: Q.awaken.ring, spin: 1 });
      void this.battle.fx.play('fx_level_up_beam', at.x, at.y, Q.awaken.beamScale, color);
    }
    await this.tweener.wait(Q.awaken.flash);
  }

  /** The level-up banner, with the tier's name; a run of unlocks at once gets a shorter one each. */
  private async unlocked(event: Of<'PathTierUnlocked'>): Promise<void> {
    const text = tierText(event.tier, event.id, event.numbers);
    this.hud.log(t('log.skill_up', { unit: pathName(event.pathId), skill: text.name, level: event.level }));
    this.cue('level_up');
    const hold = this.unlocks++ === 0 ? Q.banner.hold : Q.banner.holdNext;
    await this.banner.play(pathName(event.pathId), text.name, t(`path.tier.${event.tier}`), hold);
  }

  private gauge(event: Of<'UltGaugeChanged'>): void {
    this.board.mark(event.uid, event.pathId)?.set(event.gauge, event.max, true);
    if (event.delta > 0 && event.gauge >= event.max) {
      this.pop(event.uid, t('path.gauge.ready'), SKILL_COLOR.legendary, Q.ready.size);
      this.cue('upgrade');
    }
  }

  private applied(event: Of<'PathStatusApplied'>): void {
    const name = markOf(event.status);
    this.board.row(event.uid)?.set(name, true, true);
    sfx(SFX.status[name]);
    this.pop(event.uid, t(`status.${name}.name`), PATH_TUNING.statusColor[name]);
    const from = event.from === undefined ? undefined : this.battle.actor(event.from);
    const to = this.battle.actor(event.uid);
    if (from && to) void this.kit.line(from.x, from.y - MID, to.x, to.y - MID, PATH_TUNING.statusColor.scorch, LEAP_WIDTH, LEAP_TIME);
  }

  /** Burn damage on a monster: the bar drops, a number rises and a few embers lift off. */
  private burned(uid: number, damage: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    actor.changeHp(-damage);
    this.pop(uid, String(damage), NUMBER, Q.tick);
    if (prefersReducedMotion()) return;
    for (let i = 0; i < EMBERS; i++) this.kit.parts.emit({ x: actor.x + (i - 1.5) * 14, y: actor.y - MID, vx: (i - 1.5) * 20, vy: -90, life: 520, size: 14, endSize: 3, color: EMBER, add: true });
  }

  /** A heal turned into damage on a branded monster. */
  private inverted(event: Of<'BrandInverted'>): void {
    const actor = this.battle.actor(event.uid);
    if (!actor) return;
    if (event.damage > 0) actor.changeHp(-event.damage);
    this.pop(event.uid, `${t('status.brand.name')} ${event.damage}`, PATH_TUNING.statusColor.brand, Q.size);
    sfx(SFX.status.brand);
  }

  private async vigil(event: Of<'VigilCast'>): Promise<void> {
    const row = this.board.row(event.uid);
    row?.set('vigil', true, true);
    sfx(SFX.status.vigil);
    this.pop(event.uid, t('path.vigil'), PATH_TUNING.statusColor.vigil, Q.bigSize);
    void this.tweener.wait(VIGIL_HOLD).then(() => row?.set('vigil', false, false));
  }

  /** A trait changed a plain action: its name over the hero, at most once in a while per trait. */
  private trait(event: Of<'PathTraitTriggered'>): void {
    const key = `${event.uid}:${event.traitId}`;
    if (this.clock - (this.lastTrait.get(key) ?? -Q.traitCooldown) < Q.traitCooldown) return;
    this.lastTrait.set(key, this.clock);
    this.pop(event.uid, t(`pathtrait.${event.traitId}.name`), pathColor(this.content, event.pathId));
    const kind = TRAIT_KNACK[event.traitId];
    const foe = event.targets[0];
    if (kind && foe !== undefined) {
      sfx(SFX.status[kind]);
      this.knack(kind, foe, foe, null);
    }
    if (event.traitId === 'crosswind') {
      const row = this.board.row(event.uid);
      row?.set('crosswind', true, true);
      void this.tweener.wait(Q.crosswindHold).then(() => row?.set('crosswind', false, false));
    }
  }

  /** A small drawn cue (`fx_path_*`, else a tinted stand-in) on `at`'s actor and, when `word` is given, a short word over `float`. */
  private knack(kind: KnackKind, at: number, float: number, word: string | null): void {
    const actor = this.battle.actor(at);
    if (!actor) return;
    const k = Q.knack[kind];
    const color = PATH_TUNING.keyColor[k.key];
    if (!prefersReducedMotion()) {
      const art = knackArt((id) => this.battle.assets.has(id), kind);
      void this.battle.fx.play(art.prefix, actor.x, actor.y - k.lift, art.scale, art.tinted ? color : WHITE, art.frameMs);
    }
    if (word) this.pop(float, t(word), color);
  }

  /** Path counters wear the status icons: Intercept pips = guard, rally = grudge / bloodied, the Fate Die = fate. */
  private counter(event: Of<'PathCounter'>): void {
    const row = this.board.row(event.uid);
    if (!row) return;
    if (event.counter === 'pips') row.set('guard', event.value > 0, true);
    else if (event.counter === 'fate') row.set('fate', event.value > 0, true);
    else row.set(PATH_TUNING.keys[event.pathId] === 'blood' ? 'bloodied' : 'grudge', event.value > 0, true);
  }

  /** A dice synergy: primed on the board only logs; when it pays, its name floats over the hero in the path colour. */
  private synergy(event: Of<'PathSynergy'>, after: RunState): void {
    const name = t(`pathsynergy.${event.synergyId}.name`);
    if (event.stage === 'primed') {
      this.hud.log(t('log.path_primed', { name }));
      return;
    }
    this.hud.log(`${this.heroName(after, event.uids[0] ?? -1)}: ${name}`);
    const uid = event.uids[0];
    if (uid !== undefined) this.pop(uid, name, pathColor(this.content, event.pathId), Q.bigSize);
  }
}

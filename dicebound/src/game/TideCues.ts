import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { currentTide, tideForecast } from '../sim/tide';
import type { GameEvent, RunState, Tide } from '../sim/types';
import { TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { BellCues } from './reach/BellCues';
import { undertow } from './reach/LineMoves';
import { StatusMarks } from './reach/StatusMarks';
import { carryPath, TideBoard } from './reach/TideBoard';
import { type ForecastToken, forecastTokens as tokens, TideForecast } from './reach/TideForecast';
import { TEXT } from './layout';
import type { Actor } from './views/Actor';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

const K = TUNING.reach;
const C = K.colors;
const HEAD = 150;
const BOSS_HEAD = 300;

/**
 * The Ebbing Reach on screen: the tide on the board (TideBoard) and its forecast strip, the lasting marks of its
 * monsters (StatusMarks), its two bosses (BellCues) and the line thrown out of order by a riptide or the undertow.
 */
export class TideCues {
  private readonly tideBoard: TideBoard;
  private readonly forecast: TideForecast;
  private readonly marks: StatusMarks;
  private readonly bell: BellCues;
  /** The tide as last announced: fights are fought at it (the state may already have turned by the batch's end). */
  private tide: Tide | null = null;
  /** The team member whose class skill is landing (its hits go through a shell). */
  private skillSource: number | null = null;
  /** A Great Toll ringing: its hits on the team follow until the count resets. */
  private tolling: number | null = null;
  /** Enemies that walked on; their pips and shells are set once the fight's first round begins. */
  private pending: Array<{ uid: number; monsterId: string }> | null = null;
  /** Shelled monsters of the fight (their shell comes back every round). */
  private shelled: number[] = [];

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {
    this.tideBoard = new TideBoard(content, battle.assets, tweener, board);
    this.forecast = new TideForecast(battle.assets, tweener);
    hud.addChild(this.forecast);
    this.marks = new StatusMarks(content, battle.assets, battle);
    this.bell = new BellCues(content, tweener, battle, hud, this.marks);
    battle.entrance = (actor, monsterId) => this.bell.entrance(actor, monsterId);
  }

  private monsterName(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  private headOf(actor: Actor, uid: number): { x: number; y: number } {
    const id = this.battle.monsterIdOf(uid);
    const boss = id !== undefined && this.content.monsters[id]?.traits.includes('boss');
    return { x: actor.x, y: actor.y - (boss ? BOSS_HEAD : HEAD) };
  }

  /** Stacks that ring the Great Toll in the fight being fought (fewer at flood). */
  private readonly tollMax = (monsterId: string): number => {
    const toll = this.content.monsters[monsterId]?.mechanics?.toll;
    if (!toll) return 0;
    return this.tide === 'flood' ? toll.floodAt : toll.at;
  };

  private isShelled(monsterId: string): boolean {
    return this.content.monsters[monsterId]?.mechanics?.shell !== undefined;
  }

  /** The state's truth after an action: shoal water, the forecast, marks and boss looks. */
  sync(state: RunState): void {
    this.tideBoard.sync(state);
    this.tide = currentTide(this.content, state);
    if (!state.tide) this.forecast.hide();
    else this.forecast.show(tokens(tideForecast(this.content, state, K.forecast.rolls), state.tide.frozen));
    if (!state.tide) return;
    this.marks.sync(state);
    this.bell.sync(state, this.tollMax);
  }

  update(deltaMs: number): void {
    this.tideBoard.update(deltaMs);
    this.marks.update();
    this.bell.update();
  }

  /** Sees every event before the usual playback; returns true when it played the event itself. */
  async before(event: GameEvent, after: RunState): Promise<boolean> {
    if (!after.tide) return false;
    switch (event.type) {
      case 'WaveSpawned':
      case 'GateFightStarted':
        // A new fight: the last one's marks go (the sim clears them as it begins).
        this.marks.forgetAllBut(after.team.map((unit) => unit.uid));
        for (const unit of after.team) {
          this.marks.clear(unit.uid, 'mark');
          this.marks.clear(unit.uid, 'entangle');
        }
        this.pending = event.enemies;
        return false;
      case 'RoundStarted':
        if (this.pending) this.spawned(this.pending);
        this.pending = null;
        this.marks.roundStarted(event.round);
        this.bell.roundStarted(event.round);
        if (event.round > 1) this.reshell();
        return false;
      case 'SkillCast':
        this.skillSource = event.side === 'team' ? event.source : null;
        return false;
      case 'UnitAttacked':
        return this.attacked(event);
      case 'UnitDied': {
        const id = this.battle.monsterIdOf(event.uid);
        if (event.side !== 'enemy' || !id || !this.content.monsters[id]?.mechanics?.dive) return false;
        this.battle.shake(TUNING.shake.heavy);
        void this.bell.sink(event.uid);
        return true;
      }
      default:
        return false;
    }
  }

  /** Every shelled monster still standing raises its shell again as a round begins. */
  private reshell(): void {
    for (const uid of this.shelled) {
      const actor = this.battle.actor(uid);
      if (actor && !actor.dead) this.marks.set(uid, 'shell_guard', null);
    }
  }

  private attacked(event: Extract<GameEvent, { type: 'UnitAttacked' }>): boolean {
    if (this.tolling !== null && event.side === 'enemy' && event.source === this.tolling) {
      const target = this.battle.actor(event.target);
      if (target) this.bell.tollHit(target, event.damage, event.absorbed);
      return true;
    }
    if (event.side !== 'team') return false;
    if (event.source !== this.skillSource) this.skillSource = null;
    // A plain hit is the one the shell softens; class skills go straight through it.
    if (this.skillSource === null && this.marks.has(event.target, 'shell_guard') && event.damage + event.absorbed > 0) {
      this.marks.clear(event.target, 'shell_guard');
      const actor = this.battle.actor(event.target);
      if (actor) {
        const head = this.headOf(actor, event.target);
        this.battle.fx.float(t('float.shell'), head.x, head.y - TEXT.small, C.shell, TEXT.small, true);
      }
    }
    return false;
  }

  /** Plays the event if it is one of the tide ones; returns false for anything else. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    const { hud, battle } = this;
    switch (event.type) {
      case 'TideTurned':
        hud.log(t('log.tide', { tide: t(`tide.${event.tide}`) }));
        this.tide = event.tide;
        this.forecast.show(tokens(event.forecast, 0));
        // The run's first announcement needs no wave: the board simply shows it.
        if (after.turn > 1 || after.lap > 1) await this.tideBoard.turned(event.tide);
        return true;
      case 'TideFrozen':
        hud.log(t('log.tide_frozen', { n: event.rolls }));
        this.forecast.show([this.tide ?? 'ebb', ...event.forecast.slice(0, K.forecast.rolls - 1).map((tide, i): ForecastToken => (i < event.rolls ? 'frozen' : tide))]);
        void this.board.playAt(after.position, 'fx_level_up_beam');
        return true;
      case 'PawnSwept':
      case 'PawnDragged':
        hud.log(t(event.type === 'PawnSwept' ? 'log.swept' : 'log.dragged'));
        await this.tideBoard.carry(carryPath(event.from, event.to, event.type === 'PawnSwept' ? 1 : -1, after.board.length));
        return true;
      case 'PearlBedResolved':
        return this.pearl(event);
      case 'ShoalPity':
        hud.log(t('log.shoal_pity'));
        return true;
      case 'UnitMarked':
        hud.log(t('log.marked'));
        this.marks.set(event.uid, 'mark', event.rounds);
        this.word(event.uid, 'float.marked', C.mark);
        return true;
      case 'UnitChilled':
        if (!after.tide) return false;
        this.marks.set(event.uid, 'entangle', event.rounds);
        this.word(event.uid, 'float.entangled', C.entangle);
        return true;
      case 'CrowdControlResisted':
        hud.log(t('log.cc_resisted'));
        this.word(event.uid, 'float.resist', C.resist);
        return true;
      case 'EnemySurged':
        return this.surged(event.uid, event.pct, event.rounds);
      case 'LineReordered':
        hud.log(t('log.reordered', { name: this.monsterName(event.source) }));
        await undertow(battle, this.tweener, event.source, event.order);
        return true;
      case 'TollChanged':
        if (event.toll === 0 && this.tolling === event.uid) {
          this.tolling = null;
          this.bell.settle(event.uid);
        }
        await this.bell.toll(event.uid, event.toll, event.max);
        return true;
      case 'GreatToll':
        hud.log(t('log.great_toll', { name: this.monsterName(event.uid) }));
        await this.bell.greatToll(event.uid, after.team.flatMap((unit) => battle.actor(unit.uid) ?? []));
        this.tolling = event.uid;
        return true;
      case 'MonsterDived':
        hud.log(t('log.dived', { name: this.monsterName(event.uid) }));
        await this.bell.dived(event.uid, event.healed);
        return true;
      case 'MonsterSurfaced':
        hud.log(t('log.surfaced', { name: this.monsterName(event.uid) }));
        await this.bell.surfaced(event.uid, event.pct, event.rounds);
        return true;
      case 'MonsterStunned':
        this.bell.stunned(event.uid);
        return true;
      default:
        return this.fightStart(event, after);
    }
  }

  /** Fight-shaping events that only look different on a tide map. */
  private async fightStart(event: GameEvent, after: RunState): Promise<boolean> {
    if (!after.tide) return false;
    switch (event.type) {
      case 'BossPhaseChanged':
        this.hud.log(t('log.boss_phase', { name: t(`monster.${event.monsterId}.name`) }));
        await this.bell.phaseChanged(event.uid, event.monsterId);
        return true;
      case 'MonsterSummoned': {
        const sheltering = Object.values(this.content.monsters).some((d) => d.mechanics?.shelter?.monster === event.enemy.monsterId);
        if (!sheltering) return false;
        this.hud.log(t('log.summon', { name: t(`monster.${event.enemy.monsterId}.name`) }));
        this.bell.joined(event.enemy.uid, event.enemy.monsterId);
        await this.battle.addEnemy(event.enemy);
        return true;
      }
      default:
        return false;
    }
  }

  /** The enemies of a new fight stand: toll pips, shells and shelters. */
  private spawned(enemies: Array<{ uid: number; monsterId: string }>): void {
    this.bell.spawned(enemies, this.tollMax);
    this.shelled = enemies.filter((enemy) => this.isShelled(enemy.monsterId)).map((enemy) => enemy.uid);
    this.reshell();
  }

  private async pearl(event: Extract<GameEvent, { type: 'PearlBedResolved' }>): Promise<boolean> {
    const result = event.result;
    this.hud.log(result.kind === 'dust' ? t('log.pearl_dust', { n: result.amount }) : t(`log.pearl_${result.kind}`));
    if (result.kind === 'clam') {
      const actor = this.battle.actor(result.uid);
      if (actor) {
        actor.hurt();
        actor.changeHp(-result.damage);
        this.battle.fx.float(String(result.damage), actor.x, actor.y - HEAD, C.clam, TEXT.damage);
      }
    }
    await this.tideBoard.pearl(event.index, result);
    return true;
  }

  private word(uid: number, key: string, color: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const head = this.headOf(actor, uid);
    this.battle.fx.float(t(key), head.x, head.y - TEXT.small, color, TEXT.small);
  }

  private async surged(uid: number, pct: number, rounds: number): Promise<boolean> {
    const actor = this.battle.actor(uid);
    this.marks.set(uid, 'surge', rounds);
    if (!actor) return true;
    const s = K.surge;
    void this.battle.fx.play('fx_boss_aura', actor.x, actor.y - s.lift, s.auraScale, C.surge);
    const head = this.headOf(actor, uid);
    this.battle.fx.float(t('float.rally', { n: pct }), head.x, head.y, C.surge, TEXT.small);
    await this.tweener.wait(s.hold);
    return true;
  }
}

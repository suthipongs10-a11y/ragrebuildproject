import { Sprite } from 'pixi.js';
import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { DustId } from '../data/itemSchema';
import type { GameEvent, RunState, SpawnedEnemy } from '../sim/types';
import { TUNING } from './anim/tuning';
import { easeIn, type Tweener } from './anim/tween';
import { BossCues } from './cinder/BossCues';
import { clearBlocked, markBlocked, onBlockedHit } from './cinder/blockedHits';
import { DustPop } from './cinder/DustPop';
import { FieldMarks } from './cinder/FieldMarks';
import { FrostBoard } from './cinder/FrostBoard';
import { TEXT } from './layout';
import type { Actor } from './views/Actor';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

const K = TUNING.cinder;
const C = K.colors;
const HEAD = 150;
const BOSS_HEAD = 300;
const DUST_LIFT = 110;

/**
 * Cinderfrost Deeps on screen: the frostcrust board (FrostBoard), the lasting battle marks (FieldMarks), the bosses
 * (BossCues) and the one-off moments of its monsters (burns, rallies, a fleeing thief, a bursting cask, a cracked shell).
 */
export class FrostCues {
  private readonly frostBoard: FrostBoard;
  private readonly marks: FieldMarks;
  private readonly bosses: BossCues;
  private readonly battlePops: DustPop;
  /** The team member whose class skill is landing right now (it can crack a shell). */
  private skillSource: number | null = null;
  /** Enemies that walked on; their marks are laid once the fight's first round begins. */
  private spawned: SpawnedEnemy[] | null = null;
  /** A boss whose eruption grows with molten tiles: its bonus line waits for the first round. */
  private bonus: { monsterId: string; molten: number } | null = null;
  private lastDeath = { x: 0, y: 0 };
  /** A thief on its way out, and the stolen dust it carries once DustStolen names it. */
  private flight: { actor: Actor; done: Promise<void> } | null = null;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
  ) {
    this.frostBoard = new FrostBoard(battle.assets, tweener, board);
    this.marks = new FieldMarks(content, battle.assets, tweener, battle);
    this.bosses = new BossCues(content, tweener, battle, hud);
    this.battlePops = new DustPop(battle.fx, tweener);
    onBlockedHit((uid, plates) => {
      this.bosses.blocked(uid);
      this.marks.setPlates(uid, plates);
    });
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

  /** The state's truth after an action: frost on the tiles, marks on the field. */
  sync(state: RunState): void {
    this.frostBoard.sync(state);
    // On a tide map the chill is a kelp's entangle, drawn by the tide cues.
    if (!state.tide) this.marks.sync(state);
    clearBlocked();
  }

  update(deltaMs: number): void {
    this.frostBoard.update(deltaMs);
    this.marks.update(deltaMs);
  }

  /**
   * Sees every event before the usual playback. Returns true when it played the event itself (a pillar breaking,
   * Kaldrith cooling, a cask bursting); otherwise it only takes note and the usual playback goes on.
   */
  async before(event: GameEvent, after: RunState): Promise<boolean> {
    switch (event.type) {
      case 'WaveSpawned':
      case 'GateFightStarted': {
        this.spawned = event.enemies;
        const lead = event.type === 'GateFightStarted' ? event.enemies[0] : undefined;
        this.bonus = lead ? { monsterId: lead.monsterId, molten: this.frostBoard.moltenCount() } : null;
        return false;
      }
      case 'RoundStarted':
        if (this.spawned) this.marks.spawned(this.spawned);
        this.spawned = null;
        this.marks.roundStarted(event.round);
        if (this.bonus) await this.bosses.eruptionBonus(this.bonus.monsterId, this.bonus.molten);
        this.bonus = null;
        return false;
      case 'SkillCast':
        this.skillSource = event.side === 'team' ? event.source : null;
        return false;
      case 'UnitAttacked':
        if (event.side === 'team' && event.source !== this.skillSource) this.skillSource = null;
        else if (event.side === 'team' && this.marks.isShelled(event.target) && after.enemies.find((e) => e.uid === event.target)?.guardBroken) this.crackShell(event.target);
        return false;
      case 'UnitDied':
        return event.side === 'enemy' && this.enemyDied(event.uid);
      default:
        return false;
    }
  }

  /** A class skill broke a guard: the shell cools and cracks. */
  private crackShell(uid: number): void {
    this.marks.crackShell(uid);
    const actor = this.battle.actor(uid);
    if (!actor) return;
    if (this.battle.assets.has(`${actor.prefix}_cooled`)) actor.setBasePose('cooled');
    const head = this.headOf(actor, uid);
    this.battle.fx.float(t('float.armor_cracked'), head.x, head.y - TEXT.small, C.ember, TEXT.small, true);
  }

  /** Deaths with a look of their own; false leaves the usual poof. */
  private enemyDied(uid: number): boolean {
    const actor = this.battle.actor(uid);
    const def = this.content.monsters[this.battle.monsterIdOf(uid) ?? ''];
    if (!actor || !def) return false;
    this.lastDeath = { x: actor.x, y: actor.y };
    if (this.marks.isPillar(uid)) {
      void this.battle.fx.play('fx_tile_shatter', actor.x, actor.y - HEAD / 2, 1);
      void actor.die('stump', { keep: true });
      return true;
    }
    if (def.mechanics?.shelter && def.art?.phase2) {
      this.battle.shake(TUNING.shake.heavy);
      void this.bosses.defeated(actor);
      return true;
    }
    if (def.onDeath?.pool && this.battle.assets.has(`${actor.prefix}_burst`)) {
      actor.setPose('burst');
      void this.battle.fx.play('fx_explosion', actor.x, actor.y - HEAD / 2, 1);
      void this.tweener.wait(K.pool.burstHold).then(() => actor.die(null));
      return true;
    }
    return false;
  }

  /** Plays the event if it is one of the frost ones; returns false for anything else. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    const { hud, battle } = this;
    switch (event.type) {
      case 'TilesFrozen':
        if (event.indices.length > 0) hud.log(t('log.frozen', { n: event.indices.length }));
        await this.frostBoard.frozen(event);
        return true;
      case 'TileShattered':
        hud.log(t('log.shattered', { n: event.amount, dust: t(`dust.${event.dust}`) }));
        await this.frostBoard.shattered(event);
        return true;
      case 'TileMoltenUsed':
        hud.log(t('log.molten_used', { n: event.multiplier }));
        await this.frostBoard.moltenUsed(event);
        return true;
      case 'BoardBurn':
        hud.log(t('log.board_burn'));
        for (const { uid, amount } of event.amounts) this.burn(uid, amount);
        await this.tweener.wait(TUNING.hurt.duration);
        return true;
      case 'SlagVentResolved':
        hud.log(t(event.won ? 'log.slag_won' : 'log.slag_lost'));
        return true;
      case 'DustGained':
        this.dustGained(event, after);
        return true;
      case 'DustStolen':
        await this.stolen(event.uid, event.dust, event.amount);
        return true;
      case 'MonsterFled':
        hud.log(t('log.fled', { name: this.monsterName(event.uid) }));
        this.flee(event.uid);
        return true;
      case 'UnitBurned':
        this.burn(event.uid, event.damage);
        return true;
      case 'UnitChilled': {
        this.marks.chill(event.uid, event.rounds);
        const actor = battle.actor(event.uid);
        if (actor) battle.fx.float(t('float.chilled'), actor.x, actor.y - HEAD - TEXT.small, C.ice, TEXT.small);
        return true;
      }
      case 'EnemyRallied': {
        const actor = battle.actor(event.uid);
        if (!actor) return true;
        void battle.fx.play('fx_boss_aura', actor.x, actor.y - K.rally.lift, K.rally.auraScale, C.rally);
        const head = this.headOf(actor, event.uid);
        battle.fx.float(t('float.rally', { n: event.atkBonusPct }), head.x, head.y, C.rally, TEXT.small);
        await this.tweener.wait(K.rally.hold / 2);
        return true;
      }
      case 'PoolLaid':
        // A boss's breath leaves the ground burning (signature sweep); a bursting monster leaves a pool.
        hud.log(this.content.monsters[this.battle.monsterIdOf(event.uid) ?? '']?.signature ? t('log.signature_pool') : t('log.pool', { name: this.monsterName(event.uid) }));
        this.marks.showPool(event.rounds);
        return true;
      case 'PlatesChanged':
        return this.plates(event);
      case 'BossPhaseChanged':
        hud.log(t('log.boss_phase', { name: t(`monster.${event.monsterId}.name`) }));
        await this.bosses.phaseChanged(event);
        return true;
      default:
        return false;
    }
  }

  private plates(event: Extract<GameEvent, { type: 'PlatesChanged' }>): boolean {
    if (event.reason === 'block') {
      // Shown when the swallowed hit lands (it follows at once), in place of its "0".
      markBlocked(event.uid, event.plates);
      return true;
    }
    this.hud.log(t(event.reason === 'regen' ? 'log.plate_regen' : 'log.plates_break', { name: this.monsterName(event.uid) }));
    this.marks.setPlates(event.uid, event.plates);
    const actor = this.battle.actor(event.uid);
    if (actor && event.reason === 'break') void this.battle.fx.play('fx_brannoch_plate', actor.x, actor.y - K.block.lift, K.block.fxScale * 2);
    return true;
  }

  /** Heat on a unit (molten tile, slag vent, a burning pool or Brannoch's core): the burn tick and its number. */
  private burn(uid: number, amount: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    actor.changeHp(-amount);
    actor.hurt();
    void this.battle.fx.play('fx_burn_tick', actor.x, actor.y - K.burn.lift, K.burn.fxScale);
    this.battle.fx.float(String(amount), actor.x, actor.y - HEAD, C.burn, TEXT.small);
  }

  private dustGained(event: Extract<GameEvent, { type: 'DustGained' }>, after: RunState): void {
    // A shattered tile or a pearl bed already popped (and logged) its own dust on the board.
    if (event.source === 'shatter' || event.source === 'pearl_bed') return;
    this.hud.log(t('log.dust_gained', { n: event.amount, dust: t(`dust.${event.dust}`) }));
    if (event.source === 'kill' || event.source === 'elite') {
      void this.battlePops.show(event.dust, `+${event.amount}`, C.ember, this.lastDeath.x, this.lastDeath.y - DUST_LIFT);
      return;
    }
    const at = this.board.center(after.position);
    void this.board.fx.float(`+${event.amount}`, at.x, at.y - K.board.shatter.popLift, C.ember, TEXT.title);
  }

  /** The thief takes off for the top right corner of the field; it leaves the fight as it goes. */
  private flee(uid: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const f = K.flee;
    const from = { x: actor.x, y: actor.y };
    void actor.die(null, { keep: true });
    actor.setPose('attack');
    const done = this.tweener
      .run(f.time, (v) => actor.position.set(from.x + f.dx * v, from.y + f.dy * v), easeIn)
      .then(() => {
        actor.visible = false;
      });
    this.flight = { actor, done };
  }

  private async stolen(uid: number, dust: DustId, amount: number): Promise<void> {
    this.hud.log(t('log.dust_stolen', { name: this.monsterName(uid), n: amount, dust: t(`dust.${dust}`) }));
    const flight = this.flight;
    this.flight = null;
    const actor = flight?.actor ?? this.battle.actor(uid);
    if (actor) void this.battlePops.show(dust, `-${amount}`, C.stolen, actor.x, actor.y - DUST_LIFT);
    const tex = this.battle.assets.has(`icon_dust_${dust}`) ? this.battle.assets.frame(`icon_dust_${dust}`) : null;
    if (flight && tex) {
      // The loot dangles under the bird all the way out.
      const loot = new Sprite(tex);
      loot.anchor.set(0.5);
      loot.scale.set(K.dustPop.icon / Math.max(tex.width, tex.height));
      loot.y = -K.flee.iconLift;
      flight.actor.addChild(loot);
    }
    await flight?.done;
  }
}

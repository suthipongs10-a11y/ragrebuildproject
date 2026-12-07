import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { stars, tileName } from './describe';
import type { ComboCues } from './ComboCues';
import type { WindCues } from './WindCues';
import type { LandingCues } from './LandingCues';
import { CharmCues, type CharmParts } from './CharmCues';
import { GainCues } from './GainCues';
import { HelperCues } from './HelperCues';
import { DiceCues } from './DiceCues';
import { CombatFx } from './CombatFx';
import { SkillCues } from './SkillCues';
import { ItemCues } from './itemdrop/ItemCues';
import { StrikeCues } from './StrikeCues';
import { ExtraEvents } from './ExtraEvents';
import { TEXT } from './layout';
import { UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

/** Turns the sim's event list into what the player sees, in order, one beat at a time. */
export class EventPlayer {
  private readonly extras: ExtraEvents;
  private readonly combat: CombatFx;
  private readonly skills: SkillCues;
  private readonly landing: LandingCues;
  private readonly items: ItemCues;
  private readonly strikes: StrikeCues;
  private readonly charmCues: CharmCues;
  private readonly dice: DiceCues;
  private readonly gains: GainCues;
  private readonly helpers: HelperCues;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    cue: (id: string) => void,
    charms: CharmParts,
  ) {
    this.dice = new DiceCues(board);
    this.gains = new GainCues(content, tweener, board);
    this.charmCues = new CharmCues(tweener, board, hud, charms, cue);
    this.extras = new ExtraEvents(content, tweener, board, battle, hud, cue);
    this.landing = this.extras.landing;
    this.combat = new CombatFx(content, tweener, battle);
    this.skills = new SkillCues(content, tweener, board, battle, hud, cue);
    this.items = new ItemCues(content, tweener, board, battle, hud, cue);
    this.strikes = new StrikeCues(battle, tweener, hud);
    this.helpers = new HelperCues(content, battle, hud, this.combat, battle.assets, tweener);
  }

  /** The dragon awakening cut-in: the scene puts it above everything. */
  get dragonCutIn(): HelperCues['cutIn'] {
    return this.helpers.cutIn;
  }

  /** Cinderfrost marks: kept in step with the state and animated every frame by the scene. */
  get frost(): ExtraEvents['frost'] {
    return this.extras.frost;
  }

  /** Ebbing Reach marks and the tide strip: kept in step with the state and animated every frame by the scene. */
  get tide(): ExtraEvents['tide'] {
    return this.extras.tide;
  }

  get wind(): WindCues {
    return this.extras.wind;
  }

  get combos(): ComboCues {
    return this.extras.combos;
  }

  /** Sets the act's board and backdrop without playing anything (used when a saved run is opened). */
  enterLap(state: RunState): void {
    this.extras.enterLap(state.lap, state, true);
  }

  async play(events: GameEvent[], after: RunState): Promise<void> {
    this.items.begin(events);
    for (const event of events) await this.playOne(event, after);
    this.combat.endBatch();
    this.skills.endBatch();
  }

  private unitName(state: RunState, uid: number): string {
    const unit = state.team.find((u) => u.uid === uid);
    return unit ? t(`unit.${unit.unitId}.name`) : '';
  }

  private monsterName(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  private headOf(uid: number): { x: number; y: number } {
    return this.combat.headOf(uid);
  }

  private async playOne(event: GameEvent, after: RunState): Promise<void> {
    const { hud, board, battle, tweener } = this;
    this.landing.react(event);
    if (await this.extras.before(event, after)) return;
    if (await this.helpers.play(event, after)) return;
    if (await this.skills.play(event, after)) return;
    if (await this.items.play(event, after)) return;
    if (await this.charmCues.play(event)) return;
    await this.gains.show(event);
    switch (event.type) {
      case 'RunStarted':
      case 'RoundStarted':
        if (event.type === 'RoundStarted' && event.round > 1) await tweener.wait(TUNING.round.gap);
        return;
      case 'DiceRolled':
        // A reroll or a forced die: the old light goes out before the new one runs.
        board.setTarget(null);
        board.path.clear();
        hud.announceRoll(null);
        this.dice.begin(event);
        await hud.rollDie(event.value);
        this.dice.settled(event);
        this.landing.dieSettled(event, after);
        // The die and the pawn already show a plain roll and where it landed; the log keeps only what they cannot.
        if (event.source === 'forced' || event.source === 'warp') hud.log(t('log.forced', { value: event.value }));
        await this.extras.rarity.sting(event, after);
        if (event.face) hud.log(t('log.face', { name: t(`face.${event.face}.name`) }));
        if (event.crit) {
          hud.log(t('log.crit'));
          void board.fx.play('fx_six_burst', board.center(0).x + 300, board.center(0).y + 300, 2);
          await hud.banner('banner_six', TUNING.dice.critHold);
        }
        return;
      case 'PawnMoved':
        board.setTarget(null);
        board.path.clear();
        this.landing.clearDie();
        // Hop the tiles actually crossed: a flood (tide maps) skips shoals that the step count leaves out.
        await board.movePawn(event.from, (event.to - event.from + after.board.length) % after.board.length, after.board.length);
        void board.playAt(event.to, 'fx_dice_land');
        hud.hideDie();
        return;
      case 'TileLanded':
        await this.landing.landed(event, after);
        return;
      case 'GoldChanged':
        hud.changeGold(event.total);
        if (event.reason === 'stolen') hud.log(t('log.stolen', { n: -event.delta }));
        else if (event.reason === 'interest') hud.log(t('log.interest', { n: event.delta }));
        if (event.reason === 'tile' || event.reason === 'gamble') void board.playAt(after.position, 'fx_coin_burst');
        return;
      case 'UnitRecruited':
        battle.addUnit(after, event.uid, event.hp);
        hud.log(t('log.recruited', { unit: t(`unit.${event.unitId}.name`) }));
        await battle.fx.play('fx_summon_circle', battle.actor(event.uid)?.x ?? 0, (battle.actor(event.uid)?.y ?? 0) - 40);
        return;
      case 'UnitXpGained': {
        const head = this.headOf(event.uid);
        battle.fx.float(t('float.xp', { n: event.xp }), head.x, head.y, UI_COLOR.gold, TEXT.small);
        return;
      }
      case 'UnitTierUp':
        return this.extras.rarity.tierUp(event, after);
      case 'TeamHealed':
        if (event.amounts.length > 0) hud.log(t('log.healed'));
        for (const { uid, amount } of event.amounts) this.heal(uid, amount);
        if (event.amounts.length > 0) await tweener.wait(TUNING.fx.frame * 4);
        return;
      case 'TeamDamaged':
        hud.log(t('log.trap'));
        for (const { uid, amount } of event.amounts) {
          const actor = battle.actor(uid);
          const head = this.headOf(uid);
          actor?.hurt();
          actor?.changeHp(-amount);
          battle.fx.float(String(amount), head.x, head.y, UI_COLOR.warn);
        }
        void board.playAt(after.position, 'fx_curse_chains');
        await tweener.wait(TUNING.hurt.duration);
        return;
      case 'BuffApplied':
        if (event.kind === 'enemy_atk_pct') hud.log(t('log.ambush'));
        else {
          hud.log(t(event.kind === 'team_atk_pct' ? 'log.buff_atk' : 'log.buff_shield'));
          for (const unit of after.team) {
            const actor = battle.actor(unit.uid);
            if (!actor || actor.dead) continue;
            void battle.fx.play(event.kind === 'team_atk_pct' ? 'fx_crit_flash' : 'fx_holy_heal', actor.x, actor.y - 90, 0.8);
            if (event.kind === 'team_shield') actor.changeHp(0, event.value);
          }
        }
        await tweener.wait(TUNING.fx.frame * 4);
        return;
      case 'GambleResolved':
        hud.log(t(event.won ? 'log.gamble_won' : 'log.gamble_lost'));
        return;
      case 'TileUpgraded': {
        const tile = after.board[event.index];
        void board.playAt(event.index, 'fx_tile_upgrade_star');
        await tweener.wait(TUNING.fx.frame * 3);
        board.sync(after);
        if (tile) hud.log(t('log.upgraded', { tile: tileName(tile), stars: stars(event.stars) }));
        return;
      }
      case 'SynergyActivated':
        hud.log(t('log.synergy', { name: t(`synergy.${event.id}.name`), tier: event.tier }));
        board.sync(after);
        await hud.banner('banner_synergy');
        return;
      case 'WaveSpawned':
        hud.setNextWave(event.nextWave, event.nextElites);
        await battle.spawnEnemies(event.enemies);
        return;
      case 'GateFightStarted': {
        const lead = event.enemies[0];
        const name = lead ? t(`monster.${lead.monsterId}.name`) : '';
        hud.log(t(event.kind === 'boss' ? 'log.gate_boss' : 'log.gate_elite', { name }));
        if (event.kind === 'boss' && lead) {
          await this.extras.bossIntro(lead.monsterId, this.helpers.cutIn, after);
          void hud.banner('banner_boss');
        }
        await battle.spawnEnemies(event.enemies);
        return;
      }
      case 'UnitAttacked':
        await this.combat.attack(event, after);
        return;
      case 'ExtraAction':
        return this.strikes.extra(event, after);
      case 'UnitHealed':
        battle.actor(event.source)?.setPose('attack');
        this.heal(event.target, event.amount);
        await tweener.wait(TUNING.attack.stagger);
        battle.actor(event.source)?.setPose('idle');
        return;
      case 'UnitDied': {
        const actor = battle.actor(event.uid);
        if (!actor) return;
        const id = this.battle.monsterIdOf(event.uid);
        const boss = id !== undefined && this.content.monsters[id]?.traits.includes('boss');
        void battle.fx.play(boss ? 'fx_explosion' : 'fx_death_poof', actor.x, actor.y - 80, boss ? 2.2 : 1);
        if (boss) battle.shake(TUNING.shake.heavy);
        await actor.die(boss ? 'defeated' : null);
        return;
      }
      case 'BossWindup': {
        const actor = battle.actor(event.uid);
        const id = this.battle.monsterIdOf(event.uid);
        actor?.setPose('windup');
        const head = this.headOf(event.uid);
        battle.fx.float(t('float.warning'), head.x, head.y, UI_COLOR.warn, TEXT.big);
        hud.log(t('log.windup', { name: this.monsterName(event.uid), skill: t(`skill.${id ?? ''}.special`) }));
        await tweener.wait(TUNING.bossWindup.hold);
        return;
      }
      case 'BossSpecial': {
        const id = this.battle.monsterIdOf(event.uid);
        hud.log(t('log.special', { name: this.monsterName(event.uid), skill: t(`skill.${id ?? ''}.special`) }));
        return this.combat.bossSpecial(event);
      }
      case 'WaveCleared':
        for (const unit of after.team) battle.actor(unit.uid)?.setPose('victory');
        await tweener.wait(TUNING.banner.in + TUNING.round.gap);
        for (const unit of after.team) if (!battle.actor(unit.uid)?.dead) battle.actor(unit.uid)?.setPose('idle');
        return;
      case 'TeamWiped':
        hud.log(t('log.wiped'));
        return;
      case 'HeartLost':
        hud.setHearts(event.hearts);
        hud.log(t('log.heart', { n: event.hearts }));
        await tweener.wait(TUNING.banner.hold / 2);
        return;
      case 'TeamRevived':
        hud.log(t('log.revived'));
        battle.syncTeam(after);
        for (const unit of after.team) {
          const actor = battle.actor(unit.uid);
          if (actor) void battle.fx.play('fx_revive', actor.x, actor.y - 90);
        }
        await tweener.wait(TUNING.fx.frame * 6);
        return;
      case 'UnitRevived': {
        hud.log(t('log.unit_revived', { unit: this.unitName(after, event.uid) }));
        battle.syncTeam(after);
        const actor = battle.actor(event.uid);
        if (actor) await battle.fx.play('fx_revive', actor.x, actor.y - 90);
        return;
      }
      case 'GateFightEnded':
        hud.log(t(event.won ? 'log.gate_won' : 'log.gate_lost'));
        if (event.won) await hud.banner('banner_lap_clear');
        return;
      case 'LapStarted':
        hud.log(t('log.lap', { lap: event.lap }));
        this.extras.enterLap(event.lap, after);
        return;
      default:
        // Everything from the later systems (shop, relics, poison, summons, hazards...) lives next door.
        return this.extras.play(event, after);
    }
  }

  private heal(uid: number, amount: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const head = this.headOf(uid);
    actor.changeHp(amount);
    void this.battle.fx.play('fx_heal_bloom', actor.x, actor.y - TUNING.fx.bloomLift, TUNING.fx.bloomScale);
    this.battle.fx.float(`+${amount}`, head.x, head.y, UI_COLOR.heal);
  }
}

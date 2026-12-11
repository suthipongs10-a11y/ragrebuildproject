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
import { LivingCues } from './LivingCues';
import { CombatFx } from './CombatFx';
import { SkillCues } from './SkillCues';
import { ItemCues } from './itemdrop/ItemCues';
import { StrikeCues } from './StrikeCues';
import { PathCues } from './PathCues';
import { BossSkillCues } from './bossskill/BossSkillCues';
import { ExtraEvents } from './ExtraEvents';
import { LAYOUT, TEXT } from './layout';
import { UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';
import { SFX } from './anim/sfxTuning';
import { deathSounds } from './sfx/combatSounds';
import { shownSound } from './sfx/eventSounds';
import { sfx } from './sfx/sfx';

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
  /** The living board (idle die, beacon, walk and landing juice); GameScene resets it on a new run or a loaded save. */
  readonly living: LivingCues;
  private readonly gains: GainCues;
  private readonly helpers: HelperCues;
  /** Told as each event reaches the screen (the app times its music to it). */
  onShown: (event: GameEvent, after: RunState) => void = () => {};
  private readonly bossSkills: BossSkillCues;
  /** Skill paths: awaken flash, hero emblems and ultimate pips, the ultimate, status icons; the scene syncs it with the state. */
  readonly paths: PathCues;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    cue: (id: string, rate?: number) => void,
    charms: CharmParts,
  ) {
    this.gains = new GainCues(content, tweener, board);
    this.charmCues = new CharmCues(tweener, board, hud, charms, cue);
    this.extras = new ExtraEvents(content, tweener, board, battle, hud, cue, () => this.helpers.cutIn);
    this.landing = this.extras.landing;
    this.dice = new DiceCues(content, board, hud, this.landing);
    this.living = new LivingCues(content, tweener, board, hud, this.landing, cue, battle.assets);
    this.combat = new CombatFx(content, tweener, battle);
    this.skills = new SkillCues(content, tweener, board, battle, hud, cue);
    this.items = new ItemCues(content, tweener, board, battle, hud, cue);
    this.strikes = new StrikeCues(battle, tweener, hud);
    this.helpers = new HelperCues(content, battle, hud, this.combat, battle.assets, tweener);
    this.paths = new PathCues(content, tweener, board, battle, hud, cue);
    this.bossSkills = new BossSkillCues(content, tweener, battle, hud, this.combat);
  }

  /** The dragon awakening cut-in: the scene puts it above everything. */
  get dragonCutIn(): HelperCues['cutIn'] {
    return this.helpers.cutIn;
  }

  /** The ultimate's cut-in: the scene puts it above everything. */
  get pathCutIn(): PathCues['ultimate']['cutIn'] {
    return this.paths.ultimate.cutIn;
  }

  /** The fortune spirit, the slam word and the jackpot coins: the scene puts them above the choice overlay. */
  get spiritStage(): ExtraEvents['spirits']['stage'] {
    return this.extras.spirits.stage;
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

  /** The board's state-driven light (combo strip, idle die, beacon), kept in step whenever the controls refresh. */
  syncBoard(state: RunState, busy: boolean): void {
    this.combos.sync(state, busy);
    this.living.sync(state, busy);
    this.extras.spirits.sync(state, busy);
  }

  /** Every frame; the living board runs on the game clock (`speed`). */
  update(deltaMs: number, speed: number): void {
    this.combos.update(deltaMs);
    this.frost.update(deltaMs);
    this.tide.update(deltaMs);
    this.living.update(deltaMs * speed);
    this.extras.spirits.update(deltaMs * speed);
    this.paths.update(deltaMs * speed);
  }

  async play(events: GameEvent[], after: RunState): Promise<void> {
    this.items.begin(events);
    this.bossSkills.begin(events);
    for (const event of events) {
      this.onShown(event, after);
      sfx(shownSound(event));
      await this.playOne(event, after);
    }
    await this.combat.settle();
    this.living.settle();
    this.combat.endBatch();
    this.skills.endBatch();
    this.paths.endBatch();
  }

  private unitName(state: RunState, uid: number): string {
    const unit = state.team.find((u) => u.uid === uid);
    return unit ? t(`unit.${unit.unitId}.name`) : '';
  }

  private monsterName(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  private async playOne(event: GameEvent, after: RunState): Promise<void> {
    const { hud, board, battle, tweener } = this;
    // Duel runs end before any cue that reads where fighters stand.
    if (event.type !== 'UnitAttacked' && event.type !== 'UnitDied') await this.combat.settle();
    this.landing.react(event);
    if (await this.extras.before(event, after)) return;
    if (await this.paths.play(event, after)) return;
    if (await this.helpers.play(event, after)) return;
    if (await this.skills.play(event, after)) return;
    if (await this.bossSkills.play(event, after)) return;
    if (await this.items.play(event, after)) return;
    if (await this.charmCues.play(event, after)) return;
    await this.gains.show(event);
    if (await this.living.play(event, after)) return;
    switch (event.type) {
      case 'RunStarted':
      case 'RoundStarted':
        if (event.type === 'RoundStarted' && event.round > 1) await tweener.wait(TUNING.round.gap);
        return;
      case 'DiceRolled':
        return this.dice.rolled(event, after, () => this.extras.rarity.sting(event, after));
      case 'UnitRecruited':
        battle.addUnit(after, event.uid, event.hp);
        hud.log(t('log.recruited', { unit: t(`unit.${event.unitId}.name`) }));
        await battle.fx.play('fx_summon_circle', battle.actor(event.uid)?.x ?? 0, (battle.actor(event.uid)?.y ?? 0) - 40);
        return;
      case 'UnitXpGained': {
        const head = this.combat.headOf(event.uid);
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
          const head = this.combat.headOf(uid);
          actor?.hurt();
          actor?.changeHp(-amount);
          battle.fx.float(String(amount), head.x, head.y, UI_COLOR.warn);
        }
        void board.playAt(after.position, 'fx_curse_chains');
        await tweener.wait(TUNING.hurt.duration);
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
          void hud.banner('banner_boss', undefined, LAYOUT.bossBanner);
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
        deathSounds(this.content, id, event.side === 'team').forEach((sound, i) => sfx(sound, i > 0 ? { gain: SFX.layerGain } : undefined));
        if (boss) battle.shake(TUNING.shake.heavy);
        await actor.die(boss ? 'defeated' : null);
        return;
      }
      case 'BossWindup': {
        const actor = battle.actor(event.uid);
        const id = this.battle.monsterIdOf(event.uid);
        actor?.setPose('windup');
        sfx(SFX.windup);
        const head = this.combat.headOf(event.uid);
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
        sfx(SFX.heal);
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
        sfx(SFX.heal);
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
    const head = this.combat.headOf(uid);
    actor.changeHp(amount);
    sfx(SFX.heal);
    void this.battle.fx.play('fx_heal_bloom', actor.x, actor.y - TUNING.fx.bloomLift, TUNING.fx.bloomScale);
    this.battle.fx.float(`+${amount}`, head.x, head.y, UI_COLOR.heal);
  }
}

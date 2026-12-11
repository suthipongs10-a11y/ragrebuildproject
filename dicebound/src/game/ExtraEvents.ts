import { TITLE_IMAGES } from './anim/titleArt';
import { LEVEL_UP_BANNERS } from './views/LevelUpBanner';
import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { LapDef } from '../data/gameSchema';
import { difficultyOrder, lapsFor, runLaps } from '../sim/difficulty';
import { mapDef } from '../sim/maps';
import type { GameEvent, RunState } from '../sim/types';
import { TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { ComboCues } from './ComboCues';
import { DifficultyCues } from './DifficultyCues';
import { LandingCues } from './LandingCues';
import { RarityCues } from './RarityCues';
import { WindCues } from './WindCues';
import { tileName } from './describe';
import { LAYOUT, TEXT } from './layout';
import { UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { DragonCutIn } from './views/DragonCutIn';
import { FrostCues } from './FrostCues';
import { TideCues } from './TideCues';
import { LIVING_IMAGES } from './anim/livingBoardArt';
import { SPIRIT_IMAGES } from './anim/spiritArt';
import { PATH_IMAGES } from './anim/pathArt';
import { SpiritCues } from './SpiritCues';
import { SFX } from './anim/sfxTuning';
import { sfx } from './sfx/sfx';
import type { HudView } from './views/HudView';

/** Standalone UI pictures: the forge dust plate and the altar and codex backdrops. */
export const UI_IMAGES = ['ui_dust_counter', 'bg_summon_altar', 'bg_codex'] as const;

const HEAD_OFFSET = 150;
const BOSS_HEAD_OFFSET = 300;
const WHITE = 0xffffff;
const POISON_COLOR = 0xb38cff;

/** Candidate splash pictures for a boss, best first: its intro, else its portrait. Both forms of a two-phase boss share them. */
export function bossIntroImages(content: Content, monsterId: string): string[] {
  const base = (content.monsters[monsterId]?.sprite ?? '').replace(/_p\d$/, '');
  return [`${base}_intro`, `${base}_portrait`];
}

/** A map lap may bring its own backdrop; otherwise the act theme names it. */
function backdropOf(lap: LapDef & { backdrop?: string }): string {
  return lap.backdrop ?? lap.theme;
}

/** Board and backdrop pictures for every act, plus the boss introductions. */
export function requiredImages(content: Content): string[] {
  const ids = new Set<string>();
  // Every difficulty's and every map's laps, so no run ever waits on a missing picture.
  const mapLaps = Object.values(content.maps.laps).flat();
  for (const lap of [...difficultyOrder(content).flatMap((id) => lapsFor(content, id)), ...mapLaps]) {
    ids.add(`board_${lap.theme}`).add(`bg_${backdropOf(lap)}`);
    const lead = lap.gate.monsters[0];
    if (lap.gate.kind === 'boss' && lead) for (const id of bossIntroImages(content, lead)) ids.add(id);
  }
  for (const id of LEVEL_UP_BANNERS) ids.add(id);
  // Map art: picker cards and board frames; boss portraits for the intro cut-in.
  for (const map of Object.values(content.maps.byId)) for (const id of [map.art?.card, map.art?.frame]) if (id) ids.add(id);
  for (const monster of Object.values(content.monsters)) if (monster.art?.portrait) ids.add(monster.art.portrait);
  ids.add('bg_chip_tree');
  for (const id of TITLE_IMAGES) ids.add(id);
  for (const id of [...UI_IMAGES, ...LIVING_IMAGES, ...SPIRIT_IMAGES, ...PATH_IMAGES]) ids.add(id);
  // Dragon portraits: the altar's dragon cards and the awakening cut-in.
  for (const id of content.helpers.order) if (content.helpers.byId[id]?.tier === 'dragon') ids.add(`summon_dragon_${id}_portrait`);
  return [...ids];
}

/** Playback for the systems added after the core loop: shop, relics, die faces, poison, summons, hazards, acts. */
export class ExtraEvents {
  private theme = '';
  private backdrop = '';
  readonly rarity: RarityCues;
  readonly wind: WindCues;
  readonly combos: ComboCues;
  readonly landing: LandingCues;
  private readonly difficulty: DifficultyCues;
  readonly frost: FrostCues;
  readonly tide: TideCues;
  /** The fortune spirits' show (slot lights, slam word, cut-in, the spirit and its gift). */
  readonly spirits: SpiritCues;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    cue: (id: string, rate?: number) => void,
    cutIn: () => DragonCutIn,
  ) {
    this.spirits = new SpiritCues(content, tweener, board, hud, battle.assets, cue, cutIn);
    this.rarity = new RarityCues(content, tweener, board, battle, hud, cue);
    this.difficulty = new DifficultyCues(content, tweener, battle, hud);
    this.frost = new FrostCues(content, tweener, board, battle, hud);
    this.tide = new TideCues(content, tweener, board, battle, hud);
    this.landing = new LandingCues(content, board);
    this.wind = new WindCues(content, tweener, hud);
    this.combos = new ComboCues(content, tweener, board, battle, hud, cue, this.landing);
  }

  /** Swaps the board and backdrop art when a lap belongs to a new act. */
  enterLap(lap: number, state: RunState, quiet = false): void {
    const laps = runLaps(this.content, state);
    const def = laps[lap - 1];
    if (!def || (def.theme === this.theme && backdropOf(def) === this.backdrop)) return;
    this.theme = def.theme;
    this.backdrop = backdropOf(def);
    this.board.setBoardImage(`board_${def.theme}`);
    this.board.setFrameImage(mapDef(this.content, state.map).art?.frame ?? null);
    this.battle.setBackdrop(`bg_${this.backdrop}`);
    if (!quiet) this.hud.log(lap === laps.length ? t('ui.final') : t('log.act', { act: def.act }));
  }

  /** A boss with a portrait steps out on the cut-in with its name and title (in its map's colour); the others get their splash picture. */
  async bossIntro(monsterId: string, cutIn: DragonCutIn, state: RunState): Promise<void> {
    const portrait = this.content.monsters[monsterId]?.art?.portrait;
    if (!portrait) return this.hud.splash(bossIntroImages(this.content, monsterId));
    const card = { portrait, kicker: t('boss_intro.kicker'), name: t(`boss_intro.${monsterId}.name`), title: t(`boss_intro.${monsterId}.title`) };
    await cutIn.show({ ...card, accent: state.tide ? TUNING.reach.intro.accent : TUNING.cinder.intro.accent });
  }

  /** Map cues that see every event before the usual playback; true when one of them played it. */
  async before(event: GameEvent, after: RunState): Promise<boolean> {
    return (await this.spirits.play(event, after)) || (await this.frost.before(event, after)) || this.tide.before(event, after);
  }

  /** Bosses stand taller than the rest: numbers go above their heads. */
  private headOffset(uid: number): number {
    const id = this.battle.monsterIdOf(uid);
    return id !== undefined && this.content.monsters[id]?.traits.includes('boss') ? BOSS_HEAD_OFFSET : HEAD_OFFSET;
  }

  private monsterName(uid: number): string {
    const id = this.battle.monsterIdOf(uid);
    return id ? t(`monster.${id}.name`) : '';
  }

  async play(event: GameEvent, after: RunState): Promise<void> {
    const { hud, board, battle, tweener } = this;
    if (await this.difficulty.play(event)) return;
    if (await this.wind.play(event, after)) return;
    if (await this.tide.play(event, after)) return;
    if (await this.frost.play(event, after)) return;
    switch (event.type) {
      case 'RollCombo':
        return this.combos.combo(event);
      case 'TeamShielded':
        return this.combos.shielded(event);
      case 'TileChained':
        return this.combos.chained(event, after);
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
      case 'ForceDiceChanged':
        if (event.delta > 0) hud.log(t('log.force_dice', { n: event.total }));
        return;
      case 'RerollsChanged':
        hud.log(t('log.rerolls', { n: event.total }));
        return;
      case 'FateDrawn':
        hud.log(t(event.good ? 'log.fate_good' : 'log.fate_bad', { name: t(`fate.${event.fateId}.name`) }));
        void board.playAt(after.position, event.good ? 'fx_six_burst' : 'fx_curse_chains');
        await tweener.wait(TUNING.fx.frame * 5);
        return;
      case 'ItemBought':
        hud.log(t('log.bought', { name: t(`shop.${event.itemId}.name`) }));
        return;
      case 'RelicGained':
        hud.log(t('log.relic', { name: t(`relic.${event.relicId}.name`) }));
        return;
      case 'TilePlaced': {
        const tile = after.board[event.index];
        board.sync(after);
        void board.playAt(event.index, 'fx_level_up_beam');
        if (tile) hud.log(t('log.tile_placed', { tile: tileName(tile) }));
        await board.pulse(event.index);
        return;
      }
      case 'FacePlaced':
        hud.log(t('log.face_placed', { name: t(`face.${event.faceId}.name`), face: event.face }));
        return;
      case 'WipePrevented':
        hud.log(t('log.wipe_prevented'));
        return;
      case 'FinalGateRetry':
        hud.log(t('log.final_retry', { n: event.hearts, pct: event.hpPct }));
        battle.fx.float(t('float.final_retry', { pct: event.hpPct }), LAYOUT.battle.centerX, LAYOUT.banner.y, UI_COLOR.warn, TEXT.big);
        await tweener.wait(TUNING.banner.hold);
        return;
      case 'ThornsDamage': {
        const actor = battle.actor(event.target);
        actor?.changeHp(-event.damage);
        sfx(SFX.status.thorns);
        if (actor) battle.fx.float(String(event.damage), actor.x + 30, actor.y - HEAD_OFFSET + 20, UI_COLOR.heal, TEXT.small);
        return;
      }
      case 'PoisonApplied': {
        // A uid can be a unit or an enemy: both are actors on the field.
        const actor = battle.actor(event.uid);
        if (actor) battle.fx.float(t('float.poison'), actor.x, actor.y - this.headOffset(event.uid) - 24, POISON_COLOR, TEXT.small);
        return;
      }
      case 'PoisonTick': {
        const actor = battle.actor(event.uid);
        if (!actor) return;
        actor.changeHp(-event.damage);
        sfx(SFX.status.poison);
        void battle.fx.play('fx_poison_cloud', actor.x, actor.y - 80, 0.7);
        battle.fx.float(String(event.damage), actor.x, actor.y - this.headOffset(event.uid), POISON_COLOR, TEXT.small);
        actor.body.tint = TUNING.poison.tint;
        void tweener.wait(TUNING.hurt.duration).then(() => {
          actor.body.tint = WHITE;
        });
        return;
      }
      case 'MonsterSummoned': {
        hud.log(t('log.summon', { name: t(`monster.${event.enemy.monsterId}.name`) }));
        const source = battle.actor(event.source);
        if (source) void battle.fx.play('fx_summon_circle', source.x - 90, source.y - 40);
        sfx(SFX.summon);
        await battle.addEnemy(event.enemy);
        return;
      }
      case 'MonsterExploded': {
        const actor = battle.actor(event.uid);
        hud.log(t('log.explode', { name: this.monsterName(event.uid) }));
        if (actor) void battle.fx.play('fx_explosion', actor.x, actor.y - 80, 1.6);
        sfx(SFX.explode);
        battle.shake(TUNING.shake.heavy);
        await tweener.wait(TUNING.hurt.hitStop);
        return;
      }
      case 'EnemyHealed': {
        const target = battle.actor(event.target);
        battle.actor(event.source)?.setPose('attack');
        if (target) {
          target.changeHp(event.amount);
          sfx(SFX.heal, { rate: SFX.enemyHealRate });
          void battle.fx.play('fx_holy_heal', target.x, target.y - 90, 0.9);
          battle.fx.float(`+${event.amount}`, target.x, target.y - HEAD_OFFSET, UI_COLOR.warn);
        }
        await tweener.wait(TUNING.attack.stagger);
        battle.actor(event.source)?.setPose('idle');
        return;
      }
      case 'EnemyEnraged': {
        const actor = battle.actor(event.uid);
        hud.log(t('log.enraged', { name: this.monsterName(event.uid) }));
        actor?.setBasePose('enraged');
        sfx(SFX.enrage);
        if (actor) void battle.fx.play('fx_boss_aura', actor.x, actor.y - 60, 1.4);
        await tweener.wait(TUNING.fx.frame * 4);
        return;
      }
      case 'JackpotChanged':
        board.setJackpot(after, event.total);
        return;
      case 'JackpotWon':
        hud.log(t('log.jackpot_won', { n: event.amount }));
        void board.playAt(after.position, 'fx_six_burst');
        void board.playAt(after.position, 'fx_coin_burst');
        await tweener.wait(TUNING.fx.frame * 6);
        return;
      case 'HeartGained':
        hud.setHearts(event.hearts);
        hud.log(t('log.heart_gained', { n: event.hearts }));
        return;
      case 'HazardsPlaced': {
        board.sync(after);
        hud.log(t('log.hazards', { name: t(`hazard.${event.kind}.name`), n: event.indices.length }));
        for (const index of event.indices) void board.playAt(index, 'fx_curse_chains');
        await tweener.wait(TUNING.fx.frame * 5);
        return;
      }
      case 'HazardTriggered':
        board.sync(after);
        board.shake('medium');
        hud.log(t('log.hazard', { name: t(`hazard.${event.kind}.name`) }));
        void board.playAt(event.index, event.kind === 'swamp' ? 'fx_poison_cloud' : 'fx_curse_chains');
        await tweener.wait(TUNING.fx.frame * 5);
        return;
      default:
        return;
    }
  }
}

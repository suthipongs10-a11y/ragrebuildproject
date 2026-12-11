import type { Application } from 'pixi.js';
import type { Content } from '../data/content';
import { setReduceMotion } from '../game/anim/tuning';
import { setBattleStyle } from '../game/duelMode';
import type { GameAssets } from '../game/assets';
import { GameScene } from '../game/GameScene';
import { MenuView, type MenuRow } from '../game/ui/MenuView';
import { LeaderView, type LeaderOption } from '../game/ui/menu/LeaderView';
import { SetupView } from '../game/ui/menu/SetupView';
import { CodexView } from '../game/views/CodexView';
import { openChipTree, pickLoadout, showRefundNotice, type ChipHost } from './chipScreens';
import type { PlatformService } from '../platform';
import { desktopBridge } from '../platform/storage';
import { runLaps, runShards } from '../sim/difficulty';
import { passesGate } from '../sim/wind';
import type { RunState } from '../sim/types';
import type { AudioService } from './audio';
import { creditPages } from './credits';
import type { MusicDirector } from './musicDirector';
import { TitleHost } from './titleHost';
import { resolveLocale, setLocale, t } from './i18n';
import { GLYPHS, Input, type InputAction } from './input';
import { settingsRows, tipFor, unlockHow, unlockName } from './menus';
import { available, recordRun, recordSeen, type Profile } from './profile';
import { boneChipFrame } from '../game/ui/emblems';
import { defaultMapId, nextMapId } from '../sim/maps';
import { defaultRunSetup, type RunSetupChoice } from './runSetup';
import type { SaveService } from './save';
import { SpireSession, type Screen } from './spireSession';

const SEED_RANGE = 0x7fffffff;
/** Lets the result banner land before the summary covers it. */
const RESULT_DELAY_MS = 1600;

/** Everything around the game itself: menus, saving, the profile, sound, input devices. */
export class App {
  private game: GameScene;
  private readonly input: Input;
  /** Open menus, top one last; the game only gets input when this is empty. */
  private readonly screens: Screen[] = [];
  private savedRun: RunState | null = null;
  private readonly spire: SpireSession;
  private readonly title: TitleHost;
  private mainMenu: MenuView | null = null;
  private readonly music: MusicDirector;

  constructor(
    private readonly pixi: Application,
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly platform: PlatformService,
    private readonly save: SaveService,
    private readonly audio: AudioService,
    private profile: Profile,
  ) {
    this.music = audio.attach(content);
    this.spire = new SpireSession({
      assets, audio, save,
      push: (screen) => this.push(screen),
      pop: () => this.pop(),
      closeAll: () => this.closeAll(),
      menu: (title, rows, onBack, body) => this.menu(title, rows, onBack, body),
      openMainMenu: () => this.openMainMenu(),
    });
    this.game = this.createGame();
    this.title = new TitleHost(pixi.stage, content, () => this.profile);
    this.input = new Input((action) => this.handle(action), (device) => this.game.setDevice(device));
    this.input.attach(window);
    pixi.ticker.add((ticker) => {
      this.input.poll(performance.now());
      this.game.update(ticker.deltaMS);
      this.title.update(ticker.deltaMS);
      this.spire.scene?.update(ticker.deltaMS);
      this.screens[this.screens.length - 1]?.update?.(ticker.deltaMS);
    });
    window.addEventListener('blur', () => this.audio.setFocused(false));
    window.addEventListener('focus', () => this.audio.setFocused(true));
    this.applySettings();
  }

  async start(): Promise<void> {
    this.savedRun = await this.save.loadRun();
    await this.spire.load();
    this.openMainMenu();
  }

  private createGame(): GameScene {
    const game = new GameScene(this.content, this.assets, {
      onEvents: (events, state) => {
        this.audio.playEvents(events, state);
        if (recordSeen(this.profile, events, state.board.map((tile) => tile.tileId))) void this.save.saveProfile(this.profile);
      },
      onStable: (state) => {
        // Autosave every time the game hands control back (CLAUDE.md §6).
        this.savedRun = state;
        void this.save.saveRun(state);
        this.music.settle(state);
        this.maybeShowTip(state);
      },
      onEnded: (state) => this.finishRun(state),
      onCue: (id, rate) => this.audio.play(id, rate),
      onShown: (event, state) => this.music.shown(event, state),
      onSpeed: (speed) => {
        this.profile.settings.gameSpeed = speed;
        this.audio.apply(this.profile.settings);
        void this.save.saveProfile(this.profile);
      },
    });
    this.pixi.stage.addChildAt(game, 0);
    return game;
  }

  private applySettings(): void {
    const s = this.profile.settings;
    setLocale(resolveLocale(s.language === 'auto' ? this.platform.getLanguage() : s.language));
    setReduceMotion(s.reduceMotion);
    setBattleStyle(s.battleStyle);
    this.audio.apply(s);
    this.game.setSpeed(s.gameSpeed);
  }

  // ---------- screens ----------

  private push(screen: Screen): void {
    // Menus only dim what is under them; hide the previous menu so it cannot show through (the Spire scene stays visible under pause).
    const below = this.screens[this.screens.length - 1];
    if (below && below !== this.spire.scene) below.visible = false;
    this.screens.push(screen);
    this.pixi.stage.addChild(screen);
    this.syncTitle();
  }

  private pop(): void {
    const screen = this.screens.pop();
    if (screen) this.pixi.stage.removeChild(screen);
    const below = this.screens[this.screens.length - 1];
    if (below) below.visible = true;
    this.syncTitle();
  }

  /** The title scene plays only under the main menu with no run on screen; it freezes while another screen covers it. */
  private syncTitle(): void {
    const main = this.mainMenu !== null && this.screens[0] === this.mainMenu;
    this.title.sync(main, this.screens[this.screens.length - 1] !== this.mainMenu);
  }

  private closeAll(): void {
    while (this.screens.length > 0) this.pop();
  }

  private handle(action: InputAction): void {
    if (action === 'confirm' || action === 'alt') this.audio.play('click');
    const top = this.screens[this.screens.length - 1];
    if (top && top === this.spire.scene && action === 'pause') return this.spire.openPause();
    if (top) return top.handle(action);
    if (action === 'pause') {
      if (!this.game.inventory.handle(action)) this.openPause();
      return;
    }
    this.game.handle(action);
  }

  private menu(title: string, rows: MenuRow[], onBack: (() => void) | null, body = ''): void {
    this.push(new MenuView(title, rows, onBack, body));
  }

  private openMainMenu(): void {
    this.closeAll();
    this.music.title();
    const run = this.savedRun;
    const rows: MenuRow[] = [];
    if (run) {
      rows.push({
        label: t('menu.continue'),
        primary: true,
        hint: () => t('menu.continue_hint', { lap: run.lap, turn: run.turn, leader: t(`leader.${run.leaderId}.name`) }),
        activate: () => {
          this.closeAll();
          this.game.resume(run);
        },
      });
    }
    rows.push(
      { label: t('menu.new_run'), primary: !run, tone: 'green', activate: () => this.openRunSetup() },
      { label: t('menu.chip_tree'), activate: () => this.openChipTree() },
      { label: t('menu.codex'), activate: () => this.openCodex() },
      { label: t('menu.settings'), activate: () => this.openSettings() },
      { label: t('menu.credits'), activate: () => this.openCredits(0) },
    );
    // The Spire is shelved while the board mode gets the attention; it stays reachable for development.
    if (import.meta.env.DEV) rows.push({ label: t('menu.spire'), activate: () => {
      this.music.spire();
      this.spire.openEntry();
    } });
    if (desktopBridge()) rows.push({ label: t('menu.quit'), tone: 'red', activate: () => this.platform.quit() });
    const note = this.save.profileWasReset ? `${t('menu.save_reset')}\n` : '';
    const tail = { text: t('menu.shards', { n: this.profile.shards }), frame: boneChipFrame(this.profile.shards) };
    const view = new MenuView(t('menu.title'), rows, null, `${note}${t('menu.profile', { runs: this.profile.runs, wins: this.profile.wins })}`, tail, 'title');
    this.mainMenu = view;
    this.push(view);
    // The rebuilt Bone Chip tree refunded old perks: say so once, over the menu.
    showRefundNotice(this.chipHost);
  }

  /** The credits, a page at a time: the game's own with the music, then the sound packs. */
  private openCredits(page: number): void {
    const pages = creditPages(this.audio.credits());
    const rows: MenuRow[] = [];
    if (page < pages.length - 1) rows.push({ label: t('credits.next', { page: page + 2, pages: pages.length }), primary: true, activate: () => {
      this.pop();
      this.openCredits(page + 1);
    } });
    rows.push({ label: t('menu.back'), back: true, activate: () => this.pop() });
    this.menu(t('credits.title'), rows, () => this.pop(), pages[page] ?? '');
  }

  private openCodex(): void {
    const glyphs = GLYPHS[this.input.device];
    this.push(new CodexView(this.content, this.assets, this.profile, t('codex.switch', { alt: glyphs.alt, cancel: glyphs.cancel }), () => this.pop()));
  }

  private get chipHost(): ChipHost {
    return { content: this.content, assets: this.assets, save: this.save, profile: () => this.profile, push: (s) => this.push(s), pop: () => this.pop(), menu: (title, rows, onBack, body) => this.menu(title, rows, onBack, body) };
  }

  private openChipTree(): void {
    openChipTree(this.chipHost);
  }

  private openSettings(): void {
    const rebuild = (): void => {
      this.pop();
      this.openSettings();
    };
    const rows = settingsRows({
      settings: this.profile.settings,
      isDesktop: desktopBridge() !== null,
      isDev: import.meta.env.DEV,
      changed: (what) => {
        this.applySettings();
        void this.save.saveProfile(this.profile);
        if (what === 'window') void desktopBridge()?.setWindowMode(this.profile.settings.windowMode);
        if (what === 'language') {
          // Every label on screen was built in the old language: rebuild the game view and the menus under this one.
          this.rebuildForLanguage();
          rebuild();
        }
      },
      resetSave: () => {
        void this.save.resetAll().then((fresh) => {
          this.profile = fresh;
          this.savedRun = null;
          this.spire.forget();
          this.applySettings();
          this.rebuildForLanguage();
          this.openMainMenu();
        });
      },
      back: () => this.pop(),
    });
    this.menu(t('settings.title'), rows, () => this.pop());
  }

  /** Text objects are created once, so a language change means building the views again. */
  private rebuildForLanguage(): void {
    const running = this.game.current;
    this.pixi.stage.removeChild(this.game);
    this.game = this.createGame();
    this.game.setDevice(this.input.device);
    this.game.setSpeed(this.profile.settings.gameSpeed);
    if (running && running.phase !== 'ended') this.game.resume(running);
    // The menus that were open under the settings screen are stale too.
    const inGame = this.screens.length > 1 && running !== null && running.phase !== 'ended' && this.savedRun === running;
    const settings = this.screens.pop();
    this.closeAll();
    if (inGame) this.openPause();
    else this.openMainMenu();
    if (settings) this.screens.push(settings);
    this.syncTitle();
  }

  private openPause(): void {
    const state = this.game.current;
    if (!state || state.phase === 'ended' || this.game.phase === 'busy') return;
    let armed = false;
    this.menu(
      t('pause.title'),
      [
        { label: t('pause.resume'), primary: true, activate: () => this.pop() },
        { label: t('menu.settings'), activate: () => this.openSettings() },
        { label: t('pause.to_menu'), activate: () => this.openMainMenu() },
        {
          label: t('pause.abandon'),
          tone: 'red',
          value: () => (armed ? t('pause.abandon_confirm') : ''),
          activate: () => {
            if (armed) {
              this.savedRun = null;
              void this.save.clearRun();
              this.openMainMenu();
            }
            armed = !armed;
          },
        },
      ],
      () => this.pop(),
    );
  }

  // ---------- starting a run ----------

  private openRunSetup(): void {
    this.push(new SetupView(this.content, this.profile, (pick) => this.chooseLeader(pick), () => this.pop()));
  }

  private chooseLeader(pick: RunSetupChoice): void {
    const unlocked = available(this.content, this.profile, 'leader');
    const options = Object.values(this.content.leaders).map((leader): LeaderOption => {
      const open = unlocked.includes(leader.id);
      return {
        id: leader.id,
        portrait: this.assets.frame(leader.portrait),
        tag: open ? t(`skill.${leader.id}.name`) : t('setup.locked'),
        name: t(`leader.${leader.id}.name`),
        body: open ? t(`leader.${leader.id}.desc`) : unlockHow(this.content, 'leader', leader.id),
        open,
      };
    });
    this.push(new LeaderView(t('ui.choose_leader'), options, (id) => this.chooseLoadout(pick, id), () => this.pop()));
  }

  /** Asks for a loadout when the tree offers one, then starts the run. */
  private chooseLoadout(options: RunSetupChoice, leaderId?: string): void {
    pickLoadout(this.chipHost, (loadout) => this.beginRun(options, leaderId, loadout));
  }

  /** Starts a fresh run from a setup pick; no leader means the starting one. */
  private beginRun(options: RunSetupChoice, leaderId?: string, loadout: string | null = null): void {
    this.closeAll();
    void this.save.clearRun();
    void this.game.startRun(Math.floor(Math.random() * SEED_RANGE), {
      leaderId: leaderId ?? this.content.rules.startingLeader,
      ascension: options.ascension,
      boardId: options.boardId,
      difficulty: options.difficulty,
      mapId: options.mapId,
      perks: [...this.profile.perks],
      forks: { ...this.profile.forks },
      ...(loadout === null ? {} : { loadout }),
      rewardTiles: available(this.content, this.profile, 'tile'),
      rewardFaces: available(this.content, this.profile, 'face'),
    });
  }

  // ---------- during and after a run ----------

  private maybeShowTip(state: RunState): void {
    const tip = tipFor(state.phase, passesGate(this.content, state, state.turnState.roll ?? 0), state.board.some((tile) => tile.hazard !== null), state.turn, this.profile, state.board.some((tile) => tile.frost !== undefined), state.tide !== undefined, state.nextElites !== undefined || state.enemies.some((e) => e.affixes !== undefined && e.hp > 0));
    if (!tip) return;
    this.profile.tips.push(tip);
    void this.save.saveProfile(this.profile);
    this.menu(t('tip.title'), [{ label: t('tip.ok'), primary: true, activate: () => this.pop() }], () => this.pop(), t(`tip.${tip}`));
  }

  private finishRun(state: RunState): void {
    const won = state.result === 'won';
    const { unlocked, ascensionUp, shards, difficultyUnlocked: opened, mapsUnlocked } = recordRun(this.content, this.profile, { won, lap: state.lap, ascension: state.ascension, difficulty: state.difficulty, map: state.map });
    this.savedRun = null;
    void this.save.clearRun();
    void this.save.saveProfile(this.profile);
    const lines = [won ? t('result.body_won', { level: state.ascension }) : t('result.body_lost', { lap: state.lap, total: runLaps(this.content, state).length })];
    if (unlocked.length > 0) lines.push(t('result.unlocked', { list: unlocked.map(unlockName).join(', ') }));
    if (ascensionUp) lines.push(t('result.ascension', { level: this.profile.ascensionUnlocked }));
    const reward = runShards(this.content, state.difficulty, won, state.lap).breakdown;
    const bonus = reward.winBonus > 0 ? t('result.shards_bonus', { win: reward.winBonus }) : '';
    lines.push(`${t('result.shards', { shards })}\n${t('result.shards_detail', { laps: reward.laps, perLap: reward.perLap, bonus, mult: reward.multiplier })}`);
    if (opened) lines.push(t('result.difficulty_unlocked', { name: t(`difficulty.${opened}.name`) }));
    for (const id of mapsUnlocked) lines.push(t('result.map_unlocked', { name: t(`map.${id}.name`) }));
    const next = nextMapId(this.content, this.profile, state.map ?? defaultMapId(this.content));
    const nextRow: MenuRow[] = next === null ? [] : [{ label: t('result.next_map', { name: t(`map.${next}.name`) }), primary: true, activate: () => this.chooseLoadout(defaultRunSetup(this.content, this.profile, next)) }];
    setTimeout(() => {
      this.menu(
        t(won ? 'result.won' : 'result.lost'),
        [
          ...nextRow,
          { label: t('result.again'), tone: 'green', activate: () => {
            this.closeAll();
            this.openRunSetup();
          } },
          { label: t('result.menu'), activate: () => this.openMainMenu() },
        ],
        null,
        lines.join('\n\n'),
      );
    }, RESULT_DELAY_MS);
  }
}

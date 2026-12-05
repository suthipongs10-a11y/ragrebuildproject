import type { Application, Container } from 'pixi.js';
import type { Content } from '../data/content';
import { loadSpireContent, type SpireContent } from '../data/spireContent';
import { setReduceMotion } from '../game/anim/tuning';
import type { GameAssets } from '../game/assets';
import { GameScene } from '../game/GameScene';
import { spireLogo } from '../game/spire/SpireArt';
import { SpireScene } from '../game/spire/SpireScene';
import { heroSummary } from '../game/spire/spireText';
import { MenuView, type MenuRow } from '../game/ui/MenuView';
import { ChoiceOverlay, type ChoiceCard } from '../game/views/ChoiceOverlay';
import { CodexView } from '../game/views/CodexView';
import type { PlatformService } from '../platform';
import { desktopBridge } from '../platform/storage';
import type { RunState } from '../sim/types';
import type { AudioService } from './audio';
import { resolveLocale, setLocale, t } from './i18n';
import { GLYPHS, Input, type InputAction } from './input';
import { ascensionText, settingsRows, tipFor, unlockHow, unlockName } from './menus';
import { available, recordRun, recordSeen, type Profile } from './profile';
import type { SaveService } from './save';

const SEED_RANGE = 0x7fffffff;
/** Lets the result banner land before the summary covers it. */
const RESULT_DELAY_MS = 1600;

interface Screen extends Container {
  handle(action: InputAction): void;
}

/** Everything around the game itself: menus, saving, the profile, sound, input devices. */
export class App {
  private game: GameScene;
  private readonly input: Input;
  private readonly leaderCards: ChoiceOverlay;
  /** Open menus, top one last; the game only gets input when this is empty. */
  private readonly screens: Screen[] = [];
  private savedRun: RunState | null = null;
  private spire: SpireScene | null = null;
  private spireContent: SpireContent | null = null;
  private spireTeam: string[] = [];

  constructor(
    private readonly pixi: Application,
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly platform: PlatformService,
    private readonly save: SaveService,
    private readonly audio: AudioService,
    private profile: Profile,
  ) {
    this.game = this.createGame();
    this.leaderCards = new ChoiceOverlay(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'));
    this.input = new Input((action) => this.handle(action), (device) => this.game.setDevice(device));
    this.input.attach(window);
    pixi.ticker.add((ticker) => {
      this.input.poll(performance.now());
      this.game.update(ticker.deltaMS);
      this.spire?.update(ticker.deltaMS);
    });
    window.addEventListener('blur', () => this.audio.setFocused(false));
    window.addEventListener('focus', () => this.audio.setFocused(true));
    this.applySettings();
  }

  async start(): Promise<void> {
    this.savedRun = await this.save.loadRun();
    this.openMainMenu();
  }

  private createGame(): GameScene {
    const game = new GameScene(this.content, this.assets, {
      onEvents: (events, state) => {
        this.audio.playEvents(events);
        if (recordSeen(this.profile, events, state.board.map((tile) => tile.tileId))) void this.save.saveProfile(this.profile);
      },
      onStable: (state) => {
        // Autosave every time the game hands control back (CLAUDE.md §6).
        this.savedRun = state;
        void this.save.saveRun(state);
        this.maybeShowTip(state);
      },
      onEnded: (state) => this.finishRun(state),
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
    this.audio.apply(s);
    this.game.setSpeed(s.gameSpeed);
  }

  // ---------- screens ----------

  private push(screen: Screen): void {
    this.screens.push(screen);
    this.pixi.stage.addChild(screen);
  }

  private pop(): void {
    const screen = this.screens.pop();
    if (screen) this.pixi.stage.removeChild(screen);
  }

  private closeAll(): void {
    while (this.screens.length > 0) this.pop();
  }

  private handle(action: InputAction): void {
    if (action === 'confirm' || action === 'alt') this.audio.play('click');
    const top = this.screens[this.screens.length - 1];
    if (top && top === this.spire && action === 'pause') return this.openSpirePause();
    if (top) return top.handle(action);
    if (action === 'pause') return this.openPause();
    this.game.handle(action);
  }

  private menu(title: string, rows: MenuRow[], onBack: (() => void) | null, body = ''): void {
    this.push(new MenuView(title, rows, onBack, body));
  }

  private openMainMenu(): void {
    this.closeAll();
    const run = this.savedRun;
    const rows: MenuRow[] = [];
    if (run) {
      rows.push({
        label: t('menu.continue'),
        hint: () => t('menu.continue_hint', { lap: run.lap, turn: run.turn, leader: t(`leader.${run.leaderId}.name`) }),
        activate: () => {
          this.closeAll();
          this.game.resume(run);
        },
      });
    }
    rows.push(
      { label: t('menu.new_run'), activate: () => this.openRunSetup() },
      { label: t('menu.spire'), activate: () => this.openSpireSetup() },
      { label: t('menu.codex'), activate: () => this.openCodex() },
      { label: t('menu.settings'), activate: () => this.openSettings() },
      { label: t('menu.credits'), activate: () => this.menu(t('credits.title'), [{ label: t('menu.back'), activate: () => this.pop() }], () => this.pop(), t('credits.body')) },
    );
    if (desktopBridge()) rows.push({ label: t('menu.quit'), activate: () => this.platform.quit() });
    const note = this.save.profileWasReset ? `${t('menu.save_reset')}\n` : '';
    this.menu(t('menu.title'), rows, null, `${note}${t('menu.profile', { runs: this.profile.runs, wins: this.profile.wins })}`);
  }

  // ---------- the Spire mode ----------

  private openSpireSetup(): void {
    const content = (this.spireContent ??= loadSpireContent());
    const need = content.rules.teamStart;
    if (this.spireTeam.length !== need) this.spireTeam = Object.keys(content.heroes).slice(0, need);
    const reopen = (): void => {
      this.pop();
      this.openSpireSetup();
    };
    const rows: MenuRow[] = Object.values(content.heroes).map((hero) => ({
      label: t(`spire.hero.${hero.id}`),
      value: () => (this.spireTeam.includes(hero.id) ? t('spire.picked') : ''),
      hint: () => heroSummary(hero),
      activate: () => {
        // Picking a fourth pushes the oldest pick out, so the party is always the right size.
        this.spireTeam = this.spireTeam.includes(hero.id) ? this.spireTeam.filter((id) => id !== hero.id) : [...this.spireTeam, hero.id].slice(-need);
        reopen();
      },
    }));
    rows.push({ label: t('spire.start'), enabled: this.spireTeam.length === need, activate: () => this.startSpire(content) }, { label: t('spire.back'), activate: () => this.pop() });
    const view = new MenuView(t('spire.pick_team', { n: need }), rows, () => this.pop());
    const logo = spireLogo(this.assets);
    if (logo) view.addChild(logo);
    this.push(view);
  }

  private startSpire(content: SpireContent): void {
    this.closeAll();
    // The zone scenes are big and only this mode uses them, so they load on first entry.
    void this.assets.loadImages(content.zones.flatMap((zone) => [`bg_${zone.theme}`, ...zone.boss.map((id) => `${content.enemies[id]?.sprite ?? ''}_intro`)]).concat(['ui_spire_victory', 'ui_spire_defeat'])).then(() => this.enterSpire(content));
  }

  private enterSpire(content: SpireContent): void {
    const scene = new SpireScene(content, this.assets, {
      sound: (id) => this.audio.play(id),
      exit: (again) => {
        this.spire = null;
        if (again) this.startSpire(content);
        else this.openMainMenu();
      },
    }, Math.floor(Math.random() * SEED_RANGE), this.spireTeam);
    this.spire = scene;
    this.push(scene);
  }

  private openSpirePause(): void {
    this.menu(t('spire.ui.quit_run'), [
      { label: t('spire.ui.no'), activate: () => this.pop() },
      { label: t('spire.ui.yes'), activate: () => { this.spire = null; this.openMainMenu(); } },
    ], () => this.pop());
  }

  private openCodex(): void {
    const glyphs = GLYPHS[this.input.device];
    this.push(new CodexView(this.content, this.assets, this.profile, t('codex.switch', { alt: glyphs.alt, cancel: glyphs.cancel }), () => this.pop()));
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
  }

  private openPause(): void {
    const state = this.game.current;
    if (!state || state.phase === 'ended' || this.game.phase === 'busy') return;
    let armed = false;
    this.menu(
      t('pause.title'),
      [
        { label: t('pause.resume'), activate: () => this.pop() },
        { label: t('menu.settings'), activate: () => this.openSettings() },
        { label: t('pause.to_menu'), activate: () => this.openMainMenu() },
        {
          label: t('pause.abandon'),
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
    const boards = available(this.content, this.profile, 'board');
    let ascension = 0;
    let board = boards[0] ?? this.content.rules.startingBoard;
    const start = (): void => this.chooseLeader({ ascension, boardId: board });
    // Nothing to set up until the player has unlocked a choice.
    if (this.profile.ascensionUnlocked === 0 && boards.length <= 1) return start();
    const rows: MenuRow[] = [];
    if (this.profile.ascensionUnlocked > 0) {
      rows.push({
        label: t('setup.ascension'),
        value: () => String(ascension),
        hint: () => ascensionText(ascension),
        adjust: (direction) => {
          ascension = Math.min(this.profile.ascensionUnlocked, Math.max(0, ascension + direction));
        },
      });
    }
    if (boards.length > 1) {
      rows.push({
        label: t('setup.board'),
        value: () => t(`board.${board}.name`),
        adjust: (direction) => {
          board = boards[(boards.indexOf(board) + direction + boards.length) % boards.length] ?? board;
        },
      });
    }
    rows.push({ label: t('setup.start'), activate: start }, { label: t('menu.back'), activate: () => this.pop() });
    this.menu(t('setup.title'), rows, () => this.pop());
  }

  private chooseLeader(options: { ascension: number; boardId: string }): void {
    const unlocked = available(this.content, this.profile, 'leader');
    const cards = Object.values(this.content.leaders).map((leader): ChoiceCard => {
      const open = unlocked.includes(leader.id);
      return {
        icon: this.assets.frame(leader.portrait),
        tag: open ? t(`skill.${leader.id}.name`) : t('setup.locked'),
        title: t(`leader.${leader.id}.name`),
        body: open ? t(`leader.${leader.id}.desc`) : unlockHow(this.content, 'leader', leader.id),
        footer: '',
        enabled: open,
        onPick: () => {
          this.closeAll();
          void this.save.clearRun();
          void this.game.startRun(Math.floor(Math.random() * SEED_RANGE), {
            leaderId: leader.id,
            ascension: options.ascension,
            boardId: options.boardId,
            rewardTiles: available(this.content, this.profile, 'tile'),
            rewardFaces: available(this.content, this.profile, 'face'),
          });
        },
      };
    });
    this.leaderCards.show(t('ui.choose_leader'), cards, [{ label: t('menu.back'), enabled: true, onPress: () => this.pop() }]);
    this.push(this.leaderCards);
  }

  // ---------- during and after a run ----------

  private maybeShowTip(state: RunState): void {
    const landing = state.position + (state.turnState.roll ?? 0);
    const tip = tipFor(state.phase, landing >= state.board.length, state.board.some((tile) => tile.hazard !== null), state.turn, this.profile);
    if (!tip) return;
    this.profile.tips.push(tip);
    void this.save.saveProfile(this.profile);
    this.menu(t('tip.title'), [{ label: t('tip.ok'), activate: () => this.pop() }], () => this.pop(), t(`tip.${tip}`));
  }

  private finishRun(state: RunState): void {
    const won = state.result === 'won';
    const { unlocked, ascensionUp } = recordRun(this.content, this.profile, { won, lap: state.lap, ascension: state.ascension });
    this.savedRun = null;
    void this.save.clearRun();
    void this.save.saveProfile(this.profile);
    const lines = [won ? t('result.body_won', { level: state.ascension }) : t('result.body_lost', { lap: state.lap, total: this.content.laps.length })];
    if (unlocked.length > 0) lines.push(t('result.unlocked', { list: unlocked.map(unlockName).join(', ') }));
    if (ascensionUp) lines.push(t('result.ascension', { level: this.profile.ascensionUnlocked }));
    setTimeout(() => {
      this.menu(
        t(won ? 'result.won' : 'result.lost'),
        [
          { label: t('result.again'), activate: () => {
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

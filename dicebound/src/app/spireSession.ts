import type { Container } from 'pixi.js';
import { loadSpireContent, type SpireContent } from '../data/spireContent';
import type { GameAssets } from '../game/assets';
import { spireLogo } from '../game/spire/SpireArt';
import { SpireScene } from '../game/spire/SpireScene';
import { heroSummary } from '../game/spire/spireText';
import { MenuView, type MenuRow } from '../game/ui/MenuView';
import type { SpireState } from '../sim/spire/types';
import type { AudioService } from './audio';
import { t } from './i18n';
import type { InputAction } from './input';
import type { SaveService } from './save';

const SEED_RANGE = 0x7fffffff;

export interface Screen extends Container {
  handle(action: InputAction): void;
  /** Optional per-frame hook for screens that animate (the Bone Chip tree). */
  update?(deltaMs: number): void;
}

/** What the session needs from App: the screen stack and the way back to the main menu. */
export interface SpireHost {
  assets: GameAssets;
  audio: AudioService;
  save: SaveService;
  push(screen: Screen): void;
  pop(): void;
  closeAll(): void;
  menu(title: string, rows: MenuRow[], onBack: (() => void) | null, body?: string): void;
  openMainMenu(): void;
}

/** The Spire mode around its scene: setup menus, autosave, continue, and clearing the save when a run is over. */
export class SpireSession {
  scene: SpireScene | null = null;
  private content: SpireContent | null = null;
  private team: string[] = [];
  /** The run offered by "Continue"; null when there is none worth offering. */
  private saved: SpireState | null = null;
  /** Writes go one after another so a late "clear" can never be overtaken by an earlier "save". */
  private writes: Promise<void> = Promise.resolve();

  constructor(private readonly host: SpireHost) {}

  private spireContent(): SpireContent {
    return (this.content ??= loadSpireContent());
  }

  async load(): Promise<void> {
    this.saved = await this.host.save.loadSpireRun(this.spireContent());
  }

  forget(): void {
    this.saved = null;
  }

  private queue(job: () => Promise<void>): void {
    this.writes = this.writes.then(job).catch(() => undefined);
  }

  private persist(state: SpireState): void {
    if (state.phase === 'ended') {
      this.saved = null;
      this.queue(() => this.host.save.clearSpireRun());
      return;
    }
    this.saved = state;
    this.queue(() => this.host.save.saveSpireRun(state));
  }

  private discard(): void {
    this.saved = null;
    this.queue(() => this.host.save.clearSpireRun());
  }

  /** The main menu's Spire row: straight to the party picker, unless there is a run to continue. */
  openEntry(): void {
    const run = this.saved;
    if (!run) return this.openSetup();
    this.host.menu(t('menu.spire'), [
      { label: t('spire.continue', { floor: run.floor }), activate: () => this.resume(run) },
      { label: t('menu.new_run'), activate: () => this.openSetup() },
      { label: t('spire.back'), activate: () => this.host.pop() },
    ], () => this.host.pop());
  }

  private openSetup(): void {
    const content = this.spireContent();
    const need = content.rules.teamStart;
    if (this.team.length !== need) this.team = Object.keys(content.heroes).slice(0, need);
    const reopen = (): void => {
      this.host.pop();
      this.openSetup();
    };
    const rows: MenuRow[] = Object.values(content.heroes).map((hero) => ({
      label: t(`spire.hero.${hero.id}`),
      value: () => (this.team.includes(hero.id) ? t('spire.picked') : ''),
      hint: () => heroSummary(hero),
      activate: () => {
        // Picking a fourth pushes the oldest pick out, so the party is always the right size.
        this.team = this.team.includes(hero.id) ? this.team.filter((id) => id !== hero.id) : [...this.team, hero.id].slice(-need);
        reopen();
      },
    }));
    rows.push({ label: t('spire.start'), primary: true, enabled: this.team.length === need, activate: () => this.begin() }, { label: t('spire.back'), back: true, activate: () => this.host.pop() });
    const view = new MenuView(t('spire.pick_team', { n: need }), rows, () => this.host.pop());
    const logo = spireLogo(this.host.assets);
    if (logo) view.addChild(logo);
    this.host.push(view);
  }

  /** The zone scenes are big and only this mode uses them, so they load on first entry. */
  private loadImages(content: SpireContent): Promise<void> {
    const ids = content.zones.flatMap((zone) => [`bg_${zone.theme}`, ...zone.boss.map((id) => `${content.enemies[id]?.sprite ?? ''}_intro`)]).concat(['ui_spire_victory', 'ui_spire_defeat']);
    return this.host.assets.loadImages(ids);
  }

  private begin(): void {
    const content = this.spireContent();
    this.host.closeAll();
    void this.loadImages(content).then(() => {
      const scene = SpireScene.start(content, this.host.assets, this.hooks(), Math.floor(Math.random() * SEED_RANGE), this.team);
      this.show(scene);
      // A new run replaces the old save as soon as it exists, not only after its first action.
      this.persist(scene.current);
    });
  }

  private resume(state: SpireState): void {
    const content = this.spireContent();
    this.host.closeAll();
    void this.loadImages(content).then(() => this.show(new SpireScene(content, this.host.assets, this.hooks(), state)));
  }

  private show(scene: SpireScene): void {
    this.scene = scene;
    this.host.push(scene);
  }

  private hooks(): ConstructorParameters<typeof SpireScene>[2] {
    return {
      sound: (id) => this.host.audio.play(id),
      saved: (state) => this.persist(state),
      exit: (again) => {
        this.scene = null;
        if (again) this.begin();
        else this.host.openMainMenu();
      },
    };
  }

  /** Back to the menu keeps the save; abandoning is the only way out that deletes it. */
  openPause(): void {
    this.host.menu(t('spire.ui.quit_run'), [
      { label: t('spire.ui.no'), activate: () => this.host.pop() },
      { label: t('pause.to_menu'), activate: () => this.leave() },
      { label: t('spire.ui.yes'), activate: () => { this.discard(); this.leave(); } },
    ], () => this.host.pop());
  }

  private leave(): void {
    this.scene = null;
    this.host.openMainMenu();
  }
}

import type { Container } from 'pixi.js';
import type { Content } from '../data/content';
import { TitleScene } from '../game/title/TitleScene';
import type { MapProgress } from '../sim/maps';

/** Index just above the game view: the title scene covers it and sits under every menu. */
const ABOVE_GAME = 1;

/**
 * Owns the animated title scene. It exists only while the main menu is the bottom screen (so no run is on screen),
 * freezes while another screen is open on top, and is freed the moment a run starts.
 */
export class TitleHost {
  private scene: TitleScene | null = null;

  constructor(
    private readonly stage: Container,
    private readonly content: Content,
    private readonly progress: () => MapProgress,
  ) {}

  get running(): boolean {
    return this.scene !== null;
  }

  /** `show`: the main menu is up with no run on screen. `paused`: some other screen covers the main menu. */
  sync(show: boolean, paused: boolean): void {
    if (!show) {
      if (this.scene) {
        this.stage.removeChild(this.scene);
        this.scene.destroy({ children: true });
        this.scene = null;
      }
      return;
    }
    if (!this.scene) {
      this.scene = new TitleScene(this.content, this.progress());
      this.stage.addChildAt(this.scene, Math.min(ABOVE_GAME, this.stage.children.length));
    }
    this.scene.setPaused(paused);
  }

  update(deltaMs: number): void {
    this.scene?.update(deltaMs);
  }
}

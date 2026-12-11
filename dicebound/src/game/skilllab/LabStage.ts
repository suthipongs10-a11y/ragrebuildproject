import { Container, Graphics } from 'pixi.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { Content } from '../../data/content';
import { lapsFor } from '../../sim/difficulty';
import type { GameEvent, RunState } from '../../sim/types';
import { Tweener } from '../anim/tween';
import { setArtStore } from '../artStore';
import type { GameAssets } from '../assets';
import { EventPlayer } from '../EventPlayer';
import { LAYOUT } from '../layout';
import { COLOR } from '../theme';
import { CharmBar } from '../ui/charms/CharmBar';
import { CharmOffer } from '../ui/charms/CharmOffer';
import { BattleView } from '../views/BattleView';
import { BoardView } from '../views/BoardView';
import { HudView } from '../views/HudView';
import { sfx } from '../sfx/sfx';

/**
 * The game screen without its controls: the same board, battle panel, HUD and EventPlayer the GameScene builds, so
 * every cue plays exactly as in a run. The lab feeds it lab states and their events; nothing here edits a state.
 */
export class LabStage extends Container {
  readonly tweener = new Tweener();
  readonly battle: BattleView;
  readonly player: EventPlayer;
  private readonly board: BoardView;
  private readonly hud: HudView;
  private token = 0;

  constructor(private readonly content: Content, assets: GameAssets) {
    super();
    setArtStore(assets);
    this.addChild(new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill(COLOR.background));
    const theme = lapsFor(content, 'normal')[0]?.theme ?? '';
    const none = (): void => undefined;
    this.board = new BoardView(content, assets, this.tweener, `board_${theme}`, none, none);
    this.board.position.set(LAYOUT.board.x, LAYOUT.board.y);
    this.battle = new BattleView(content, assets, this.tweener, `bg_${theme}`);
    this.battle.position.set(LAYOUT.battle.x, LAYOUT.battle.y);
    this.hud = new HudView(content, assets, this.tweener, none);
    const charms = { bar: new CharmBar(content, assets, this.tweener), offer: new CharmOffer(content, assets, this.tweener) };
    // Sounds go through the same sink as the game's (the lab page installs its player there).
    this.player = new EventPlayer(content, this.tweener, this.board, this.battle, this.hud, (id, rate) => sfx(id, { rate }), charms);
    this.addChild(this.battle, this.board, this.hud, charms.bar, charms.offer, this.player.spiritStage, this.player.dragonCutIn, this.player.pathCutIn);
  }

  update(deltaMs: number): void {
    this.tweener.tick(deltaMs);
    this.battle.update(deltaMs * this.tweener.speed);
    this.board.update(deltaMs);
    this.hud.update(deltaMs, this.tweener.speed);
    this.player.update(deltaMs, this.tweener.speed);
  }

  /** A fresh field: every fighter rebuilt from `state` (the monsters walk in again). */
  reset(state: RunState): void {
    this.token++;
    this.battle.clear();
    this.hud.clearLog();
    this.player.paths.ultimate.newFight();
    this.sync(state);
  }

  /** The state is the truth after a step, as in GameScene. */
  sync(state: RunState): void {
    this.board.sync(state);
    this.battle.syncTeam(state);
    this.battle.syncEnemies(state);
    this.hud.sync(state);
    this.player.paths.sync(state);
  }

  /**
   * Plays `events`, then syncs to `after` unless `keepMarks` (scripted cues: their status icons are not in the state, a
   * sync would take them off again). Returns false when a reset came in meanwhile (the caller stops a fight).
   */
  async play(events: GameEvent[], after: RunState, keepMarks = false): Promise<boolean> {
    const mine = this.token;
    await this.player.play(events, after);
    if (mine !== this.token) return false;
    if (!keepMarks) this.sync(after);
    return true;
  }
}

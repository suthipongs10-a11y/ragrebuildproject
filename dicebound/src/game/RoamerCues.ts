import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { t } from '../app/i18n';
import type { Tweener } from './anim/tween';
import type { GameAssets } from './assets';
import { BountyCues } from './roamer/BountyCues';
import { MeetCues } from './roamer/MeetCues';
import { RoamerLayer } from './roamer/RoamerLayer';
import { WandererCues } from './roamer/WandererCues';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

/**
 * The board's roamers on screen: the Gadabout Purse and the wanderers. Owns their layer on the board and plays
 * their events (and the gold and dust they move); `sync` rebuilds everything from the state after every batch and
 * on a loaded save, so nothing is ever left standing that the state does not have.
 */
export class RoamerCues {
  readonly layer: RoamerLayer;
  private readonly bounty: BountyCues;
  private readonly walkers: WandererCues;
  private readonly meets: MeetCues;

  constructor(
    content: Content,
    assets: GameAssets,
    tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    cue: (id: string) => void,
  ) {
    this.layer = new RoamerLayer(content, assets, board);
    this.bounty = new BountyCues(content, tweener, board, hud, this.layer, cue);
    this.walkers = new WandererCues(tweener, board, hud, this.layer, cue);
    this.meets = new MeetCues(tweener, board, hud, this.layer, this.walkers, cue);
  }

  /** Between batches: positions, intents, tags and the purse hint as the state has them. Busy: only the hint goes out. */
  sync(state: RunState, busy: boolean): void {
    if (!busy) this.layer.sync(state);
    else this.layer.mount();
    this.bounty.sync(state, busy);
  }

  update(deltaMs: number): void {
    this.layer.update(deltaMs);
  }

  /** A new run or a loaded save: the board is cleared; the next sync (or the run's first events) fills it again. */
  reset(): void {
    this.layer.clear();
    this.meets.stealing = false;
  }

  /** True when the event was the roamers' (or gold and dust they moved). */
  async play(event: GameEvent): Promise<boolean> {
    switch (event.type) {
      case 'PawnMoved':
        // The pawn leaves its tile: whoever shared it takes the middle again (the walk itself is the living board's).
        this.layer.pawnTile = null;
        this.layer.setExcited(false);
        this.layer.hint.show('', false);
        this.layer.layout(true);
        return false;
      case 'TileLanded':
        this.layer.pawnTile = event.index;
        this.layer.layout(true);
        return false;
      case 'GoldChanged':
        return this.gold(event);
      default:
        return (await this.bounty.play(event)) || (await this.walkers.play(event)) || this.meets.play(event);
    }
  }

  /** Gold the roamers moved: the counter ticks; the coins already flew (a "stolen" change is the rat's only right after its toll). */
  private gold(event: Extract<GameEvent, { type: 'GoldChanged' }>): boolean {
    const stolen = event.reason === 'stolen' && this.meets.stealing;
    if (event.reason !== 'bounty' && event.reason !== 'wanderer' && !stolen) return false;
    this.meets.stealing = false;
    if (event.reason === 'bounty' && event.delta > 0) this.hud.log(t('log.purse_gold', { n: event.delta }));
    this.hud.changeGold(event.total);
    return true;
  }
}

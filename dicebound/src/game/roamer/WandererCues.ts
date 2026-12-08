import { t } from '../../app/i18n';
import type { GameEvent } from '../../sim/types';
import type { WandererId } from '../../sim/roamerTypes';
import { pickArt } from '../anim/livingBoardArt';
import { ROAMER_FX } from '../anim/roamerArt';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { arc, type Tweener } from '../anim/tween';
import { LAYOUT } from '../layout';
import type { BoardView } from '../views/BoardView';
import type { HudView } from '../views/HudView';
import type { RoamerLayer, WandererView } from './RoamerLayer';

const R = ROAMER_TUNING;
const H = R.hop;
const APPEARS: Record<WandererId, string> = { mossbell: 'log.mossbell_appears', tollgnaw: 'log.tollgnaw_appears', glimmerhare: 'log.hare_appears' };

type Moved = Extract<GameEvent, { type: 'WandererMoved' }>;
type Left = Extract<GameEvent, { type: 'WandererLeft' }>;

/** The wanderers coming, going and walking the ring; their meetings with the pawn are MeetCues'. */
export class WandererCues {
  constructor(
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    private readonly layer: RoamerLayer,
    private readonly cue: (id: string) => void,
  ) {}

  async play(event: GameEvent): Promise<boolean> {
    switch (event.type) {
      case 'WandererSpawned':
        await this.spawned(event.id, event.tile);
        return true;
      case 'WandererIntent': {
        const view = this.view(event.id, event.tile);
        view.intent = event.intent;
        this.layer.showIntent(view);
        return true;
      }
      case 'WandererMoved':
        await this.moved(event);
        return true;
      case 'WandererBlocked':
        await this.blocked(this.view(event.id, event.tile), event.at);
        return true;
      case 'WandererIdled':
        this.idled(this.view(event.id, event.tile), event.kind);
        return true;
      case 'WandererLeft':
        await this.left(event);
        return true;
      default:
        return false;
    }
  }

  /** The view of a wanderer the events speak of; one that somehow is not shown yet stands where the event says. */
  view(id: WandererId, tile: number): WandererView {
    const found = this.layer.find(id);
    if (found) return found;
    const view = this.layer.activate(id, tile);
    this.layer.layout(true);
    return view;
  }

  feet(index: number): { x: number; y: number } {
    const at = this.board.center(index);
    return { x: at.x, y: at.y + R.sprite.feet };
  }

  puff(x: number, y: number, scale: number): void {
    const art = pickArt('stepPuff');
    if (art && !prefersReducedMotion()) void this.board.fx.playArt(art, x, y + H.puffDrop, scale);
  }

  private async spawned(id: WandererId, tile: number): Promise<void> {
    const view = this.layer.activate(id, tile);
    view.intent = null;
    this.layer.setSack(view, 0);
    this.layer.layout(true);
    this.hud.log(t(APPEARS[id]));
    this.cue('summon');
    this.puff(view.sprite.home.x, view.sprite.home.y, R.pop.puffScale);
    await view.sprite.popIn(this.tweener);
  }

  /** Tile by tile along its path: hops (quicker when fleeing), or carried without a hop off a flooded tile. */
  private async moved(event: Moved): Promise<void> {
    const view = this.view(event.id, event.from);
    const sprite = view.sprite;
    view.marks.hide();
    sprite.settle();
    sprite.still = false;
    const tide = event.cause === 'tide';
    const time = tide ? H.slideTime : event.cause === 'flee' ? H.fleeTime : H.time;
    for (const index of event.path) {
      const to = this.feet(index);
      await sprite.hopTo(this.tweener, to.x, to.y, time, tide ? 0 : H.height);
      if (!tide) this.puff(to.x, to.y, H.puffScale);
    }
    view.tile = event.to;
    // Its old plan is spent; the next WandererIntent (or the batch's end) shows the new one.
    view.intent = null;
    this.layer.layout(false);
    await this.home(view);
  }

  /** Slides from wherever it stands to its slot (another roamer or the pawn may share the tile). */
  private async home(view: WandererView): Promise<void> {
    const sprite = view.sprite;
    const { x, y } = sprite.home;
    if (Math.abs(sprite.x - x) + Math.abs(sprite.y - y) > 1) await sprite.hopTo(this.tweener, x, y, H.slideTime, 0);
    sprite.settle();
  }

  /** A short lurch toward the tile that stopped it, and back; a word over its head. */
  private async blocked(view: WandererView, at: number): Promise<void> {
    const sprite = view.sprite;
    sprite.settle();
    this.hud.log(t('log.wanderer_blocked', { name: t(`wanderer.${view.id}.name`) }));
    this.board.fx.float(t('float.blocked'), sprite.x, sprite.y - R.sprite.height[view.id] - R.float.lift / 2, R.colors[view.id], R.float.size * 0.8);
    if (prefersReducedMotion()) return;
    const to = this.feet(at);
    const { x, y } = sprite.home;
    const k = R.bump.reach;
    sprite.face(to.x - x);
    sprite.still = false;
    await this.tweener.run(R.bump.time, (v) => {
      const out = arc(v) * k;
      sprite.position.set(x + (to.x - x) * out, y + (to.y - y) * out);
    });
    sprite.settle();
  }

  private idled(view: WandererView, kind: 'rest' | 'sniff' | 'wait' | 'hidden'): void {
    const sprite = view.sprite;
    if (kind === 'rest' || kind === 'sniff') {
      this.board.fx.float(t(`intent.short.${kind}`), sprite.x, sprite.y - R.sprite.height[view.id] - R.float.lift / 2, R.colors[view.id], R.float.size);
    }
    if (kind === 'sniff') void sprite.pulse(this.tweener, 1.06);
  }

  private async left(event: Left): Promise<void> {
    const view = this.layer.find(event.id);
    if (!view) return;
    const sprite = view.sprite;
    view.marks.hide();
    view.sack.visible = false;
    switch (event.reason) {
      case 'escaped':
        this.hud.log(event.goldLost > 0 ? t('log.tollgnaw_escapes', { gold: event.goldLost }) : t('log.tollgnaw_leaves'));
        await this.runOff(view);
        break;
      case 'faded':
        this.hud.log(t('log.hare_fades'));
        void this.board.fx.play(ROAMER_FX.sparkle, sprite.x, sprite.y - R.sprite.height[view.id] / 2, R.sparkle.scale * 0.6);
        await sprite.fadeOut(this.tweener, 0, -R.leave.drift);
        break;
      case 'caught':
        // The catch itself already sparkled: it melts into the light.
        await sprite.fadeOut(this.tweener, 0, -R.leave.drift, R.leave.time / 2);
        break;
      case 'beaten':
        await sprite.fadeOut(this.tweener, 0, R.leave.drift / 3);
        break;
      default:
        this.hud.log(t('log.mossbell_leaves'));
        await this.runOff(view);
    }
    this.layer.deactivate(view);
    this.layer.layout(true);
  }

  /** Off the board the shortest way out: a few hops past the frame, fading as it goes. */
  private async runOff(view: WandererView): Promise<void> {
    const sprite = view.sprite;
    sprite.settle();
    const mid = LAYOUT.board.size / 2;
    const dx = sprite.x - mid;
    const dy = sprite.y - mid;
    // The outward axis of its side of the ring (a corner goes out along its longer side).
    const out = Math.abs(dx) >= Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
    const step = R.leave.run;
    const hops = prefersReducedMotion() ? 1 : R.leave.runTiles;
    for (let i = 1; i <= hops; i++) {
      const fade = this.tweener.run(H.time, (v) => {
        sprite.alpha = 1 - (i - 1 + v) / hops;
      });
      await Promise.all([sprite.hopTo(this.tweener, sprite.x + out.x * step / hops, sprite.y + out.y * step / hops, H.time, H.height), fade]);
    }
  }
}

import { t } from '../../app/i18n';
import type { GameEvent } from '../../sim/types';
import type { HareGift } from '../../sim/roamerTypes';
import { pickArt } from '../anim/livingBoardArt';
import { ROAMER_FX } from '../anim/roamerArt';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { arc, type Tweener } from '../anim/tween';
import { UI_COLOR } from '../theme';
import type { BoardView } from '../views/BoardView';
import type { HudView } from '../views/HudView';
import type { LandingStyle } from '../views/landingStyles';
import { GOLD_COINS, GOLD_COUNTER, STOLEN_COINS } from './coins';
import type { RoamerLayer, WandererView } from './RoamerLayer';
import type { WandererCues } from './WandererCues';

const R = ROAMER_TUNING;
/** Star burst off a caught hare: the landing particles in its own colour, all round, no travel. */
const HARE_STARS: LandingStyle = { color: R.colors.glimmerhare, accent: 0xffffff, shape: 'star', alt: 'mote', count: 16, speed: 620, size: 34, gravity: 160, cone: Math.PI, life: 900, additive: true, weight: 'light', flash: R.colors.glimmerhare };

/** A wanderer meeting the pawn: Mossbell's tip and stall, Tollgnaw's toll, theft and bonk, the hare startled or caught. */
export class MeetCues {
  /** Set by a toll or theft: the next "stolen" gold change is the rat's, already shown flying into its sack. */
  stealing = false;

  constructor(
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    private readonly layer: RoamerLayer,
    private readonly walkers: WandererCues,
    private readonly cue: (id: string) => void,
  ) {}

  async play(event: GameEvent): Promise<boolean> {
    switch (event.type) {
      case 'MossbellTipped':
        this.hud.log(t('log.mossbell_tip', { gold: event.gold }));
        await this.coinsOut(this.walkers.view('mossbell', event.tile), event.gold);
        return true;
      case 'MossbellStallOpened':
        await this.stall(event);
        return true;
      case 'TollgnawTolled':
      case 'TollgnawStole':
        await this.robbed(event.type === 'TollgnawStole', this.walkers.view('tollgnaw', event.tile), event.gold, event.sackTotal);
        return true;
      case 'TollgnawBeaten':
        await this.beaten(this.walkers.view('tollgnaw', event.tile), event.total);
        return true;
      case 'GlimmerhareStartled':
        await this.startled(this.walkers.view('glimmerhare', event.tile), event.rerolls);
        return true;
      case 'GlimmerhareCaught':
        await this.caught(this.walkers.view('glimmerhare', event.tile));
        return true;
      case 'GiftChosen':
        this.hud.log(t('log.gift_chosen', { name: giftName(event.gift) }));
        return true;
      default:
        return false;
    }
  }

  private head(view: WandererView): { x: number; y: number } {
    const s = view.sprite;
    return { x: s.x, y: s.y - R.sprite.height[view.id] * s.slotScale };
  }

  private mid(view: WandererView): { x: number; y: number } {
    const s = view.sprite;
    return { x: s.x, y: s.y - (R.sprite.height[view.id] * s.slotScale) / 2 };
  }

  /** Waves (or reels), holds the reaction a beat, then stands again. */
  /** `stay`: it leaves next (beaten, caught), so it keeps the pose and stays in front until it goes. */
  private async react(view: WandererView, hold: number = R.react.hold, stay = false): Promise<void> {
    view.sprite.settle();
    view.sprite.hold('react');
    this.layer.front(view.sprite, true);
    await Promise.all([view.sprite.pulse(this.tweener), this.tweener.wait(hold)]);
    if (stay) return;
    this.layer.front(view.sprite, false);
    view.sprite.hold(null);
  }

  /** Coins from the wanderer to the gold counter, "+N" over its head. */
  private async coinsOut(view: WandererView, gold: number): Promise<void> {
    const head = this.head(view);
    this.board.landing.burst(this.mid(view), GOLD_COINS, GOLD_COUNTER);
    this.board.fx.float(`+${gold}`, head.x, head.y - R.float.lift / 2, UI_COLOR.gold, R.float.size);
    this.cue('coin');
    await this.react(view);
  }

  private async stall(event: Extract<GameEvent, { type: 'MossbellStallOpened' }>): Promise<void> {
    const view = this.walkers.view('mossbell', event.tile);
    this.hud.log(t('log.mossbell_stall', { pct: event.discountPct }));
    const gift = event.gift;
    this.hud.log(t(gift.kind === 'heal_pct' ? 'log.mossbell_gift_heal' : 'log.mossbell_gift_nudge', { n: gift.value }));
    const head = this.head(view);
    const art = pickArt('landGold');
    if (art && !prefersReducedMotion()) void this.board.fx.playArt(art, head.x, head.y + R.sprite.height.mossbell / 2);
    this.board.fx.float(`−${event.discountPct}%`, head.x, head.y - R.float.lift / 2, R.colors.mossbell, R.stamp.size, true);
    if (event.mult > 1) this.board.fx.float(t('float.molten_x', { n: event.mult }), head.x, head.y + R.float.lift / 2, UI_COLOR.gold, R.float.size);
    this.cue('buy');
    await this.react(view, R.stamp.hold);
  }

  /** Coins leap out of the gold counter and drop into the rat's sack; a red "-N" over it. */
  private async robbed(theft: boolean, view: WandererView, gold: number, sack: number): Promise<void> {
    this.hud.log(t(theft ? 'log.tollgnaw_steal' : 'log.tollgnaw_toll', { gold }));
    this.stealing = true;
    const head = this.head(view);
    if (gold > 0) this.board.landing.burst(GOLD_COUNTER, STOLEN_COINS, this.mid(view));
    this.board.fx.float(`−${gold}`, head.x, head.y - R.float.lift / 2, UI_COLOR.warn, theft ? R.stamp.size : R.float.size, theft);
    this.cue('bad');
    view.sprite.settle();
    view.sprite.hold('hop');
    await view.sprite.pulse(this.tweener, R.react.punch, R.react.hold);
    view.sprite.hold(null);
    this.layer.setSack(view, sack);
  }

  /** Bonk: it reels, the sack bursts and the coins fly home. */
  private async beaten(view: WandererView, total: number): Promise<void> {
    this.hud.log(t('log.tollgnaw_beaten', { gold: total }));
    const head = this.head(view);
    if (!prefersReducedMotion()) void this.board.fx.play(ROAMER_FX.bonk, head.x, head.y, R.sparkle.scale * 0.7);
    this.board.shake('light', R.bonkShake);
    this.cue('hit_heavy');
    this.layer.setSack(view, 0);
    this.board.landing.burst(this.mid(view), GOLD_COINS, GOLD_COUNTER);
    this.board.fx.float(`+${total}`, head.x, head.y - R.float.lift / 2, UI_COLOR.gold, R.stamp.size, true);
    await this.react(view, R.stamp.hold, true);
  }

  /** It leaps in fright (its next hop grows); the first fright drops a sprig, a free reroll. */
  private async startled(view: WandererView, rerolls: number): Promise<void> {
    this.hud.log(rerolls > 0 ? t('log.hare_startled', { n: rerolls }) : t('log.hare_startled_plain'));
    const sprite = view.sprite;
    sprite.settle();
    sprite.hold('react');
    this.cue('click');
    if (rerolls > 0 && !prefersReducedMotion()) void this.board.fx.play(ROAMER_FX.sparkle, sprite.x, sprite.y - R.sprite.height.glimmerhare / 2, R.sparkle.scale * 0.5);
    if (!prefersReducedMotion()) {
      sprite.still = false;
      await this.tweener.run(R.react.hold, (v) => {
        sprite.lift = R.hop.height * 1.6 * arc(v);
      });
    } else await this.tweener.wait(R.react.hold / 2);
    sprite.settle();
  }

  /** Caught: a burst of sparkles and stars; the gift choice opens once the batch has played. */
  private async caught(view: WandererView): Promise<void> {
    this.hud.log(t('log.hare_caught'));
    const at = this.mid(view);
    this.cue('level_up');
    if (!prefersReducedMotion()) void this.board.fx.play(ROAMER_FX.sparkle, at.x, at.y, R.sparkle.scale);
    this.board.landing.burst(at, HARE_STARS, null);
    await this.react(view, R.stamp.hold, true);
  }
}

/** A hare gift's name for the log and the cards. */
export function giftName(gift: HareGift): string {
  return t(`gift.${gift.kind}.name`);
}

import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import { bountyReach } from '../../sim/bounty';
import type { GameEvent, RunState } from '../../sim/types';
import { landingIndex } from '../../sim/wind';
import { pickArt } from '../anim/livingBoardArt';
import { ROAMER_FX } from '../anim/roamerArt';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { LAYOUT } from '../layout';
import { UI_COLOR } from '../theme';
import type { BoardView } from '../views/BoardView';
import type { HudView } from '../views/HudView';
import { GOLD_COINS, GOLD_COUNTER } from './coins';
import { grownPart, payText, purseValue } from './purseValue';
import type { RoamerLayer } from './RoamerLayer';

const R = ROAMER_TUNING;
const H = R.hop;
const TARNISH = 0xb9b9c4;
const FACE_JOIN = ' · ';

type Placed = Extract<GameEvent, { type: 'BountyPlaced' }>;
type Reach = Extract<GameEvent, { type: 'BountyReach' }>;

/**
 * The Gadabout Purse's beats: it pops up or scurries tile by tile to its new spot, swells as it grows, jumps when the
 * roll in hand reaches it (the hint by the die names the faces that do), and bursts when caught: what it pays
 * (dust, a reroll, any gold) then shows as the gains that follow.
 */
export class BountyCues {
  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly hud: HudView,
    private readonly layer: RoamerLayer,
    private readonly cue: (id: string) => void,
  ) {}

  /** The hint and the jumping purse for what the state offers now (no roll yet: the faces that would catch it). */
  sync(state: RunState, busy: boolean): void {
    const bounty = state.bounty;
    if (busy || !bounty) return this.reach(null);
    if (state.phase === 'decide') {
      const events: GameEvent[] = [];
      bountyReach(this.content, state, events);
      const reach = events[0];
      return this.reach(reach?.type === 'BountyReach' ? reach : null);
    }
    if (state.phase !== 'roll') return this.reach(null);
    const { min, max } = this.content.rules.die;
    const faces: number[] = [];
    for (let face = min; face <= max; face++) if (landingIndex(this.content, state, face) === bounty.tile) faces.push(face);
    this.layer.setExcited(false);
    this.layer.hint.show(faces.length > 0 ? t('bounty.needs', { faces: faces.join(FACE_JOIN) }) : '', false);
  }

  private reach(event: Reach | null): void {
    const claims = event?.claims ?? false;
    this.layer.setExcited(claims);
    let text = '';
    if (event && claims) text = t('bounty.catch_now');
    else if (event && event.nudgeFaces.length > 0) text = t('bounty.nudge', { faces: event.nudgeFaces.join(FACE_JOIN) });
    else if (event && event.claimFaces.length > 0) text = t('bounty.needs', { faces: event.claimFaces.join(FACE_JOIN) });
    this.layer.hint.show(text, claims);
  }

  async play(event: GameEvent): Promise<boolean> {
    switch (event.type) {
      case 'BountyPlaced':
        await this.placed(event);
        return true;
      case 'BountyGrew':
        await this.grew(event);
        return true;
      case 'BountyReach':
        this.reach(event);
        return true;
      case 'BountyClaimed':
        await this.claimed(event);
        return true;
      default:
        return false;
    }
  }

  private feet(index: number): { x: number; y: number } {
    const at = this.board.center(index);
    return { x: at.x, y: at.y + R.sprite.feet };
  }

  private async placed(event: Placed): Promise<void> {
    const { layer } = this;
    if (event.reason === 'expire') this.hud.log(t('log.bounty_moved_on'));
    else if (event.reason === 'freeze' || event.reason === 'tide') this.hud.log(t('log.bounty_slid', { why: t(`bounty.why_${event.reason}`) }));
    else this.hud.log(t('log.bounty_placed'));
    layer.setExcited(false);
    layer.hint.show('', false);
    const scurry = event.path.length > 0 && layer.purse.visible && event.reason !== 'claim';
    if (scurry) await this.scurry(event.path);
    layer.setPurse(event.tile, purseValue(event.reward), event.stacks);
    layer.layout(true);
    if (scurry) return;
    this.puff(this.feet(event.tile), R.pop.puffScale);
    await layer.purse.popIn(this.tweener);
  }

  /** Tile by tile with a puff under every landing; a long way goes quicker per hop. */
  private async scurry(path: readonly number[]): Promise<void> {
    const purse = this.layer.purse;
    const time = Math.min(H.purseTime, H.maxTotal / Math.max(1, path.length));
    purse.still = false;
    for (const index of path) {
      const to = this.feet(index);
      await purse.hopTo(this.tweener, to.x, to.y, time, H.purseHeight);
      this.puff(to, H.puffScale);
    }
    purse.settle();
  }

  private puff(at: { x: number; y: number }, scale: number): void {
    const art = pickArt('stepPuff');
    if (art && !prefersReducedMotion()) void this.board.fx.playArt(art, at.x, at.y + H.puffDrop, scale);
  }

  private async grew(event: Extract<GameEvent, { type: 'BountyGrew' }>): Promise<void> {
    const { layer } = this;
    const value = purseValue(event.reward);
    // A capped growth turn changes nothing: no pop, no log line.
    const more = grownPart(layer.purseValue, value);
    layer.setPurse(layer.purseTile, value, event.stacks);
    if (!more || !layer.purse.visible) return;
    this.hud.log(t('log.purse_grew', { pay: payText(value) }));
    const at = layer.purse.position;
    this.board.fx.float(`+${more.n}`, at.x, at.y - R.float.lift - R.sprite.height.purse, R.grew[more.kind], R.float.size);
    await layer.purse.pulse(this.tweener);
  }

  private async claimed(event: Extract<GameEvent, { type: 'BountyClaimed' }>): Promise<void> {
    const { layer, board } = this;
    const purse = layer.purse;
    layer.setExcited(false);
    layer.hint.show('', false);
    const { gold } = purseValue(event.reward);
    // Only the catch: what it pays logs and flies as its own gains follow (dust, reroll, gold).
    this.hud.log(t(event.tarnished ? 'log.purse_tarnished' : 'log.purse_caught'));
    purse.settle();
    purse.hold('react');
    layer.front(purse, true);
    const at = { x: purse.x, y: purse.y - R.sprite.height.purse / 2 };
    this.cue('jackpot');
    const calm = prefersReducedMotion();
    if (!calm) void board.fx.play(ROAMER_FX.sparkle, at.x, at.y, R.sparkle.scale);
    if (gold > 0) {
      const art = pickArt('landGold');
      if (art && !calm) void board.fx.playArt(art, at.x, at.y);
      board.landing.burst(at, GOLD_COINS, GOLD_COUNTER);
    }
    board.shake('light');
    const stamp = t(event.tarnished ? 'bounty.tarnished' : 'bounty.caught');
    // Leaned toward the board's middle so a stamp on an edge tile stays on the board.
    const mid = LAYOUT.board.size / 2;
    const lean = R.stamp.inward;
    board.fx.float(stamp, at.x + (mid - at.x) * lean, at.y + (mid - at.y) * lean - R.stamp.lift, event.tarnished ? TARNISH : UI_COLOR.gold, R.stamp.size, true);
    const grow = R.claim;
    if (!prefersReducedMotion()) await this.tweener.run(grow.grow, (v) => (purse.punch = 1 + (grow.scale - 1) * v), easeOut);
    await this.tweener.wait(R.stamp.hold);
    await purse.fadeOut(this.tweener, 0, -R.leave.drift / 2, R.leave.time / 2);
    layer.setPurse(null, null, 0);
    layer.front(purse, false);
    purse.settle();
    // Gold ticks once the coins are on their way (the GoldChanged that follows); dust and the reroll show as gains.
    await this.tweener.wait(TUNING.landing.particles.launch / 2);
  }
}

import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { chainTargets } from '../sim/chain';
import { comboPreview } from '../sim/combos';
import type { Combo, GameEvent, RunState } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { tileName } from './describe';
import { LAYOUT, TEXT } from './layout';
import { COMBO_COLOR, UI_COLOR } from './theme';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import { ChainBolts } from './views/ChainBolt';
import { ChainPreview } from './views/ChainPreview';
import { artStore } from './artStore';
import { FxLayer } from './views/FxLayer';
import { DESIGN_WIDTH } from '../app/viewport';
import { ComboBanner } from './views/ComboBanner';
import type { LandingCues } from './LandingCues';
import { pathPlan } from './views/pathPlan';
import type { HudView } from './views/HudView';
import { RollStrip } from './views/RollStrip';
import { SFX } from './anim/sfxTuning';
import { sfx } from './sfx/sfx';

/** Existing audio ids; no new sound assets exist for combos yet. */
const COMBO_SOUND = { pair: 'upgrade', straight: 'level_up', triple: 'jackpot' } as const;
const PERCENT = 100;
const HEAD_OFFSET = 150;

/** Presentation for roll combos and tile chains: the strip, the preview, the banner and the lightning. */
export class ComboCues {
  private readonly strip: RollStrip;
  private readonly preview: ChainPreview;
  private readonly bolts: ChainBolts;
  private readonly banner: ComboBanner;
  /** Scene-space layer for the combo flourish behind the banner (hud coordinates). */
  private readonly flourish: FxLayer | null;
  private readonly tileHalf = (LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize)) / 2;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string) => void,
    private readonly landing: LandingCues,
  ) {
    this.strip = new RollStrip(content.rules.rollCombos.history);
    this.preview = new ChainPreview(this.tileHalf);
    this.bolts = new ChainBolts(tweener, this.tileHalf);
    this.banner = new ComboBanner(tweener);
    board.addChild(this.preview, this.strip, this.bolts);
    const art = artStore();
    this.flourish = art ? new FxLayer(art, tweener) : null;
    if (this.flourish) hud.addChild(this.flourish);
    hud.addChild(this.banner);
  }

  /** Keeps the strip and the chain preview in step with the state; called whenever the controls refresh. */
  sync(state: RunState, busy: boolean): void {
    // The tiles are built on the first board sync, after our layers: stay above them.
    for (const layer of [this.preview, this.strip, this.bolts]) if (this.board.children.at(-1) !== layer) this.board.addChild(layer);
    const roll = state.phase === 'decide' && !busy ? state.turnState.roll : null;
    this.board.shimmer.setActive(state.phase === 'roll' && !busy, state.board.length);
    if (roll === null) {
      this.preview.hide();
      // While an action plays the light stays where it is (it clears when the pawn moves); once idle it goes.
      if (!busy) this.board.path.clear();
      if (state.rollHistory.length === 0 || state.phase === 'ended') this.strip.hide();
      else this.strip.show(state.rollHistory, null, null);
      return;
    }
    this.strip.show(state.rollHistory, roll, comboPreview(this.content, state, roll));
    const plan = pathPlan(this.content, state, roll, (index) => this.board.center(index));
    this.board.path.trail(plan.points, plan.color, plan.key);
    // Every arc leaves the landed tile; the preview and the bolts curve alike, so what is promised is what strikes.
    const from = this.board.center(plan.target);
    const links = chainTargets(this.content, state, plan.target).map((link) => ({ at: this.board.center(link.index), from }));
    this.preview.show(links, { x: LAYOUT.board.size / 2, y: LAYOUT.board.size / 2 });
  }

  update(deltaMs: number): void {
    this.strip.update(deltaMs);
    this.preview.update(deltaMs);
  }

  async combo(event: Extract<GameEvent, { type: 'RollCombo' }>): Promise<void> {
    const rules = this.content.rules.rollCombos;
    const sub = this.describe(event.kind);
    this.hud.log(t(`log.combo_${event.kind}`, { n: rules.pairMultiplier }));
    this.cue(COMBO_SOUND[event.kind]);
    this.board.shake(event.kind === 'triple' ? 'huge' : 'heavy');
    if (!prefersReducedMotion()) void this.flourish?.play(`fx_combo_${event.kind}`, DESIGN_WIDTH / 2, LAYOUT.banner.y, TUNING.combo.flourishScale);
    await this.banner.show(t(`combo.${event.kind}`), sub, COMBO_COLOR[event.kind], event.kind === 'triple');
  }

  private describe(kind: Combo): string {
    const rules = this.content.rules.rollCombos;
    return t(`combo.${kind}.desc`, { n: rules.pairMultiplier, pct: Math.round(rules.straightShieldShare * PERCENT), gold: rules.tripleGold });
  }

  /** Shield numbers on every member the straight covered, through the usual bar and float text. */
  async shielded(event: Extract<GameEvent, { type: 'TeamShielded' }>): Promise<void> {
    if (event.amounts.length > 0) sfx(SFX.shield);
    for (const { uid, amount } of event.amounts) {
      const actor = this.battle.actor(uid);
      if (!actor || actor.dead) continue;
      actor.changeHp(0, amount);
      this.battle.fx.float(`+${amount}`, actor.x, actor.y - HEAD_OFFSET - TUNING.combo.shield.lift, UI_COLOR.shield, TEXT.body);
      if (!prefersReducedMotion()) void this.battle.fx.play('fx_holy_heal', actor.x, actor.y - 90, 0.8, UI_COLOR.shield);
    }
    await this.tweener.wait(TUNING.combo.shield.hold);
  }

  /** The arc jumps from its source tile to the linked one (they need not be neighbours); its reward plays after it arrives. */
  async chained(event: Extract<GameEvent, { type: 'TileChained' }>, after: RunState): Promise<void> {
    const tile = after.board[event.to];
    if (tile) this.hud.log(t('log.chain', { tile: tileName(tile) }));
    const from = this.board.center(event.from);
    const to = this.board.center(event.to);
    void this.bolts.flash(from);
    await this.bolts.strike(from, to);
    void this.bolts.flash(to);
    if (!prefersReducedMotion()) void this.board.fx.play('fx_chain_spark', to.x, to.y, TUNING.combo.sparkArtScale);
    const toTile = after.board[event.to];
    if (toTile) await this.landing.hit(event.to, toTile.tileId, true);
    else await this.board.pulse(event.to, TUNING.combo.hit.pop);
    await this.tweener.wait(TUNING.combo.chainHold);
  }
}

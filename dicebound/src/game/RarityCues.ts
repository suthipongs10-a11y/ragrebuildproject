import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { RARITY_COLOR, UI_COLOR } from './theme';
import { artStore } from './artStore';
import { LAYOUT, TEXT } from './layout';
import { rollPromise } from '../sim/promise';
import { pathPlan } from './views/pathPlan';
import { LevelUpBanner } from './views/LevelUpBanner';
import { Wings } from './views/Wings';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

const HEAD_OFFSET = 150;
const BURST_LIFT = 110;
const TIER_BEAM_SCALE = 1.3;
const TIER_BEAM_FRAMES = 3;
const TIER_TEXT_LIFT = 30;
/** Existing audio ids; the cue callback hands them to the app's audio service. */
const STING_SOUND = { rare: 'upgrade', legendary: 'jackpot', mythic: 'jackpot' } as const;

/** The roll sting (what the target tile would drop) and the moment a unit's tier rises. */
export class RarityCues {
  private readonly wings: Wings;
  private readonly banner: LevelUpBanner;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string) => void,
  ) {
    this.wings = new Wings(tweener);
    this.banner = new LevelUpBanner(tweener);
    battle.addChild(this.banner);
  }

  /** Once the die settles the light runs from the pawn to the target tile and ends on its glow; a rare omen adds a burst. */
  async sting(event: Extract<GameEvent, { type: 'DiceRolled' }>, after: RunState): Promise<void> {
    if (after.phase !== 'decide' || after.turnState.roll !== event.value) return;
    // The die itself lights up for the best rare-or-better drop in reach (this roll's tile or a nudge), until the pawn lands.
    this.hud.announceRoll(rollPromise(this.content, after));
    const plan = pathPlan(this.content, after, event.value, (index) => this.board.center(index));
    await this.board.path.chase(plan.points, plan.color, plan.key);
    const rarity = plan.rarity;
    this.board.setTarget(plan.target, rarity);
    if (rarity !== 'rare' && rarity !== 'legendary' && rarity !== 'mythic') return;
    const calm = prefersReducedMotion();
    this.cue(STING_SOUND[rarity]);
    // Reduced motion keeps the sound and the glow but skips the flashing burst.
    if (!calm) {
      const at = this.board.center(plan.target);
      void this.board.fx.play('fx_level_up_beam', at.x, at.y, TUNING.rarity.sting.burstScale, RARITY_COLOR[rarity]);
    }
    await this.tweener.wait(calm ? TUNING.rarity.sting.holdCalm : TUNING.rarity.sting.hold);
  }

  /** A tier-up swaps the unit to its next art set and celebrates: beam, wings, banner. */
  async tierUp(event: Extract<GameEvent, { type: 'UnitTierUp' }>, after: RunState): Promise<void> {
    const actor = this.battle.actor(event.uid);
    const unit = after.team.find((u) => u.uid === event.uid);
    const sprite = unit ? this.content.units[unit.unitId]?.sprite : undefined;
    if (actor) {
      if (sprite) actor.setLook(sprite, event.tier);
      void this.battle.fx.play('fx_level_up_beam', actor.x, actor.y - BURST_LIFT, TIER_BEAM_SCALE);
    }
    // The pack 09 wings are cleaner at phone size than the drawn pair (which whites the unit out); the drawn pair stays for reduced motion and missing art.
    const art = !!artStore()?.has('fx_level_up_wings_0') && !prefersReducedMotion();
    const wings = !actor ? Promise.resolve() : art ? this.battle.fx.play('fx_level_up_wings', actor.x, actor.y - BURST_LIFT, TUNING.levelBanner.wingsScale) : this.wings.play(actor);
    if (actor) {
      await this.tweener.wait(TUNING.fx.frame * TIER_BEAM_FRAMES);
      actor.setPose('victory');
      this.battle.fx.float(t('float.tier'), actor.x, actor.y - HEAD_OFFSET - TIER_TEXT_LIFT, UI_COLOR.gold, TEXT.title);
    }
    this.hud.log(t('log.tier_up', { unit: unit ? t(`unit.${unit.unitId}.name`) : '', tier: event.tier }));
    // The redrawn banner (pack 09) rides above the unit; it keeps the old hold so the beat is unchanged.
    const at = actor ? { x: actor.x, y: Math.max(TUNING.levelBanner.width / 8, actor.y - TUNING.levelBanner.lift) } : { x: LAYOUT.battle.centerX, y: LAYOUT.banner.y };
    await Promise.all([this.banner.play(at.x, at.y, TUNING.banner.hold), wings]);
    actor?.setPose('idle');
  }
}

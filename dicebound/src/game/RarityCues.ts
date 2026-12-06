import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { RARITY_COLOR, UI_COLOR } from './theme';
import { TEXT } from './layout';
import { pathPlan } from './views/pathPlan';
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

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string) => void,
  ) {
    this.wings = new Wings(tweener);
  }

  /** Once the die settles the light runs from the pawn to the target tile and ends on its glow; a rare omen adds a burst. */
  async sting(event: Extract<GameEvent, { type: 'DiceRolled' }>, after: RunState): Promise<void> {
    if (after.phase !== 'decide' || after.turnState.roll !== event.value) return;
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
    const wings = actor ? this.wings.play(actor) : Promise.resolve();
    if (actor) {
      await this.tweener.wait(TUNING.fx.frame * TIER_BEAM_FRAMES);
      actor.setPose('victory');
      this.battle.fx.float(t('float.tier'), actor.x, actor.y - HEAD_OFFSET - TIER_TEXT_LIFT, UI_COLOR.gold, TEXT.title);
    }
    this.hud.log(t('log.tier_up', { unit: unit ? t(`unit.${unit.unitId}.name`) : '', tier: event.tier }));
    // The banner art has a brown wedge baked in (see ASSET_REPORT); the float text and wings carry the moment instead.
    await Promise.all([this.tweener.wait(TUNING.banner.hold), wings]);
    actor?.setPose('idle');
  }
}

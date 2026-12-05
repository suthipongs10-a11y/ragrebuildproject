import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { omenRarity } from '../sim/rarity';
import type { GameEvent, RunState } from '../sim/types';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import type { Tweener } from './anim/tween';
import { RARITY_COLOR } from './theme';
import { TEXT } from './layout';
import type { BattleView } from './views/BattleView';
import type { BoardView } from './views/BoardView';
import type { HudView } from './views/HudView';

const HEAD_OFFSET = 150;
const BURST_LIFT = 110;
/** Existing audio ids; the cue callback hands them to the app's audio service. */
const STING_SOUND = { rare: 'upgrade', legendary: 'jackpot' } as const;

/** Presentation for the rarity system: the roll sting and the moment a unit's rarity rises. */
export class RarityCues {
  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string) => void,
  ) {}

  /** Once the die settles on a rare or legendary omen, the target tile flashes before control returns. */
  async sting(event: Extract<GameEvent, { type: 'DiceRolled' }>, after: RunState): Promise<void> {
    if (after.phase !== 'decide' || after.turnState.roll !== event.value) return;
    const index = (after.position + event.value) % after.board.length;
    const rarity = omenRarity(this.content, after, index);
    if (rarity !== 'rare' && rarity !== 'legendary') return;
    const calm = prefersReducedMotion();
    this.board.setTarget(index, rarity);
    this.cue(STING_SOUND[rarity]);
    // Reduced motion keeps the sound and the glow but skips the flashing burst.
    if (!calm) {
      const at = this.board.center(index);
      void this.board.fx.play('fx_level_up_beam', at.x, at.y, TUNING.rarity.sting.burstScale, RARITY_COLOR[rarity]);
    }
    await this.tweener.wait(calm ? TUNING.rarity.sting.holdCalm : TUNING.rarity.sting.hold);
  }

  async rarityUp(event: Extract<GameEvent, { type: 'UnitRarityUp' }>, after: RunState): Promise<void> {
    const unit = after.team.find((u) => u.uid === event.uid);
    const actor = this.battle.actor(event.uid);
    const color = RARITY_COLOR[event.rarity];
    this.hud.log(t('log.rarity_up', { unit: unit ? t(`unit.${unit.unitId}.name`) : '', rarity: t(`rarity.${event.rarity}`) }));
    this.cue(event.rarity === 'legendary' ? 'jackpot' : 'level_up');
    if (!actor) return;
    actor.setRarity(event.rarity);
    this.battle.fx.float(t(`rarity.${event.rarity}`), actor.x, actor.y - HEAD_OFFSET - TEXT.title, color, TEXT.title);
    if (!prefersReducedMotion()) void this.battle.fx.play('fx_level_up_beam', actor.x, actor.y - BURST_LIFT, TUNING.rarity.up.burstScale, color);
    await this.tweener.wait(TUNING.rarity.up.hold);
  }
}


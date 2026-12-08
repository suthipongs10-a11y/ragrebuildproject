import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { GameEvent, ItemInstance, RunState } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';
import { LAYOUT } from '../layout';
import type { BattleView } from '../views/BattleView';
import type { BoardView } from '../views/BoardView';
import type { HudView } from '../views/HudView';
import { bagArrived, bagPosition, type Anchor } from './dropAnchors';
import { EquipFx } from './EquipFx';
import { ItemDropFx } from './ItemDropFx';

/** Existing audio id for melting an item down (the coin pop the drop moment uses for small finds). */
const SMELT_CUE = 'coin';

/** Cards land on the unit's chest, not at its feet. */
const DEST_LIFT = 100;

/** Where a dropped item ends up this batch: on a unit (auto-equip), sold at once, or in the bag. */
type Outcome = { kind: 'unit'; uid: number } | { kind: 'sold' };

/** Item events: the drop moment, equip feedback and the log lines. */
export class ItemCues {
  private readonly drop: ItemDropFx;
  private readonly equip: EquipFx;
  private outcomes = new Map<number, Outcome>();

  constructor(
    private readonly content: Content,
    tweener: Tweener,
    board: BoardView,
    private readonly battle: BattleView,
    private readonly hud: HudView,
    private readonly cue: (id: string) => void,
  ) {
    this.drop = new ItemDropFx(content, tweener, board, battle, this.cue);
    this.equip = new EquipFx(content, tweener, board, battle);
  }

  /** Looks ahead: a drop's card flies to whoever the following events say gets it. */
  begin(events: GameEvent[]): void {
    this.outcomes = new Map();
    for (const event of events) {
      if (event.type === 'ItemEquipped' && event.auto) this.outcomes.set(event.item.id, { kind: 'unit', uid: event.uid });
      else if (event.type === 'ItemSold' && event.auto) this.outcomes.set(event.item.id, { kind: 'sold' });
    }
  }

  private itemName(item: ItemInstance): string {
    return t(`item.${item.baseId}.name`);
  }

  private unitName(state: RunState, uid: number): string {
    const unit = state.team.find((u) => u.uid === uid);
    return unit ? t(`unit.${unit.unitId}.name`) : '';
  }

  private destination(outcome: Outcome | undefined): Anchor {
    const actor = outcome?.kind === 'unit' ? this.battle.actor(outcome.uid) : undefined;
    if (!actor) return bagPosition();
    const { battle } = LAYOUT;
    return { x: battle.x + actor.x, y: battle.y + actor.y - DEST_LIFT };
  }

  /** Returns true when the event was played here. */
  async play(event: GameEvent, after: RunState): Promise<boolean> {
    switch (event.type) {
      case 'ItemDropped': {
        const outcome = this.outcomes.get(event.item.id);
        this.hud.log(t('log.item_dropped', { rarity: t(`rarity.${event.item.rarity}`), item: this.itemName(event.item) }));
        await this.drop.play(event.item, event.source, event.tileIndex, this.destination(outcome));
        if (outcome?.kind !== 'unit') bagArrived();
        return true;
      }
      case 'ItemEquipped':
        this.hud.log(t('log.item_equipped', { unit: this.unitName(after, event.uid), item: this.itemName(event.item) }));
        await this.equip.equipped(event, after);
        return true;
      case 'ItemUnequipped':
        this.hud.log(t('log.item_unequipped', { unit: this.unitName(after, event.uid), item: this.itemName(event.item) }));
        this.equip.unequipped(event);
        return true;
      case 'ItemSold':
        this.hud.log(t(event.auto ? 'log.item_autosold' : 'log.item_sold', { item: this.itemName(event.item), n: event.gold }));
        this.equip.sold(event.gold);
        return true;
      case 'ItemSmelted':
        this.hud.log(t('log.item_smelted', { item: this.itemName(event.item), n: event.amount, dust: t(`dust.${event.dust}`) }));
        this.cue(SMELT_CUE);
        return true;
      case 'ItemUpgraded': {
        this.hud.log(t('log.item_upgraded', { item: this.itemName(event.after), rarity: t(`rarity.${event.after.rarity}`) }));
        // The reveal sound of the new rarity: the same cue the drop moment uses.
        const cue = TUNING.drop.tiers[event.after.rarity].revealSound ?? TUNING.drop.tiers[event.after.rarity].popSound;
        if (cue) this.cue(cue);
        return true;
      }
      default:
        return false;
    }
  }
}

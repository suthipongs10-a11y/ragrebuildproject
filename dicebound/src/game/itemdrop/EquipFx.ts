import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { GameEvent, ItemInstance, RunState } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { backOut, easeOut, type Tweener } from '../anim/tween';
import { LAYOUT, TEXT } from '../layout';
import { FxKit } from '../skillfx/kit';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import type { BattleView } from '../views/BattleView';
import type { BoardView } from '../views/BoardView';
import { bagPosition, DropIcon } from './dropAnchors';
import { mainStatLine } from './ItemCard';

const E = TUNING.drop.equip;
const WHITE = 0xffffff;
const TAU = Math.PI * 2;
const BIG = new Set(['legendary', 'mythic']);
const POP_PEAK = 0.25;

/** What the team sees when a unit puts gear on, and the "sold" note when the bag overflows. */
export class EquipFx {
  private readonly kit: FxKit;
  private readonly icons: DropIcon[] = [];

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly board: BoardView,
    private readonly battle: BattleView,
  ) {
    this.kit = new FxKit(battle, tweener);
  }

  /** Slot icon pops over the unit, a stat float rises, the body glints and a ring runs along the ground. */
  async equipped(event: Extract<GameEvent, { type: 'ItemEquipped' }>, after: RunState): Promise<void> {
    const actor = this.battle.actor(event.uid);
    if (!actor) return;
    const { item } = event;
    const color = RARITY_COLOR[item.rarity];
    const unit = after.team.find((u) => u.uid === event.uid);
    if (item.slot === 'weapon') actor.setWeaponGlow(unit?.equipment.weapon?.rarity ?? null);
    if (unit) this.battle.refreshHandGear(unit);
    const top = actor.y - E.lift;
    this.battle.fx.float(mainStatLine(this.content, item), actor.x, top - E.statRise, color, TEXT.title);
    void this.popIcon(item, actor.x, top);
    if (prefersReducedMotion()) return this.tweener.wait(E.glint / 3);
    this.kit.flashActor(actor, color, E.glint);
    void this.battle.fx.play('fx_equip_flash', actor.x, actor.y - TUNING.drop.art.equipFlashLift, TUNING.drop.art.equipFlashScale);
    void this.kit.ring(actor.x, actor.y - 6, { ...E.ring, color, time: E.ringTime, from: 0.5, to: 1.7 });
    for (let i = 0; i < E.sparks; i++) {
      const angle = (i / E.sparks) * TAU;
      this.kit.parts.emit({ x: actor.x + Math.cos(angle) * 30, y: actor.y - E.sparkLift, vx: Math.cos(angle) * 60, vy: -150 - (i % 3) * 40, life: 640, size: 30, endSize: 8, color: i % 2 === 0 ? WHITE : color, shape: 'spark', add: true });
    }
    if (BIG.has(item.rarity)) actor.setPose('victory');
    await this.tweener.wait(BIG.has(item.rarity) ? E.glint : E.glint / 2);
    if (BIG.has(item.rarity) && !actor.dead) actor.setPose('idle');
  }

  /** A weapon taken off clears its glow (the next sync would, too; this is just sooner). */
  unequipped(event: Extract<GameEvent, { type: 'ItemUnequipped' }>): void {
    if (event.item.slot === 'weapon') this.battle.actor(event.uid)?.setWeaponGlow(null);
  }

  /** "SOLD +N" where the bag is, whether the bag overflowed or the player sold. */
  sold(gold: number): void {
    const at = bagPosition();
    const local = { x: at.x - LAYOUT.board.x, y: at.y - LAYOUT.board.y };
    this.board.fx.float(t('float.sold', { n: gold }), local.x, local.y + TUNING.drop.sold.rise, UI_COLOR.gold, TUNING.drop.sold.size);
  }

  private async popIcon(item: ItemInstance, x: number, y: number): Promise<void> {
    const icon = this.icons.pop() ?? new DropIcon();
    icon.showItem(item.rarity, item.baseId, E.iconSize);
    const base = 1;
    this.battle.fx.addChild(icon);
    await this.tweener.run(E.iconTime, (v) => {
      const pop = v < POP_PEAK ? backOut(v / POP_PEAK) : 1;
      icon.position.set(x, y - E.iconRise * easeOut(v));
      icon.scale.set(base * pop * 1.25);
      icon.alpha = v < 0.6 ? 1 : 1 - (v - 0.6) / 0.4;
    });
    this.battle.fx.removeChild(icon);
    this.icons.push(icon);
  }
}

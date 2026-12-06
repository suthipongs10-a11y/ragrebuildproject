import { ShotFx } from '../../views/ShotFx';
import { Container, Graphics, type Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import { charmProgress } from '../../../sim/charms';
import type { RunState } from '../../../sim/types';
import { prefersReducedMotion } from '../../anim/tuning';
import { arc, backOut, easeOut, type Tweener } from '../../anim/tween';
import type { GameAssets } from '../../assets';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { txt } from '../inventory/kit';
import { CharmInfoCard } from './CharmInfoCard';
import { charmIcon } from './CharmIcon';
import { CHARM } from './tuning';

interface Slot {
  id: string;
  view: Container;
  icon: Container;
  badge: Container;
  count: Text;
}

/** The held charms in a row along the top of the battle panel: rarity ring, counter for counting charms, tap for the card. */
export class CharmBar extends Container {
  private readonly slots: Slot[] = [];
  private readonly slotLayer = new Container();
  private readonly card: CharmInfoCard;
  private state: RunState | null = null;
  private key = '';
  private readonly triggerFx: ShotFx;

  constructor(private readonly content: Content, private readonly assets: GameAssets, private readonly tweener: Tweener) {
    super();
    this.card = new CharmInfoCard(content, assets);
    this.triggerFx = new ShotFx(tweener, 'fx_charm_trigger');
    this.addChild(this.slotLayer, this.triggerFx, this.card);
  }

  /** Scene position of a slot's centre (the picture sits on it). */
  centerOf(index: number): { x: number; y: number } {
    const { bar } = CHARM;
    return { x: bar.x + index * (bar.icon + bar.gap) + bar.icon / 2, y: bar.y + bar.icon / 2 };
  }

  get shown(): number {
    return this.slots.length;
  }

  clear(): void {
    this.card.close();
    this.slotLayer.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.slots.length = 0;
    this.key = '';
  }

  /** Follows the state once an action has played out; while it plays the bar is driven by the charm events instead. */
  sync(state: RunState, busy: boolean): void {
    this.state = state;
    if (busy) return;
    const key = state.charms.join(',');
    if (key !== this.key) {
      this.card.close();
      this.clear();
      state.charms.slice(0, CHARM.bar.max).forEach((id) => this.addSlot(id));
      this.key = key;
    }
    for (const slot of this.slots) this.setCount(slot, state);
  }

  private addSlot(id: string): Slot {
    const { bar } = CHARM;
    const index = this.slots.length;
    const view = new Container();
    const center = this.centerOf(index);
    view.position.set(center.x, center.y);
    view.hitArea = { contains: (x: number, y: number) => Math.abs(x) <= (bar.icon + bar.gap) / 2 && Math.abs(y) <= (bar.icon + bar.gap) / 2 };
    const icon = charmIcon(this.content, this.assets, id, bar.icon);
    const badge = new Container();
    const back = new Graphics().roundRect(-bar.badgeW / 2, -bar.badgeH / 2, bar.badgeW, bar.badgeH, bar.badgeH / 2).fill(CHARM.color.back).stroke({ width: 3, color: UI_COLOR.gold });
    const count = txt('', CHARM.text.pill, UI_COLOR.gold, { bold: true });
    count.anchor.set(0.5);
    badge.addChild(back, count);
    badge.position.set(0, bar.icon / 2 - 6);
    badge.visible = false;
    view.addChild(icon, badge);
    view.eventMode = 'static';
    view.cursor = 'pointer';
    view.on('pointertap', () => this.toggle(index));
    this.slotLayer.addChild(view);
    const slot: Slot = { id, view, icon, badge, count };
    this.slots.push(slot);
    return slot;
  }

  private setCount(slot: Slot, state: RunState): void {
    const progress = charmProgress(this.content, state, slot.id);
    slot.badge.visible = progress !== null;
    if (progress) slot.count.text = `${progress.count}/${progress.every}`;
  }

  private toggle(index: number): void {
    const slot = this.slots[index];
    if (!slot || !this.state) return;
    if (this.card.shownSlot === index) return this.card.close();
    const center = this.centerOf(index);
    this.card.open(this.state, slot.id, index, { x: center.x, y: center.y + CHARM.bar.icon / 2 });
  }

  /** A charm arrives: it flies from `from` (the picked card) into its slot, then settles with a pop. */
  async gain(id: string, from: { x: number; y: number } | null): Promise<void> {
    if (this.slots.length >= CHARM.bar.max) return;
    const slot = this.addSlot(id);
    slot.view.visible = false;
    const to = this.centerOf(this.slots.length - 1);
    const { offer, gain, bar } = CHARM;
    if (from && !prefersReducedMotion()) {
      const flyer = charmIcon(this.content, this.assets, id, offer.card.icon);
      this.addChild(flyer);
      await this.tweener.run(
        offer.fly,
        (v) => {
          flyer.position.set(from.x + (to.x - from.x) * v, from.y + (to.y - from.y) * v - offer.flyArc * arc(v));
          flyer.scale.set(1 + (bar.icon / offer.card.icon - 1) * v);
        },
        easeOut,
      );
      this.removeChild(flyer);
      flyer.destroy({ children: true });
    }
    slot.view.visible = true;
    if (!prefersReducedMotion()) await this.tweener.run(gain.pop, (v) => slot.view.scale.set(1 + gain.scale * arc(v)), backOut);
    slot.view.scale.set(1);
  }

  /** The charm did something: its icon pops, a ring flashes out and its name floats away (plays on its own; the caller waits as long as it likes). */
  flash(id: string): void {
    const targets = this.slots.filter((slot) => slot.id === id);
    const first = targets[0];
    if (!first) return;
    const { pop, float, bar } = CHARM;
    const calm = prefersReducedMotion();
    void this.triggerFx.play(first.view.x, first.view.y, bar.icon * CHARM.pop.fxScale);
    const name = txt(t(`charm.${id}.name`), float.size, RARITY_COLOR[this.content.charms[id]?.rarity ?? 'common'], { bold: true });
    name.anchor.set(0.5);
    const baseY = first.view.y + bar.icon / 2 + float.below;
    name.position.set(first.view.x, baseY);
    this.addChild(name);
    const rings = targets.map((slot) => {
      const ring = new Graphics().circle(0, 0, bar.icon / 2).stroke({ width: 8, color: 0xffffff });
      ring.blendMode = 'add';
      ring.eventMode = 'none';
      slot.view.addChild(ring);
      return ring;
    });
    void this.tweener.run(float.duration, (v) => {
      if (name.destroyed) return;
      name.y = baseY - (calm ? 0 : float.rise * easeOut(v));
      name.alpha = v < 0.6 ? 1 : 1 - (v - 0.6) / 0.4;
    }).then(() => {
      if (!name.destroyed) name.destroy();
    });
    void this.tweener.run(pop.duration, (v) => {
      targets.forEach((slot, i) => {
        const ring = rings[i];
        if (slot.view.destroyed || !ring || ring.destroyed) return;
        if (!calm) slot.view.scale.set(1 + pop.scale * arc(v));
        ring.alpha = 1 - v;
        ring.scale.set(1 + (calm ? 0 : pop.ring * v));
      });
    }).then(() => {
      targets.forEach((slot, i) => {
        if (slot.view.destroyed) return;
        slot.view.scale.set(1);
        rings[i]?.destroy();
      });
    });
  }

  /** The counters moved (a counting charm ticked): redraw them from the state without rebuilding the row. */
  tick(state: RunState): void {
    this.state = state;
    for (const slot of this.slots) this.setCount(slot, state);
  }
}

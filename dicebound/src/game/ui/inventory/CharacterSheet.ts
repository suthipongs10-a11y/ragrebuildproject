import { Container, Graphics, Rectangle, Sprite, type Text } from 'pixi.js';
import type { InputAction } from '../../../app/input';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { ITEM_SLOTS } from '../../../data/itemSchema';
import { dustOf } from '../../../sim/forge';
import { inventoryMax, sellValue } from '../../../sim/inventory';
import { canUse } from '../../../sim/items';
import type { Action, GameEvent, ItemInstance, ItemSlot, RunState, UnitState } from '../../../sim/types';
import { prefersReducedMotion } from '../../anim/tuning';
import type { Tweener } from '../../anim/tween';
import type { GameAssets } from '../../assets';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { unitPrefix } from '../../unitLook';
import { AltarPanel } from './AltarPanel';
import { BagGrid } from './BagGrid';
import { DustRow } from './DustRow';
import { ForgeFx } from './ForgeFx';
import { ItemDetail } from './ItemDetail';
import { ItemTile } from './ItemTile';
import { betterFor, forgeInfo, itemName, statValues } from './itemModel';
import { CloseButton } from './CloseButton';
import { roundBox, txt } from './kit';
import { SkillCards } from './SkillCards';
import { StatsPanel } from './StatsPanel';
import { TeamTabs } from './TeamTabs';
import { INV } from './tuning';

type Selection = { kind: 'bag'; id: number } | { kind: 'worn'; slot: ItemSlot } | null;

/** The full-screen character & equipment screen: team tabs, worn gear, stats, the bag, skill choice, and the item card. */
export class CharacterSheet extends Container {
  private readonly tabLayer: TeamTabs;
  private readonly portrait = new Sprite();
  private readonly nameText = txt('', INV.text.title, UI_COLOR.text, { bold: true, wrap: INV.portrait.w });
  private readonly stars = txt('', INV.text.title, UI_COLOR.gold, { bold: true });
  private readonly hp = txt('', INV.text.body, UI_COLOR.heal, { bold: true });
  private readonly note = txt('', INV.note.size, UI_COLOR.warn, { bold: true, wrap: INV.note.w });
  private readonly bagHead = txt('', INV.text.title, UI_COLOR.gold, { bold: true });
  private readonly slotTiles: Record<ItemSlot, ItemTile>;
  private readonly slotNames: Record<ItemSlot, Text>;
  private readonly bag: BagGrid;
  private readonly statsPanel: StatsPanel;
  private readonly skills = new SkillCards();
  private readonly dust: DustRow;
  private readonly forgeFx: ForgeFx;
  /** An upgraded item's tile bursts once the redraw has put it on screen. */
  private upgraded: ItemInstance | null = null;
  private readonly detail: ItemDetail;
  private readonly altar: AltarPanel;
  private state: RunState | null = null;
  private editable = false;
  private unitUid = -1;
  private selected: Selection = null;
  private armed: number | null = null;
  private readonly worn = new Map<string, number | null>();
  private swipeFrom: number | null = null;

  constructor(private readonly content: Content, private readonly assets: GameAssets, private readonly tweener: Tweener, private readonly send: (action: Action) => void) {
    super();
    this.visible = false;
    this.statsPanel = new StatsPanel(tweener);
    this.tabLayer = new TeamTabs(content, assets);
    this.detail = new ItemDetail(tweener);
    this.altar = new AltarPanel(content, assets, tweener, send);
    this.dust = new DustRow(tweener);
    this.dust.position.set(INV.dust.x, INV.dust.y);
    this.forgeFx = new ForgeFx(tweener);
    this.bag = new BagGrid(tweener, (i) => this.pickBag(i));
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: INV.dimAlpha });
    dim.eventMode = 'static';
    dim.on('pointertap', () => this.close());
    const { panel } = INV;
    const frame = roundBox(panel.w, panel.h, panel.radius, panel.back, UI_COLOR.panelLine, panel.line, panel.backAlpha);
    frame.position.set(panel.x, panel.y);
    frame.eventMode = 'static';
    const close = new CloseButton(INV.close.w, INV.close.h, () => this.close());
    close.position.set(INV.close.x, INV.close.y);
    this.note.position.set(INV.note.x, INV.note.y);

    const left = new Container();
    left.eventMode = 'static';
    left.hitArea = new Rectangle(INV.portrait.x, INV.portrait.y, 860, 880);
    left.on('pointerdown', (e) => (this.swipeFrom = e.global.x));
    left.on('pointerup', (e) => this.swipeEnd(e.global.x));
    left.on('pointerupoutside', () => (this.swipeFrom = null));
    const p = INV.portrait;
    this.portrait.anchor.set(0.5, 1);
    this.portrait.position.set(p.x + p.w / 2, p.y + p.spriteBox);
    this.nameText.position.set(p.x, p.nameY);
    this.stars.position.set(p.x, p.starsY);
    this.hp.position.set(p.x, p.hpY);
    left.addChild(this.portrait, this.nameText, this.stars, this.hp);
    const s = INV.slots;
    const tiles: Partial<Record<ItemSlot, ItemTile>> = {};
    const names: Partial<Record<ItemSlot, Text>> = {};
    ITEM_SLOTS.forEach((slot, i) => {
      const y = s.y + i * (s.size + s.gap);
      const tile = new ItemTile(s.size, tweener, () => this.pickWorn(slot));
      tile.position.set(s.x, y);
      const label = txt('', INV.text.label, UI_COLOR.dim, { bold: true, wrap: s.textW });
      label.position.set(s.x + s.textX, y + 8);
      tiles[slot] = tile;
      names[slot] = label;
      left.addChild(tile, label);
    });
    this.slotTiles = tiles as Record<ItemSlot, ItemTile>;
    this.slotNames = names as Record<ItemSlot, Text>;
    this.statsPanel.position.set(INV.stats.x, INV.stats.y);
    left.addChild(this.statsPanel);

    const b = INV.bag;
    this.bagHead.position.set(b.x, b.y);
    this.skills.position.set(b.x, b.y);
    const body = new Container();
    body.addChild(frame, this.tabLayer, close, this.note, left, this.bagHead, this.dust, this.bag, this.skills, this.altar.entry);
    this.addChild(dim, body, this.detail, this.forgeFx, this.altar);
  }

  get isOpen(): boolean {
    return this.visible;
  }

  open(state: RunState, uid: number, editable: boolean): void {
    const wasOpen = this.visible;
    this.visible = true;
    this.unitUid = uid;
    this.selected = null;
    this.armed = null;
    this.worn.clear();
    this.detail.hide();
    this.refresh(state, editable);
    if (wasOpen || prefersReducedMotion()) return;
    this.alpha = 0;
    void this.tweener.run(INV.open.fade, (v) => (this.alpha = v));
  }

  close(): boolean {
    if (!this.visible) return false;
    this.visible = false;
    this.selected = null;
    this.detail.hide();
    this.altar.shut();
    return true;
  }

  handle(action: InputAction): void {
    if (action === 'left' || action === 'right') this.step(action === 'right' ? 1 : -1);
    else if (action === 'cancel' || action === 'pause') {
      if (this.altar.close()) return;
      if (this.selected) this.select(null);
      else this.close();
    }
  }

  private step(by: number): void {
    const team = this.state?.team ?? [];
    const at = team.findIndex((u) => u.uid === this.unitUid);
    const next = team[(at + by + team.length) % team.length];
    if (next && this.state) this.show(next.uid);
  }

  private swipeEnd(x: number): void {
    const from = this.swipeFrom;
    this.swipeFrom = null;
    if (from !== null && Math.abs(x - from) >= INV.swipe.min) this.step(x < from ? 1 : -1);
  }

  private show(uid: number): void {
    this.unitUid = uid;
    this.selected = null;
    this.armed = null;
    this.detail.hide();
    if (this.state) this.refresh(this.state, this.editable);
  }

  private select(sel: Selection): void {
    this.selected = sel;
    this.armed = null;
    if (this.state) this.refresh(this.state, this.editable);
  }

  private pickWorn(slot: ItemSlot): void {
    if (this.unit()?.equipment[slot]) this.select({ kind: 'worn', slot });
  }

  private pickBag(index: number): void {
    const item = this.state?.inventory[index];
    if (item) this.select({ kind: 'bag', id: item.id });
  }

  private unit(): UnitState | undefined {
    return this.state?.team.find((u) => u.uid === this.unitUid);
  }

  /** Redraws everything from the state; the state is the truth, the sheet keeps only the open unit and the selection. */
  refresh(state: RunState, editable: boolean): void {
    this.state = state;
    this.editable = editable;
    const unit = this.unit() ?? state.team[0];
    if (!unit) return;
    this.unitUid = unit.uid;
    const { content } = this;
    this.note.text = editable ? '' : t('inv.readonly');
    this.tabLayer.set(state, this.unitUid, (uid) => this.show(uid));
    const def = content.units[unit.unitId];
    this.portrait.texture = this.assets.frame(`${unitPrefix(def?.sprite ?? '', unit.tier)}_idle`);
    const box = INV.portrait.spriteBox;
    this.portrait.scale.set(Math.min(box / this.portrait.texture.width, box / this.portrait.texture.height));
    this.portrait.alpha = unit.hp > 0 ? 1 : INV.tabs.fallenAlpha;
    const stats = statValues(content, state, unit);
    this.nameText.text = t(`unit.${unit.unitId}.name`);
    this.stars.text = '★'.repeat(unit.tier);
    this.hp.text = `${t('stat.hp')} ${Math.max(0, Math.ceil(unit.hp))}/${stats.maxHp}`;
    for (const slot of ITEM_SLOTS) this.drawSlot(unit, slot);
    this.statsPanel.set(unit.uid, stats);
    const bagMax = inventoryMax(content, state);
    this.bag.fit(bagMax);
    this.bagHead.text = t('ui.inventory', { n: state.inventory.length, max: bagMax });
    this.bag.tiles.forEach((tile, i) => {
      const item = state.inventory[i] ?? null;
      tile.set(item, { locked: item ? !canUse(content, unit, item) : false, selected: item !== null && this.selected?.kind === 'bag' && this.selected.id === item.id, better: item ? betterFor(content, unit, item) : false });
    });
    this.dust.set(dustOf(state));
    this.altar.refresh(state, editable);
    this.skills.show(content, state, unit, { pick: editable ? (skillId) => this.send({ type: 'chooseSkill', uid: unit.uid, skillId }) : null, send: editable ? this.send : null });
    this.drawDetail(state, unit);
    this.flashUpgraded(unit);
  }

  /** Item events the sheet plays itself: a smelted bag tile dissolves into dust, an upgraded tile bursts in its new rarity. */
  onEvents(events: GameEvent[]): void {
    for (const event of events) {
      if (event.type === 'ItemUpgraded') this.upgraded = event.after;
      if (event.type !== 'ItemSmelted' || !this.visible || !this.state) continue;
      const tile = this.bag.tiles[this.state.inventory.findIndex((item) => item.id === event.item.id)];
      if (tile) this.forgeFx.smelt({ x: tile.x, y: tile.y }, INV.bag.tile * tile.scale.x, RARITY_COLOR[event.item.rarity], event.dust, event.amount, this.dust.anchor(event.dust));
    }
  }

  private flashUpgraded(unit: UnitState): void {
    const item = this.upgraded;
    this.upgraded = null;
    if (!item || !this.visible || !this.state) return;
    const slotTile = unit.equipment[item.slot]?.id === item.id ? this.slotTiles[item.slot] : undefined;
    const bagTile = this.bag.tiles[this.state.inventory.findIndex((other) => other.id === item.id)];
    const tile = slotTile ?? bagTile;
    tile?.flash(RARITY_COLOR[item.rarity]);
    if (tile) this.forgeFx.burst('upgrade', { x: tile.x, y: tile.y }, INV.bag.tile * tile.scale.x);
  }

  private drawSlot(unit: UnitState, slot: ItemSlot): void {
    const item = unit.equipment[slot];
    const tile = this.slotTiles[slot];
    tile.set(item, { ghost: slot, selected: this.selected?.kind === 'worn' && this.selected.slot === slot });
    this.slotNames[slot].text = item ? `${t(`slot.${slot}`)}\n${itemName(item)}` : `${t(`slot.${slot}`)}\n${t('ui.empty_slot')}`;
    this.slotNames[slot].style.fill = item ? RARITY_COLOR[item.rarity] : UI_COLOR.dim;
    const key = `${unit.uid}:${slot}`;
    const before = this.worn.get(key);
    if (item && before !== undefined && before !== item.id) tile.flash(RARITY_COLOR[item.rarity]);
    this.worn.set(key, item?.id ?? null);
  }

  private drawDetail(state: RunState, unit: UnitState): void {
    const sel = this.selected;
    const item: ItemInstance | undefined | null = sel?.kind === 'bag' ? state.inventory.find((i) => i.id === sel.id) : sel?.kind === 'worn' ? unit.equipment[sel.slot] : null;
    if (!sel || !item) {
      this.selected = null;
      this.detail.hide();
      return;
    }
    const high = item.rarity === 'legendary' || item.rarity === 'mythic';
    this.detail.show(
      { content: this.content, unit, item, where: sel.kind, worn: unit.equipment[item.slot], bagFull: state.inventory.length >= inventoryMax(this.content, state), sellGold: sellValue(this.content, state, item), editable: this.editable, usable: canUse(this.content, unit, item), sellArmed: this.armed === item.id, forge: forgeInfo(this.content, state, item) },
      {
        equip: () => this.act({ type: 'equipItem', itemId: item.id, uid: unit.uid }),
        unequip: () => this.act({ type: 'unequipItem', uid: unit.uid, slot: item.slot }),
        sell: () => {
          if (high && this.armed !== item.id) {
            this.armed = item.id;
            this.refresh(state, this.editable);
          } else this.act({ type: 'sellItem', itemId: item.id });
        },
        smelt: () => this.act({ type: 'smeltItem', itemId: item.id }),
        upgrade: () => this.upgradeAct(item),
        close: () => this.select(null),
      },
    );
  }

  /** The card stays open after an upgrade (the same item, one rarity up) so a second step is one tap away. */
  private upgradeAct(item: ItemInstance): void {
    this.armed = null;
    this.send({ type: 'upgradeItem', itemId: item.id });
  }

  private act(action: Action): void {
    this.selected = null;
    this.armed = null;
    this.detail.hide();
    this.send(action);
  }
}

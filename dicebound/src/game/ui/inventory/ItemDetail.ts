import { Container, Graphics } from 'pixi.js';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import type { ItemInstance, UnitState } from '../../../sim/types';
import type { Tweener } from '../../anim/tween';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { ItemTile } from './ItemTile';
import { affixLines, classText, compareRows, itemName, num } from './itemModel';
import { Btn, roundBox, txt } from './kit';
import { INV } from './tuning';

export interface DetailModel {
  content: Content;
  unit: UnitState;
  item: ItemInstance;
  where: 'bag' | 'worn';
  /** What the unit wears in the item's slot (compared against when the item is in the bag). */
  worn: ItemInstance | null;
  bagFull: boolean;
  /** Gold a sale pays now (sim sellValue: charms and relics raise it). */
  sellGold: number;
  editable: boolean;
  usable: boolean;
  /** The sell button was tapped once: a high-rarity item waits for the second tap. */
  sellArmed: boolean;
}

export interface DetailHandlers {
  equip(): void;
  unequip(): void;
  sell(): void;
  close(): void;
}

const COL = { value: 300, delta: 560, was: 820 };

/** The card over the sheet for one item: what it is, what it would change, and what can be done with it. */
export class ItemDetail extends Container {
  constructor(private readonly tweener: Tweener) {
    super();
    this.visible = false;
  }

  hide(): void {
    this.visible = false;
    for (const child of this.removeChildren()) child.destroy({ children: true });
  }

  show(m: DetailModel, on: DetailHandlers): void {
    for (const child of this.removeChildren()) child.destroy({ children: true });
    this.visible = true;
    const { card } = INV;
    const color = RARITY_COLOR[m.item.rarity];
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: card.dimAlpha });
    dim.eventMode = 'static';
    dim.on('pointertap', on.close);
    const view = new Container();
    view.eventMode = 'static';
    const body = new Container();
    const inner = card.w - card.pad * 2;
    let y = card.pad;

    const tile = new ItemTile(card.iconSize, this.tweener, () => undefined);
    tile.eventMode = 'none';
    tile.set(m.item, { bigAura: true });
    tile.position.set(card.pad, y);
    const textX = card.pad + card.iconSize + 30;
    const textW = card.w - textX - card.pad - card.closeSize + 20;
    const name = txt(itemName(m.item), 50, color, { bold: true, wrap: textW });
    const kind = txt(`${t(`rarity.${m.item.rarity}`)}  ·  ${t(`slot.${m.item.slot}`)}`, INV.text.label, color, { bold: true, wrap: textW });
    const usage = txt(m.usable ? classText(m.content, m.item) : t('inv.cannot_use', { unit: t(`unit.${m.unit.unitId}.name`) }), INV.text.label, m.usable ? UI_COLOR.dim : UI_COLOR.warn, { bold: !m.usable, wrap: textW });
    name.position.set(textX, y - 4);
    kind.position.set(textX, name.y + name.height + 2);
    usage.position.set(textX, kind.y + kind.height + 4);
    body.addChild(tile, name, kind, usage);
    y += card.iconSize + 22;

    const compare = m.where === 'bag';
    const rows = compareRows(m.item, compare ? m.worn : null);
    if (compare) {
      for (const [x, key] of [[COL.value, 'inv.col_new'], [COL.delta, 'inv.col_change'], [COL.was, 'inv.col_worn']] as const) {
        const head = txt(t(key), INV.text.small, UI_COLOR.dim, { bold: true });
        head.position.set(card.pad + x, y);
        body.addChild(head);
      }
      y += INV.text.small + 10;
    }
    for (const row of rows) {
      const label = txt(t(`stat.${row.stat}`), INV.text.body, UI_COLOR.text, { bold: true });
      const value = txt(row.value > 0 ? `+${num(row.value)}%` : '—', INV.text.body, row.value > 0 ? color : UI_COLOR.dim, { bold: true });
      label.position.set(card.pad, y);
      value.position.set(card.pad + COL.value, y);
      body.addChild(label, value);
      if (compare) {
        const up = row.delta > 0;
        const same = row.delta === 0;
        const delta = txt(same ? '=' : `${up ? '▲ +' : '▼ '}${num(row.delta)}%`, INV.text.body, same ? UI_COLOR.dim : up ? INV.statAnim.up : INV.statAnim.down, { bold: true });
        const was = txt(row.worn > 0 ? `+${num(row.worn)}%` : '—', INV.text.body, UI_COLOR.dim, { bold: true });
        delta.position.set(card.pad + COL.delta, y);
        was.position.set(card.pad + COL.was, y);
        body.addChild(delta, was);
      }
      y += card.rowH;
    }
    if (compare && !m.worn) {
      const empty = txt(t('inv.slot_free'), INV.text.small, UI_COLOR.dim, { wrap: inner });
      empty.position.set(card.pad, y);
      body.addChild(empty);
      y += empty.height + 8;
    }

    const affix = affixLines(m.content, m.item);
    if (affix) {
      y += 10;
      const aName = txt(affix.name, INV.text.body + 2, color, { bold: true, wrap: inner });
      aName.position.set(card.pad, y);
      const aDesc = txt(affix.desc, INV.text.body, UI_COLOR.text, { wrap: inner });
      aDesc.position.set(card.pad, aName.y + aName.height + 2);
      body.addChild(aName, aDesc);
      y = aDesc.y + aDesc.height + 8;
    }

    const gold = m.sellGold;
    if (m.where === 'bag') {
      const sell = txt(t('inv.sell_value', { n: gold }), INV.text.label, UI_COLOR.gold, { bold: true });
      sell.position.set(card.pad, y + 6);
      body.addChild(sell);
      y += sell.height + 18;
    }
    if (m.where === 'worn' && m.bagFull) {
      const full = txt(t('inv.bag_full'), INV.text.label, UI_COLOR.warn, { bold: true, wrap: inner });
      full.position.set(card.pad, y + 6);
      body.addChild(full);
      y += full.height + 14;
    }
    y += 14;

    const buttons = new Container();
    buttons.position.set(card.pad, y);
    if (m.where === 'bag') {
      const hasWorn = m.worn !== null;
      const equip = new Btn(600, card.buttonH, t(hasWorn ? 'inv.swap' : 'ui.equip'), on.equip);
      equip.setTone('equip');
      equip.setEnabled(m.editable && m.usable);
      const high = m.item.rarity === 'legendary' || m.item.rarity === 'mythic';
      const sellW = inner - 600 - card.buttonGap;
      const sell = new Btn(sellW, card.buttonH, t(m.sellArmed ? 'inv.sell_confirm' : 'ui.sell', { n: gold }), on.sell);
      sell.setTone(m.sellArmed && high ? 'danger' : 'sell');
      sell.setEnabled(m.editable);
      sell.position.set(600 + card.buttonGap, 0);
      buttons.addChild(equip, sell);
    } else {
      const off = new Btn(inner, card.buttonH, t('ui.unequip'), on.unequip);
      off.setTone('neutral');
      off.setEnabled(m.editable && !m.bagFull);
      buttons.addChild(off);
    }
    body.addChild(buttons);
    y += card.buttonH + card.pad;

    view.addChild(roundBox(card.w, y, card.radius, INV.panel.back, color, card.line), body);
    const close = new Btn(card.closeSize, card.closeSize, '✕', on.close);
    close.position.set(card.w - card.closeSize - 18, 18);
    view.addChild(close);
    view.position.set((DESIGN_WIDTH - card.w) / 2, Math.max(16, (DESIGN_HEIGHT - y) / 2));
    this.addChild(dim, view);
  }
}

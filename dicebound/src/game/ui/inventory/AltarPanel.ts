import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { DUST_IDS } from '../../../data/itemSchema';
import { dustOf } from '../../../sim/forge';
import { craftBlock, helpersOf } from '../../../sim/helpers';
import type { Action, RunState } from '../../../sim/types';
import type { Tweener } from '../../anim/tween';
import type { GameAssets } from '../../assets';
import { UI_COLOR } from '../../theme';
import { DustRow } from './DustRow';
import { Btn, drawDiamond, roundBox, txt } from './kit';
import { INV } from './tuning';

const BLOCK_TEXT = { dust: 'altar.need_dust', max_stars: 'altar.max_stars', slots: 'altar.slots_full', ended: 'altar.need_dust' } as const;

/**
 * The Summoning Altar: an entry button for the character sheet, and the full-screen panel of helper cards
 * (art, name, what it does, cost in dust, stars owned, Craft / Star up, and Dismiss behind a second tap).
 */
export class AltarPanel extends Container {
  /** Goes in the sheet's top row; shown only while management actions are allowed. */
  readonly entry: Btn;
  private readonly cards = new Container();
  private readonly dust: DustRow;
  private state: RunState | null = null;
  /** Helper whose Dismiss was tapped once and waits for the confirming tap. */
  private armed: string | null = null;
  private editable = false;

  constructor(private readonly content: Content, private readonly assets: GameAssets, tweener: Tweener, private readonly send: (action: Action) => void) {
    super();
    this.visible = false;
    const a = INV.altar;
    this.entry = new Btn(a.entry.w, a.entry.h, t('altar.button'), () => this.open());
    this.entry.setTone('forge');
    this.entry.position.set(a.entry.x, a.entry.y);
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: INV.dimAlpha });
    dim.eventMode = 'static';
    const { panel } = INV;
    const frame = roundBox(panel.w, panel.h, panel.radius, panel.back, UI_COLOR.panelLine, panel.line, panel.backAlpha);
    frame.position.set(panel.x, panel.y);
    frame.eventMode = 'static';
    const title = txt(t('altar.title'), a.title.size, UI_COLOR.gold, { bold: true });
    title.position.set(a.title.x, a.title.y);
    const hint = txt(t('altar.hint', { max: content.helpers.maxActive }), a.hint.size, UI_COLOR.dim, { wrap: a.hint.w });
    hint.position.set(a.hint.x, a.hint.y);
    this.dust = new DustRow(tweener);
    this.dust.position.set(a.dust.x, a.dust.y);
    const close = new Btn(INV.close.w, INV.close.h, '✕', () => this.close());
    close.position.set(INV.close.x, INV.close.y);
    this.addChild(dim, frame, title, hint, this.dust, close, this.cards);
  }

  get isOpen(): boolean {
    return this.visible;
  }

  open(): void {
    this.visible = true;
    this.armed = null;
    if (this.state) this.draw(this.state);
  }

  close(): boolean {
    if (!this.visible) return false;
    this.visible = false;
    this.armed = null;
    return true;
  }

  /**
   * Follows the sheet: the entry shows only while crafting is legal. An open panel stays open while an action plays
   * out (its buttons wait, disabled) and redraws from the state.
   */
  refresh(state: RunState, editable: boolean): void {
    this.state = state;
    this.editable = editable;
    this.entry.visible = editable;
    if (this.visible) this.draw(state);
  }

  private draw(state: RunState): void {
    for (const child of this.cards.removeChildren()) child.destroy({ children: true });
    this.dust.set(dustOf(state));
    const { card } = INV.altar;
    const order = this.content.helpers.order;
    const left = INV.panel.x + (INV.panel.w - (order.length * card.w + (order.length - 1) * card.gap)) / 2;
    order.forEach((id, i) => {
      const view = this.card(state, id);
      view.position.set(left + i * (card.w + card.gap), card.y);
      this.cards.addChild(view);
    });
  }

  private card(state: RunState, id: string): Container {
    const { card } = INV.altar;
    const def = this.content.helpers.byId[id];
    const owned = helpersOf(state).find((h) => h.helperId === id);
    const view = new Container();
    const inner = card.w - card.pad * 2;
    view.addChild(roundBox(card.w, card.h, card.radius, card.back, owned ? UI_COLOR.gold : UI_COLOR.panelLine, owned ? card.ownedLine : card.line));

    const art = new Sprite(this.assets.frame(`summon_${def?.tier ?? 'small'}_${id}_idle`));
    art.anchor.set(0.5);
    art.scale.set(Math.min(card.art / art.texture.width, card.art / art.texture.height));
    art.position.set(card.w / 2, card.pad + card.art / 2);
    const max = this.content.helpers.maxStars;
    const stars = txt('★'.repeat(owned?.stars ?? 0) + '☆'.repeat(max - (owned?.stars ?? 0)), card.stars, owned ? UI_COLOR.gold : UI_COLOR.dim, { bold: true });
    stars.position.set(card.pad, card.pad);
    const kind = txt(t(def?.flying ? 'altar.flying' : 'altar.ground'), card.body, UI_COLOR.dim, { bold: true });
    kind.anchor.set(1, 0);
    kind.position.set(card.w - card.pad, card.pad + card.art - kind.height);
    let y = card.pad + card.art + 6;
    const name = txt(t(`helper.${id}.name`), card.name, UI_COLOR.text, { bold: true, wrap: inner });
    name.position.set(card.pad, y);
    y += name.height + 6;
    const tag = txt(t('altar.stats', { hp: def?.hpPct ?? 0, atk: def?.atkPct ?? 0 }), card.body, UI_COLOR.dim, { wrap: inner });
    tag.position.set(card.pad, y);
    y += tag.height + 8;
    const desc = txt(t(`helper.${id}.desc`), card.body, UI_COLOR.text, { wrap: inner });
    desc.position.set(card.pad, y);
    view.addChild(art, stars, kind, name, tag, desc);

    const dismissY = card.h - card.pad - card.dismissH;
    const craftY = dismissY - card.buttonGap - card.craftH;
    this.costRow(view, state, id, craftY - card.gem * 2 - 18);
    const block = craftBlock(this.content, state, id);
    const craft = new Btn(inner, card.craftH, block ? t(BLOCK_TEXT[block], { max: this.content.helpers.maxActive }) : t(owned ? 'altar.star_up' : 'altar.craft'), () => this.act({ type: 'craftHelper', helperId: id }));
    craft.setTone(block ? 'neutral' : 'forge');
    craft.setEnabled(block === null && this.editable);
    craft.position.set(card.pad, craftY);
    view.addChild(craft);
    if (owned) {
      const armed = this.armed === id;
      const dismiss = new Btn(inner, card.dismissH, t(armed ? 'altar.dismiss_confirm' : 'altar.dismiss'), () => this.dismiss(id));
      dismiss.setTone(armed ? 'danger' : 'neutral');
      dismiss.setEnabled(this.editable);
      dismiss.position.set(card.pad, dismissY);
      view.addChild(dismiss);
    }
    return view;
  }

  /** The craft cost as dust diamonds with amounts; an amount the player cannot cover turns red. */
  private costRow(view: Container, state: RunState, id: string, y: number): void {
    const { card } = INV.altar;
    const cost = this.content.helpers.byId[id]?.cost ?? {};
    const dust = dustOf(state);
    let x = card.pad + card.gem;
    for (const kind of DUST_IDS) {
      const need = cost[kind];
      if (need === undefined) continue;
      const gem = drawDiamond(new Graphics(), card.gem, INV.dust.color[kind]);
      gem.position.set(x, y + card.gem);
      const count = txt(String(need), INV.text.body, dust[kind] >= need ? UI_COLOR.text : UI_COLOR.warn, { bold: true });
      count.position.set(x + card.gem + 10, y + card.gem - count.height / 2);
      view.addChild(gem, count);
      x += card.costStep;
    }
  }

  private dismiss(id: string): void {
    if (this.armed !== id) {
      this.armed = id;
      if (this.state) this.draw(this.state);
      return;
    }
    this.act({ type: 'dismissHelper', helperId: id });
  }

  private act(action: Action): void {
    this.armed = null;
    this.send(action);
  }
}

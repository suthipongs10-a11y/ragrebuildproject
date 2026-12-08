import { Container, Graphics, Sprite, type Text, type Texture } from 'pixi.js';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { DUST_IDS } from '../../../data/itemSchema';
import { dustOf } from '../../../sim/forge';
import type { HelperTier } from '../../../data/helperSchema';
import { craftBlock, helpersOf } from '../../../sim/helpers';
import { familiarCraftBlock, familiarsOf } from '../../../sim/familiars';
import type { Action, RunState } from '../../../sim/types';
import type { Tweener } from '../../anim/tween';
import type { GameAssets } from '../../assets';
import { realFrame } from '../../artStore';
import { UI_COLOR } from '../../theme';
import { CloseButton } from './CloseButton';
import { DustRow } from './DustRow';
import { buildDragonCard } from './dragonCard';
import { buildHelperCard, type HelperCardState } from './helperCard';
import { buildFamiliarCard } from './familiarCard';
import { HostPicker, type PickMode } from './HostPicker';
import { Btn, dustMark, roundBox, txt } from './kit';
import { INV } from './tuning';

const BLOCK_TEXT = { dust: 'altar.need_dust', max_stars: 'altar.max_stars', slots: 'altar.slots_full', ended: 'altar.need_dust', locked: 'altar.locked_short', tier_full: 'altar.tier_full' } as const;
/** The altar's three shelves: the small helpers, the familiars (they perch on a hero) and the dragons. */
type AltarTab = HelperTier | 'familiar';
const TABS: Array<{ tier: AltarTab; key: string }> = [{ tier: 'small', key: 'altar.tab_helpers' }, { tier: 'familiar', key: 'altar.tab_familiars' }, { tier: 'dragon', key: 'altar.tab_dragons' }];

/**
 * The Summoning Altar: an entry button for the character sheet, and the full-screen panel with two tabs: the helper
 * cards (art, name, what it does, cost in dust, stars owned, Craft / Star up, and Dismiss behind a second tap) and
 * the two large dragon cards (see dragonCard.ts).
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
  private tab: AltarTab = 'small';
  /** The "Choose a hero" step for a familiar's first craft or a move. */
  private readonly picker: HostPicker;
  private readonly tabButtons: Btn[] = [];
  private readonly hint: Text;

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
    const backdrop = this.backdrop();
    const title = txt(t('altar.title'), a.title.size, UI_COLOR.gold, { bold: true });
    title.position.set(a.title.x, a.title.y);
    const hint = txt('', a.hint.size, UI_COLOR.dim, { wrap: a.hint.w });
    hint.position.set(a.hint.x, a.hint.y);
    this.hint = hint;
    TABS.forEach(({ tier, key }, i) => {
      const tab = new Btn(a.tabs.w, a.tabs.h, t(key), () => this.showTab(tier));
      tab.position.set(a.tabs.x + i * (a.tabs.w + a.tabs.gap), a.tabs.y);
      this.tabButtons.push(tab);
    });
    this.dust = new DustRow(tweener);
    this.dust.position.set(a.dust.x, a.dust.y);
    const close = new CloseButton(INV.close.w, INV.close.h, () => this.close());
    close.position.set(INV.close.x, INV.close.y);
    this.picker = new HostPicker(content, assets);
    this.addChild(dim, frame, ...(backdrop ? [backdrop] : []), title, hint, ...this.tabButtons, this.dust, close, this.cards, this.picker);
  }

  /** The altar picture covering the panel (clipped to its rounded corners) under a dark wash, or null without the art. */
  private backdrop(): Container | null {
    if (!this.assets.hasImage('bg_summon_altar')) return null;
    const { panel } = INV;
    const out = new Container();
    const art = new Sprite(this.assets.image('bg_summon_altar'));
    art.anchor.set(0.5);
    art.scale.set(Math.max(panel.w / art.texture.width, panel.h / art.texture.height));
    art.position.set(panel.x + panel.w / 2, panel.y + panel.h / 2);
    const wash = new Graphics().rect(panel.x, panel.y, panel.w, panel.h).fill({ color: UI_COLOR.black, alpha: INV.altar.backdropDim });
    const clip = new Graphics().roundRect(panel.x, panel.y, panel.w, panel.h, panel.radius).fill(0xffffff);
    out.addChild(art, wash, clip);
    out.mask = clip;
    out.eventMode = 'none';
    return out;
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
    // Back out of the hero pick first; the altar stays open.
    if (this.picker.close()) return true;
    this.visible = false;
    this.armed = null;
    return true;
  }

  /** Shuts the altar and any open hero pick in one go (the sheet closing under it). */
  shut(): void {
    this.picker.close();
    this.close();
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

  private showTab(tier: AltarTab): void {
    this.tab = tier;
    this.armed = null;
    if (this.state) this.draw(this.state);
  }

  private draw(state: RunState): void {
    for (const child of this.cards.removeChildren()) child.destroy({ children: true });
    this.dust.set(dustOf(state));
    TABS.forEach(({ tier }, i) => this.tabButtons[i]?.setTone(tier === this.tab ? 'forge' : 'neutral'));
    this.hint.text = t(this.tab === 'dragon' ? 'altar.dragon_hint' : this.tab === 'familiar' ? 'altar.familiar_hint' : 'altar.hint', { max: this.content.helpers.maxActive });
    const { card } = INV.altar;
    const order = this.tab === 'familiar' ? this.content.helpers.familiars.order : this.content.helpers.order.filter((id) => this.content.helpers.byId[id]?.tier === this.tab);
    const w = this.tab === 'dragon' ? INV.altar.dragon.w : card.w;
    const gap = this.tab === 'dragon' ? INV.altar.dragon.gap : card.gap;
    const left = INV.panel.x + (INV.panel.w - (order.length * w + (order.length - 1) * gap)) / 2;
    order.forEach((id, i) => {
      const view = this.tab === 'dragon' ? this.dragonCard(state, id) : this.tab === 'familiar' ? this.familiarCard(state, id) : this.card(state, id);
      view.position.set(left + i * (w + gap), card.y);
      this.cards.addChild(view);
    });
  }

  private familiarCard(state: RunState, id: string): Container {
    const owned = familiarsOf(state).find((f) => f.familiarId === id);
    return buildFamiliarCard(this.content, this.assets, state, id, owned, familiarCraftBlock(this.content, state, id), {
      stars: (n, x, y) => this.stars(n, x, y),
      costRow: (view, familiarId, y) => this.costRow(view, state, familiarId, y),
      craft: () => (owned ? this.act({ type: 'craftFamiliar', familiarId: id, uid: null }) : this.pick(state, id, 'craft')),
      move: () => this.pick(state, id, 'move'),
      editable: this.editable,
    });
  }

  /** The hero step: a first craft perches the new familiar on the pick, a move sends the owned one there. */
  private pick(state: RunState, familiarId: string, mode: PickMode): void {
    this.picker.open(state, familiarId, mode, (uid) => this.act(mode === 'craft' ? { type: 'craftFamiliar', familiarId, uid } : { type: 'attachFamiliar', familiarId, uid }));
  }

  private dragonCard(state: RunState, id: string): Container {
    const owned = helpersOf(state).find((h) => h.helperId === id);
    const block = craftBlock(this.content, state, id);
    return buildDragonCard(this.content, this.assets, id, owned, block, {
      stars: (n, x, y) => this.stars(n, x, y),
      costRow: (view, helperId, x, y) => this.costRow(view, state, helperId, y, x),
      craft: () => this.act({ type: 'craftHelper', helperId: id }),
      dismiss: () => this.dismiss(id),
      craftText: block ? t(BLOCK_TEXT[block], { max: this.content.helpers.maxActive }) : t(owned ? 'altar.star_up' : 'altar.craft'),
      dismissText: t(this.armed === id ? 'altar.dismiss_confirm' : 'altar.dismiss'),
      dismissArmed: this.armed === id,
      editable: this.editable,
    });
  }

  private card(state: RunState, id: string): Container {
    const { card } = INV.altar;
    const def = this.content.helpers.byId[id];
    const owned = helpersOf(state).find((h) => h.helperId === id);
    const block = craftBlock(this.content, state, id);
    const look: HelperCardState = owned ? 'owned' : block === 'slots' ? 'locked' : 'available';
    const view = new Container();
    const inner = card.w - card.pad * 2;
    view.addChild(buildHelperCard(look, card.w, card.h) ?? roundBox(card.w, card.h, card.radius, card.back, owned ? UI_COLOR.gold : UI_COLOR.panelLine, owned ? card.ownedLine : card.line));

    const art = new Sprite(this.assets.frame(`summon_${def?.tier ?? 'small'}_${id}_idle`));
    art.anchor.set(0.5);
    art.scale.set(Math.min(card.art / art.texture.width, card.art / art.texture.height));
    art.position.set(card.w / 2, card.artY);
    if (look === 'locked') {
      art.alpha = 0.25;
      art.tint = 0x9a9a9a;
    }
    view.addChild(art, this.stars(owned?.stars ?? 0, card.starsLeft, card.starsY));
    // An owned helper says so in green where its kind was: the card must show at a glance that the craft worked.
    const kind = txt(t(owned ? 'altar.in_team' : def?.flying ? 'altar.flying' : 'altar.ground'), card.kind, owned ? UI_COLOR.heal : UI_COLOR.dim, { bold: true });
    kind.anchor.set(1, 0.5);
    kind.position.set(card.w - card.kindRight, card.starsY);
    let y = card.textY;
    const name = txt(t(`helper.${id}.name`), card.name, UI_COLOR.text, { bold: true, wrap: inner });
    name.position.set(card.pad, y);
    y += name.height + 4;
    const tag = txt(t('altar.stats', { hp: def?.hpPct ?? 0, atk: def?.atkPct ?? 0 }), card.tag, UI_COLOR.dim, { wrap: inner });
    tag.position.set(card.pad, y);
    y += tag.height + 4;
    const desc = txt(t(`helper.${id}.desc`), card.body, UI_COLOR.text, { wrap: inner });
    desc.position.set(card.pad, y);
    view.addChild(kind, name, tag, desc);

    const dismissY = card.h - card.bottom - card.dismissH;
    const craftY = dismissY - card.buttonGap - card.craftH;
    this.costRow(view, state, id, craftY - card.gem * 2 - 4);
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

  /** The star row under the creature's window: `ui_star_full` for stars owned, `ui_star_empty` for the rest (letters without the art). */
  private stars(owned: number, x: number, y: number): Container {
    const { card } = INV.altar;
    const max = this.content.helpers.maxStars;
    const row = new Container();
    const full = realFrame('ui_star_full');
    const empty = realFrame('ui_star_empty');
    if (!full || !empty) {
      const text = txt('★'.repeat(owned) + '☆'.repeat(max - owned), card.stars, owned ? UI_COLOR.gold : UI_COLOR.dim, { bold: true });
      text.anchor.set(0, 0.5);
      text.position.set(x, y);
      row.addChild(text);
      return row;
    }
    const left = x + card.starSize / 2;
    for (let i = 0; i < max; i++) {
      const tex: Texture = i < owned ? full : empty;
      const star = new Sprite(tex);
      star.anchor.set(0.5);
      star.scale.set(card.starSize / tex.width);
      star.position.set(left + i * card.starStep, y);
      row.addChild(star);
    }
    return row;
  }

  /** The craft cost as dust icons with amounts; an amount the player cannot cover turns red. */
  private costRow(view: Container, state: RunState, id: string, y: number, from: number = INV.altar.card.pad): void {
    const { card, cost: size } = INV.altar;
    const cost = (this.content.helpers.byId[id] ?? this.content.helpers.familiars.byId[id])?.cost ?? {};
    const dust = dustOf(state);
    let x = from + size.icon / 2;
    for (const kind of DUST_IDS) {
      const need = cost[kind];
      if (need === undefined) continue;
      const mark = dustMark(kind, size.icon, true);
      mark.position.set(x, y + card.gem);
      const count = txt(String(need), INV.text.body, dust[kind] >= need ? UI_COLOR.text : UI_COLOR.warn, { bold: true });
      count.position.set(x + size.icon / 2 + size.gap, y + card.gem - count.height / 2);
      view.addChild(mark, count);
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

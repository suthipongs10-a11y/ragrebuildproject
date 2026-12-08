import { Container, Graphics, Text } from 'pixi.js';
import type { InputAction } from '../../../app/input';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import type { Action, RunState } from '../../../sim/types';
import { prefersReducedMotion } from '../../anim/tuning';
import { backOut, easeOut, type Tweener } from '../../anim/tween';
import type { GameAssets } from '../../assets';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { Btn, roundBox, txt } from '../inventory/kit';
import { charmIcon, charmText } from './CharmIcon';
import { CHARM } from './tuning';

const GLOW_RARITIES = new Set(['legendary', 'mythic']);
const TAU = Math.PI * 2;

interface Card {
  view: Container;
  icon: Container;
  id: string;
  index: number;
}

/**
 * The charm pick screen (phase 'charm'): three tall cards in their rarity colour, a SKIP button that pays gold.
 * Cards drop in one after another and each icon spins like a slot reel; legendary and mythic cards glow.
 */
export class CharmOffer extends Container {
  private readonly cards: Card[] = [];
  /** Made fresh per offer: hide() destroys every child. */
  private ring = new Graphics();
  private skip: Btn | null = null;
  private send: (action: Action) => void = () => undefined;
  private focus = 0;
  private token = 0;
  private picked: Card | null = null;
  private skipGold = 0;
  /** Cards take taps only once they have landed. */
  private armed = false;
  /** Card scale: 1, or less when an offer has more cards than fit across the screen (a widened offer). */
  private fit = 1;

  constructor(private readonly content: Content, private readonly assets: GameAssets, private readonly tweener: Tweener) {
    super();
    this.visible = false;
  }

  hide(): void {
    this.token++;
    this.visible = false;
    this.alpha = 1;
    this.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.cards.length = 0;
    this.picked = null;
    this.armed = false;
    this.skip = null;
  }

  /** Scene position of the picked card's icon, for the flight into the charm bar. */
  get pickedAt(): { x: number; y: number } | null {
    const card = this.picked;
    return card ? { x: this.x + card.view.x, y: this.y + card.view.y + (this.iconY() - CHARM.offer.card.h / 2) * this.fit } : null;
  }

  private iconY(): number {
    const { pad, bandH, icon } = CHARM.offer.card;
    return pad + bandH * 0.55 + icon / 2;
  }

  show(state: RunState, send: (action: Action) => void): void {
    this.hide();
    this.send = send;
    this.visible = true;
    const run = ++this.token;
    this.skipGold = this.content.charmOffer.skipGold;
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: CHARM.offer.dim });
    dim.eventMode = 'static';
    const title = txt(t('charm.offer_title'), CHARM.text.title, UI_COLOR.gold, { bold: true });
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, CHARM.offer.titleY);
    this.addChild(dim, title);

    const { card } = CHARM.offer;
    const count = state.charmOffer.length;
    const full = count * card.w + (count - 1) * card.gap;
    this.fit = Math.min(1, (DESIGN_WIDTH - card.gap * 2) / full);
    const w = card.w * this.fit;
    const gap = card.gap * this.fit;
    const total = count * w + (count - 1) * gap;
    state.charmOffer.forEach((id, index) => {
      const view = this.buildCard(id, index);
      view.view.scale.set(this.fit);
      view.view.position.set((DESIGN_WIDTH - total) / 2 + index * (w + gap) + w / 2, CHARM.offer.cardsY + (card.h * this.fit) / 2);
      this.cards.push(view);
      this.addChild(view.view);
    });
    const { skip } = CHARM.offer;
    this.skip = new Btn(skip.w, skip.h, t('charm.skip', { gold: this.skipGold }), () => this.press(-1));
    this.skip.setTone('sell');
    this.skip.position.set((DESIGN_WIDTH - skip.w) / 2, skip.y);
    this.ring = new Graphics();
    this.addChild(this.skip, this.ring);
    this.focus = 0;
    this.drawFocus();
    void this.reveal(run);
  }

  private buildCard(id: string, index: number): Card {
    const { card } = CHARM.offer;
    const def = this.content.charms[id];
    const rarity = def?.rarity ?? 'common';
    const color = RARITY_COLOR[rarity];
    const view = new Container();
    view.pivot.set(card.w / 2, card.h / 2);
    if (GLOW_RARITIES.has(rarity)) view.addChild(this.glow(color, rarity === 'mythic'));
    view.addChild(roundBox(card.w, card.h, card.radius, CHARM.color.card, color, card.line));
    view.addChild(new Graphics().roundRect(card.line, card.line, card.w - card.line * 2, card.bandH, card.radius - 4).fill({ color, alpha: 0.22 }));
    const tag = txt(t(`rarity.${rarity}`), CHARM.text.tag, color, { bold: true });
    tag.anchor.set(0.5, 0);
    tag.position.set(card.w / 2, card.pad - 6);
    const icon = charmIcon(this.content, this.assets, id, card.icon);
    icon.position.set(card.w / 2, this.iconY());
    const text = charmText(this.content, id);
    const name = txt(text.name, CHARM.text.name, UI_COLOR.text, { bold: true, wrap: card.w - card.pad * 2, align: 'center' });
    name.anchor.set(0.5, 0);
    name.position.set(card.w / 2, this.iconY() + card.icon / 2 + 14);
    const desc = txt(text.desc, CHARM.text.desc, UI_COLOR.text, { wrap: card.w - card.pad * 2, align: 'center' });
    desc.anchor.set(0.5, 0);
    desc.position.set(card.w / 2, name.y + name.height + 10);
    view.addChild(tag, icon, name, desc);
    if (def?.cursed) view.addChild(this.cursedTag(card.w / 2, card.h - card.pad - 26));
    return { view, icon, id, index };
  }

  private cursedTag(x: number, y: number): Container {
    const pill = new Container();
    const label: Text = txt(t('charm.cursed'), CHARM.text.tag, CHARM.color.curse, { bold: true });
    label.anchor.set(0.5);
    const w = label.width + 56;
    const back = roundBox(w, 52, 26, CHARM.color.curseBack, CHARM.color.curse, 4);
    back.position.set(-w / 2, -26);
    pill.addChild(back, label);
    pill.position.set(x, y);
    return pill;
  }

  /** A halo of stacked outlines past the card edge, pulsed once it is on screen. */
  private glow(color: number, strong: boolean): Graphics {
    const { glow, card } = CHARM.offer;
    const halo = new Graphics();
    const bands = strong ? glow.bands + 2 : glow.bands;
    const step = (strong ? glow.reach * 1.35 : glow.reach) / bands;
    for (let i = bands - 1; i >= 0; i--) {
      const grow = step * (i + 1);
      halo.roundRect(-grow, -grow, card.w + grow * 2, card.h + grow * 2, card.radius + grow).stroke({ width: step + 1, color, alpha: glow.alpha * (1 - i / bands) });
    }
    halo.blendMode = 'add';
    halo.eventMode = 'none';
    return halo;
  }

  private async reveal(run: number): Promise<void> {
    const { reveal } = CHARM.offer;
    if (prefersReducedMotion()) return this.armCards(run);
    for (const c of this.cards) c.view.visible = false;
    await Promise.all(this.cards.map((c, i) => this.dropIn(c, i * reveal.stagger, run)));
    this.armCards(run);
  }

  private async dropIn(card: Card, delay: number, run: number): Promise<void> {
    const { reveal } = CHARM.offer;
    const rest = card.view.y;
    await this.tweener.wait(delay);
    if (run !== this.token) return;
    card.view.visible = true;
    const reel = this.spinReel(card, run);
    await this.tweener.run(
      reveal.duration,
      (v) => {
        if (run !== this.token) return;
        card.view.alpha = Math.min(1, v * 2);
        card.view.y = rest + reveal.rise * (1 - v);
        card.view.scale.set((reveal.startScale + (1 - reveal.startScale) * v) * this.fit);
      },
      backOut,
    );
    if (run !== this.token) return;
    card.view.alpha = 1;
    card.view.y = rest;
    card.view.scale.set(this.fit);
    await reel;
  }

  /** Swaps the icon for a vertical strip of other charms that scrolls to a stop on the real one (masked to the disc). */
  private async spinReel(card: Card, run: number): Promise<void> {
    const { reveal, card: dims } = CHARM.offer;
    const others = Object.keys(this.content.charms).filter((id) => id !== card.id);
    const strip = new Container();
    const step = dims.icon + 24;
    const faces = Math.min(reveal.reelFaces, others.length);
    const ids = [...Array.from({ length: faces }, (_, i) => others[(card.index * 7 + i * 5) % others.length] ?? card.id), card.id];
    ids.forEach((id, i) => {
      const face = charmIcon(this.content, this.assets, id, dims.icon);
      face.position.y = (i - faces) * step;
      strip.addChild(face);
    });
    const mask = new Graphics().circle(0, 0, dims.icon / 2).fill(0xffffff);
    const holder = new Container();
    holder.position.copyFrom(card.icon.position);
    holder.addChild(strip, mask);
    holder.mask = mask;
    card.icon.visible = false;
    card.view.addChild(holder);
    await this.tweener.run(reveal.reelSpin, (v) => void (run === this.token && (strip.y = -faces * step * (1 - v))), easeOut);
    if (run !== this.token) return;
    card.icon.visible = true;
    holder.destroy({ children: true });
  }

  private armCards(run: number): void {
    if (run !== this.token) return;
    this.armed = true;
    for (const card of this.cards) {
      card.view.eventMode = 'static';
      card.view.cursor = 'pointer';
      card.view.on('pointertap', () => this.press(card.index));
      if (this.content.charms[card.id] && GLOW_RARITIES.has(this.content.charms[card.id]?.rarity ?? '')) void this.pulse(card, run);
    }
  }

  private async pulse(card: Card, run: number): Promise<void> {
    const halo = card.view.children[0];
    if (!halo || prefersReducedMotion()) return;
    const { glow } = CHARM.offer;
    while (run === this.token) await this.tweener.run(glow.pulse, (v) => void (run === this.token && (halo.alpha = 1 - glow.depth * 0.5 * (1 - Math.cos(v * TAU)))));
  }

  /** index -1 = skip. */
  private press(index: number): void {
    if (index < 0) return this.send({ type: 'skipCharm' });
    const card = this.cards[index];
    if (!card || !this.armed) return;
    this.picked = card;
    this.send({ type: 'chooseReward', index });
  }

  /** The offer closes: the picked card flies off (see CharmCues), the rest fade. Resolves once it is gone. */
  async dismiss(): Promise<void> {
    const run = this.token;
    await this.tweener.run(CHARM.offer.fade, (v) => void (run === this.token && (this.alpha = 1 - v)));
    if (run === this.token) this.hide();
  }

  private drawFocus(): void {
    this.ring.clear();
    const { focus, card } = CHARM.offer;
    const target = this.focus < this.cards.length ? this.cards[this.focus] : null;
    if (target) {
      const w = card.w * this.fit;
      const h = card.h * this.fit;
      const x = target.view.x - w / 2;
      const y = target.view.y - h / 2;
      this.ring.roundRect(x - focus.pad, y - focus.pad, w + focus.pad * 2, h + focus.pad * 2, card.radius + focus.pad).stroke({ width: focus.line, color: UI_COLOR.text });
    } else if (this.skip) {
      const { skip } = CHARM.offer;
      this.ring.roundRect(this.skip.x - focus.pad, this.skip.y - focus.pad, skip.w + focus.pad * 2, skip.h + focus.pad * 2, 20).stroke({ width: focus.line, color: UI_COLOR.text });
    }
  }

  /** Keys 1-3 pick, left/right move the focus, confirm presses it, cancel or R skips. */
  handle(action: InputAction): void {
    const digit = /^digit(\d)$/.exec(action);
    if (digit) return this.press(Number(digit[1]) - 1);
    if (action === 'cancel' || action === 'alt') return this.press(-1);
    if (action === 'confirm') return this.press(this.focus < this.cards.length ? this.focus : -1);
    const step = action === 'left' || action === 'up' ? -1 : action === 'right' || action === 'down' ? 1 : 0;
    if (step === 0) return;
    const slots = this.cards.length + 1;
    this.focus = (this.focus + step + slots) % slots;
    this.drawFocus();
  }
}

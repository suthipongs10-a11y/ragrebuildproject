import { Container, Graphics } from 'pixi.js';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { charmProgress } from '../../../sim/charms';
import type { RunState } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { roundBox, txt } from '../inventory/kit';
import { charmIcon, charmText } from './CharmIcon';
import { CHARM } from './tuning';

/** The small card a tap on a held charm opens; a tap anywhere else closes it. */
export class CharmInfoCard extends Container {
  private openId: string | null = null;
  private openAt = -1;

  constructor(private readonly content: Content, private readonly assets: GameAssets) {
    super();
    this.visible = false;
  }

  get shownSlot(): number {
    return this.visible ? this.openAt : -1;
  }

  close(): void {
    this.visible = false;
    this.openId = null;
    this.openAt = -1;
    this.removeChildren().forEach((child) => child.destroy({ children: true }));
  }

  /** `anchor` is the centre-bottom of the slot the card hangs from. */
  open(state: RunState, id: string, slot: number, anchor: { x: number; y: number }): void {
    this.close();
    const { info } = CHARM;
    const def = this.content.charms[id];
    if (!def) return;
    this.visible = true;
    this.openId = id;
    this.openAt = slot;
    const catcher = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: info.dim });
    catcher.eventMode = 'static';
    catcher.on('pointertap', () => this.close());
    const color = RARITY_COLOR[def.rarity];
    const text = charmText(this.content, id);
    const textX = info.pad * 2 + info.icon;
    const inner = info.w - textX - info.pad;
    const name = txt(text.name, CHARM.text.name, UI_COLOR.text, { bold: true, wrap: inner });
    name.position.set(textX, info.pad);
    const tag = txt(t(`rarity.${def.rarity}`), CHARM.text.tag, color, { bold: true });
    tag.position.set(textX, name.y + name.height + 2);
    const desc = txt(text.desc, CHARM.text.desc, UI_COLOR.text, { wrap: info.w - info.pad * 2 });
    desc.position.set(info.pad, Math.max(tag.y + tag.height, info.pad + info.icon) + info.gapY);
    const body = new Container();
    body.addChild(name, tag, desc);
    let bottom = desc.y + desc.height;
    if (def.cursed) {
      const curse = txt(t('charm.cursed_warning'), CHARM.text.small, CHARM.color.curse, { bold: true, wrap: info.w - info.pad * 2 });
      curse.position.set(info.pad, bottom + 8);
      body.addChild(curse);
      bottom = curse.y + curse.height;
    }
    const progress = charmProgress(this.content, state, id);
    if (progress) {
      const line = txt(t('charm.progress', { count: progress.count, every: progress.every }), CHARM.text.small, UI_COLOR.gold, { bold: true });
      line.position.set(info.pad, bottom + 8);
      body.addChild(line);
      bottom = line.y + line.height;
    }
    const height = bottom + info.pad;
    const card = roundBox(info.w, height, info.radius, CHARM.color.card, color, info.line);
    const icon = charmIcon(this.content, this.assets, id, info.icon);
    icon.position.set(info.pad + info.icon / 2, info.pad + info.icon / 2);
    const group = new Container();
    group.addChild(card, icon, body);
    // Hangs under its slot, kept on screen at either edge.
    group.position.set(Math.max(24, Math.min(DESIGN_WIDTH - info.w - 24, anchor.x - info.w / 2)), anchor.y + 16);
    group.eventMode = 'static';
    group.on('pointertap', () => this.close());
    this.addChild(catcher, group);
  }

  /** Redraws the open card in place (a counter moved). */
  refresh(state: RunState, anchor: { x: number; y: number }): void {
    if (this.openId) this.open(state, this.openId, this.openAt, anchor);
  }
}

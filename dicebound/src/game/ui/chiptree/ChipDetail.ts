import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { ChipNodeDef, ForkSideId } from '../../../data/chipTreeSchema';
import type { Content } from '../../../data/content';
import type { NodeStatus } from '../../../sim/chipTree';
import type { GameAssets } from '../../assets';
import { TEXT } from '../../layout';
import { UI_COLOR } from '../../theme';
import { Button, label, panel } from '../widgets';
import { CHIP_TREE as K } from './tuning';

const FATE_ICON = 'tile_fate_card';

/**
 * The panel under the tree for the focused node: name, kind, description and status on the left; on the right the
 * buy button (or, on an owned fork, the switch button). In between: a fork's two side cards (tap one to use it), the
 * charms, relics and fates an unlock node adds, or the options a loadout node offers.
 */
export class ChipDetail extends Container {
  private readonly title: Text;
  private readonly kind: Text;
  private readonly desc: Text;
  private readonly status: Text;
  private readonly middle = new Container();
  readonly action: Button;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    onAction: () => void,
    private readonly onSide: (side: ForkSideId) => void,
  ) {
    super();
    const { x, y, width, height, pad, buy } = K.panel;
    const box = panel(width, height);
    box.position.set(x, y);
    this.title = label('', TEXT.title, UI_COLOR.gold, true);
    this.kind = label('', TEXT.small, UI_COLOR.dim, true);
    this.desc = this.wrapped(TEXT.body, UI_COLOR.text, K.panel.textWidth);
    this.status = this.wrapped(TEXT.small, UI_COLOR.dim, K.panel.textWidth);
    this.status.anchor.set(0, 1);
    const textX = x + pad;
    this.title.position.set(textX, y + K.panelText.nameY);
    this.kind.position.set(textX, y + K.panelText.kindY);
    this.desc.position.set(textX, y + K.panelText.descY);
    this.status.position.set(textX, y + K.panelText.statusY + TEXT.small);
    this.middle.position.set(textX + K.panel.textWidth + K.panel.gap, y + pad);
    this.action = new Button(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'), buy.width, buy.height, '', onAction);
    this.action.position.set(x + width - pad - buy.width, y + (height - buy.height) / 2);
    this.addChild(box, this.title, this.kind, this.desc, this.status, this.middle, this.action);
  }

  /** Width of the middle area, between the text column and the button. */
  private get middleWidth(): number {
    const { width, pad, textWidth, gap, buy } = K.panel;
    return width - pad * 2 - textWidth - gap * 2 - buy.width;
  }

  private wrapped(size: number, color: number, width: number): Text {
    const text = label('', size, color);
    text.style.wordWrap = true;
    text.style.breakWords = true;
    text.style.wordWrapWidth = width;
    return text;
  }

  /** Redraws for `node` at `status`; `side` is the fork side in use (ignored for other kinds). Called on focus changes only. */
  show(node: ChipNodeDef, status: NodeStatus, shards: number, side: ForkSideId): void {
    this.title.text = t(`chip.${node.id}.name`);
    this.kind.text = t(`chiptree.kind.${node.kind}`);
    this.desc.text = t(`chip.${node.id}.desc`);
    const owned = status === 'owned';
    const fork = node.kind === 'fork';
    this.status.text =
      status === 'locked' ? t('chiptree.locked') : status === 'too_poor' ? t('chiptree.too_poor', { need: node.cost - shards }) : fork ? t(owned ? 'chiptree.side_hint' : 'chiptree.side_locked') : owned ? t('chiptree.owned') : '';
    this.status.style.fill = status === 'locked' || status === 'too_poor' ? UI_COLOR.warn : owned ? UI_COLOR.heal : UI_COLOR.dim;
    if (owned && fork) {
      this.action.setText(t('chiptree.switch'));
      this.action.setEnabled(true);
    } else {
      this.action.setText(owned ? t('chiptree.owned') : t('chiptree.buy', { cost: node.cost }));
      this.action.setEnabled(status === 'available');
    }
    this.middle.removeChildren().forEach((child) => child.destroy({ children: true }));
    if (node.kind === 'fork') {
      const w = (this.middleWidth - K.side.gap) / 2;
      (['a', 'b'] as const).forEach((id, i) => {
        const card = this.sideCard(node, id, w, owned, owned && id === side);
        card.x = i * (w + K.side.gap);
        this.middle.addChild(card);
      });
    } else if (node.kind === 'unlock') {
      const icons = [
        ...node.charms.map((id) => this.content.charms[id]?.icon ?? ''),
        ...node.relics.map((id) => this.content.relics[id]?.icon ?? ''),
        ...node.fates.map(() => FATE_ICON),
      ];
      const names = [...node.charms.map((id) => t(`charm.${id}.name`)), ...node.relics.map((id) => t(`relic.${id}.name`)), ...node.fates.map((id) => t(`fate.${id}.name`))];
      this.offerRow(icons, t('chiptree.unlocks', { list: names.join(', ') }), owned);
    } else {
      const text = `${t('chiptree.options', { list: node.options.map((o) => t(`loadout.${o.id}.name`)).join(', ') })}\n${t('chiptree.loadout_hint')}`;
      this.offerRow(node.options.map((o) => o.icon), text, owned);
    }
  }

  private offerRow(icons: string[], text: string, owned: boolean): void {
    const { icon, gap, textY } = K.offer;
    icons.forEach((id, i) => {
      const art = new Sprite(this.assets.frame(id));
      art.width = art.height = icon;
      art.position.set(i * (icon + gap), 0);
      art.alpha = owned ? 1 : K.iconUnownedAlpha;
      this.middle.addChild(art);
    });
    const body = this.wrapped(TEXT.small, UI_COLOR.text, this.middleWidth);
    body.text = text;
    body.y = textY;
    this.middle.addChild(body);
  }

  private sideCard(node: Extract<ChipNodeDef, { kind: 'fork' }>, id: ForkSideId, w: number, owned: boolean, active: boolean): Container {
    const s = K.side;
    const h = K.panel.height - K.panel.pad * 2;
    const card = new Container();
    card.addChild(new Graphics().roundRect(0, 0, w, h, s.radius).fill(active ? s.backActive : s.back).stroke({ width: active ? s.lineActive : s.line, color: active ? UI_COLOR.gold : s.idleLine }));
    const art = new Sprite(this.assets.frame(node[id].icon));
    art.width = art.height = s.icon;
    art.position.set(s.pad, s.pad);
    const name = label(t(`chip.${node.id}.${id}.name`), TEXT.body, active ? UI_COLOR.gold : UI_COLOR.text, true);
    name.position.set(s.nameX, s.pad);
    const tag = label(owned ? t(active ? 'chiptree.side_active' : 'chiptree.side_use') : '', TEXT.small, active ? UI_COLOR.heal : UI_COLOR.dim, true);
    tag.position.set(s.nameX, s.tagY);
    const desc = this.wrapped(TEXT.small, UI_COLOR.text, w - s.pad * 2);
    desc.text = t(`chip.${node.id}.${id}.desc`);
    desc.position.set(s.pad, s.descY);
    card.addChild(art, name, tag, desc);
    if (owned && !active) {
      card.eventMode = 'static';
      card.cursor = 'pointer';
      card.on('pointertap', () => this.onSide(id));
    } else if (!owned) card.alpha = K.iconUnownedAlpha;
    return card;
  }
}

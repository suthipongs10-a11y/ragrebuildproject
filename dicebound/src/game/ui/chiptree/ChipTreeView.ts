import { Container, Graphics, Rectangle, Sprite, type Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { InputAction } from '../../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { nodeStatus, type NodeStatus } from '../../../sim/chipTree';
import { arc, backOut, Tweener } from '../../anim/tween';
import { prefersReducedMotion } from '../../anim/tuning';
import type { GameAssets } from '../../assets';
import { TEXT } from '../../layout';
import { UI_COLOR } from '../../theme';
import { boneChipFrame } from '../emblems';
import { Button, label, panel } from '../widgets';
import { CHIP_TREE as K } from './tuning';

/** What a purchase hands back so the view can redraw: the new perk list and chip balance. */
export interface ChipTreeState {
  perks: string[];
  shards: number;
}

interface NodeView {
  id: string;
  col: number;
  row: number;
  box: Container;
  art: Sprite;
  cost: Text;
  pill: Graphics;
}

const ART: Record<NodeStatus, string> = { owned: 'ui_chip_node_owned', available: 'ui_chip_node_available', too_poor: 'ui_chip_node_available', locked: 'ui_chip_node_locked' };

/** The Bone Chip tree: four branch columns of perks climbing upward, a detail panel and a buy button. Works with mouse, touch, keyboard and pad. */
export class ChipTreeView extends Container {
  private focus = 0;
  private owned: string[];
  private shards: number;
  private readonly nodes: NodeView[] = [];
  private readonly lines = new Graphics();
  private readonly ring = new Graphics();
  private readonly flash = new Graphics();
  private readonly chipIcon = new Sprite();
  private readonly chipText: Text;
  private readonly perkName: Text;
  private readonly desc: Text;
  private readonly status: Text;
  private readonly buy: Button;
  private readonly tweener = new Tweener();

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    owned: readonly string[],
    shards: number,
    /** Tries to buy; returns the new state, or null when the purchase was refused. */
    private readonly onBuy: (id: string) => ChipTreeState | null,
    private readonly onBack: () => void,
  ) {
    super();
    this.owned = [...owned];
    this.shards = shards;
    this.addChild(this.backdrop());

    const title = label(t('chiptree.title'), TEXT.title, UI_COLOR.gold, true);
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, K.title.y);
    this.chipText = label('', TEXT.label, UI_COLOR.text, true);
    this.chipText.anchor.set(1, 0.5);
    this.chipText.position.set(K.chips.right, K.chips.y);
    this.chipIcon.anchor.set(0.5);
    const back = new Button(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'), K.back.width, K.back.height, t('menu.back'), () => this.onBack());
    back.position.set(K.back.x, K.back.y);
    this.addChild(title, this.chipIcon, this.chipText, back, this.lines);

    content.chipTree.branches.forEach((branch, col) => {
      const x = K.columns.firstX + col * K.columns.pitch;
      const head = label(t(`chip.branch.${branch}`), TEXT.label, UI_COLOR.gold, true);
      head.anchor.set(0.5);
      head.position.set(x, K.columns.labelY);
      this.addChild(head);
    });
    for (const id of content.chipTree.order) this.addNode(id);
    this.addChild(this.ring, this.flash);

    const box = panel(K.panel.width, K.panel.height);
    box.position.set(K.panel.x, K.panel.y);
    this.perkName = label('', TEXT.title, UI_COLOR.gold, true);
    this.desc = this.wrapped(TEXT.body, UI_COLOR.text);
    this.status = this.wrapped(TEXT.label, UI_COLOR.dim);
    const textX = K.panel.x + K.panel.pad;
    this.perkName.position.set(textX, K.panel.y + K.panelText.nameY);
    this.desc.position.set(textX, K.panel.y + K.panelText.descY);
    this.status.position.set(textX, K.panel.y + K.panelText.statusY);
    this.buy = new Button(assets.frame('btn_purple'), assets.frame('btn_purple_pressed'), K.panel.buy.width, K.panel.buy.height, '', () => this.tryBuy());
    this.buy.position.set(K.panel.x + K.panel.width - K.panel.pad - K.panel.buy.width, K.panel.y + (K.panel.height - K.panel.buy.height) / 2);
    this.addChild(box, this.perkName, this.desc, this.status, this.buy);

    const firstOpen = content.chipTree.order.findIndex((id) => nodeStatus(content, this.owned, this.shards, id) === 'available');
    this.focus = Math.max(0, firstOpen);
    this.refresh();
  }

  /** Driven by the app's ticker while this screen is on top. */
  update(deltaMs: number): void {
    this.tweener.tick(deltaMs);
  }

  private backdrop(): Container {
    const back = new Container();
    if (this.assets.hasImage('bg_chip_tree')) {
      const art = new Sprite(this.assets.image('bg_chip_tree'));
      art.anchor.set(0.5);
      art.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
      art.scale.set(Math.max(DESIGN_WIDTH / art.texture.width, DESIGN_HEIGHT / art.texture.height));
      back.addChild(art, new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: K.backdropDim }));
    } else back.addChild(new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: K.fallbackDim }));
    // Swallows clicks so nothing underneath reacts.
    back.eventMode = 'static';
    return back;
  }

  private wrapped(size: number, color: number): Text {
    const text = label('', size, color);
    text.style.wordWrap = true;
    text.style.wordWrapWidth = K.panel.textWidth;
    return text;
  }

  private addNode(id: string): void {
    const def = this.content.chipTree.byId[id];
    if (!def) return;
    const col = this.content.chipTree.branches.indexOf(def.branch);
    const row = this.content.chipTree.order.filter((other) => this.content.chipTree.byId[other]?.branch === def.branch).indexOf(id);
    const index = this.nodes.length;
    const box = new Container();
    box.position.set(K.columns.firstX + col * K.columns.pitch, K.nodes.bottomY - row * K.nodes.pitch);
    box.hitArea = new Rectangle(-K.nodes.hit / 2, -K.nodes.hit / 2, K.nodes.hit, K.nodes.hit);
    box.eventMode = 'static';
    box.cursor = 'pointer';
    const art = new Sprite();
    art.anchor.set(0.5);
    const cost = label('', TEXT.small, UI_COLOR.gold, true);
    cost.anchor.set(0.5, 0);
    cost.position.set(0, K.nodes.costOffsetY);
    // A dark backing so the branch line never strikes through the number.
    const pill = new Graphics()
      .roundRect(-K.nodes.pillWidth / 2, K.nodes.costOffsetY, K.nodes.pillWidth, K.nodes.pillHeight, K.nodes.pillHeight / 2)
      .fill({ color: UI_COLOR.black, alpha: K.nodes.pillAlpha });
    box.addChild(art, pill, cost);
    box.on('pointerover', () => this.setFocus(index));
    box.on('pointertap', () => this.setFocus(index));
    this.nodes.push({ id, col, row, box, art, cost, pill });
    this.addChild(box);
  }

  private statusOf(id: string): NodeStatus {
    return nodeStatus(this.content, this.owned, this.shards, id);
  }

  private setFocus(index: number): void {
    if (index === this.focus) return;
    this.focus = index;
    this.refresh();
  }

  private tryBuy(): void {
    const node = this.nodes[this.focus];
    if (!node || this.statusOf(node.id) !== 'available') return;
    const next = this.onBuy(node.id);
    if (!next) return;
    this.owned = [...next.perks];
    this.shards = next.shards;
    this.refresh();
    this.celebrate(node);
  }

  /** A short pop and a fading ring on the bought node; skipped for players who asked for less motion. */
  private celebrate(node: NodeView): void {
    if (prefersReducedMotion()) return;
    const { x, y } = node.box.position;
    void this.tweener.run(K.anim.popMs, (v) => node.box.scale.set(1 + K.anim.pop * v), (v) => arc(backOut(v))).then(() => node.box.scale.set(1));
    void this.tweener
      .run(K.anim.flashMs, (v) => {
        this.flash.clear().circle(x, y, K.anim.flashRadius * (0.6 + 0.8 * v)).stroke({ width: K.ring.width, color: UI_COLOR.gold, alpha: 1 - v });
      })
      .then(() => this.flash.clear());
  }

  private refresh(): void {
    const keystoneRow = this.content.chipTree.order.length / this.content.chipTree.branches.length - 1;
    this.lines.clear();
    for (const node of this.nodes) {
      const status = this.statusOf(node.id);
      const keystone = node.row === keystoneRow && status !== 'locked';
      const frame = keystone ? 'ui_chip_node_keystone' : ART[status];
      node.art.texture = this.assets.frame(frame);
      node.art.width = node.art.height = K.nodes.art;
      node.art.tint = this.assets.has(frame) ? 0xffffff : K.fallbackTint[status];
      node.art.alpha = status === 'too_poor' ? K.dimNodeAlpha : status === 'locked' ? K.lockedAlpha : 1;
      const def = this.content.chipTree.byId[node.id];
      node.cost.visible = node.pill.visible = status !== 'owned';
      node.cost.text = String(def?.cost ?? '');
      node.cost.style.fill = status === 'available' ? UI_COLOR.gold : UI_COLOR.dim;
      const above = this.nodes.find((other) => other.col === node.col && other.row === node.row + 1);
      if (above) {
        const bright = status === 'owned' && this.statusOf(above.id) === 'owned';
        this.lines.moveTo(node.box.x, node.box.y).lineTo(above.box.x, above.box.y).stroke({ width: K.line.width, color: bright ? K.line.bright : K.line.dim, alpha: bright ? 1 : K.line.dimAlpha });
      }
    }
    this.chipIcon.texture = this.assets.frame(boneChipFrame(this.shards));
    this.chipIcon.width = this.chipIcon.height = K.chips.icon;
    this.chipText.text = t('chiptree.have', { n: this.shards });
    this.chipIcon.position.set(K.chips.right - this.chipText.width - K.chips.gap - K.chips.icon / 2, K.chips.y);
    this.showFocus();
  }

  private showFocus(): void {
    const node = this.nodes[this.focus];
    const def = node ? this.content.chipTree.byId[node.id] : undefined;
    this.ring.clear();
    if (!node || !def) return;
    const half = K.nodes.hit / 2 - K.ring.pad / 2;
    this.ring.roundRect(node.box.x - half, node.box.y - half, half * 2, half * 2, K.ring.radius).stroke({ width: K.ring.width, color: UI_COLOR.gold });
    const status = this.statusOf(node.id);
    this.perkName.text = t(`chip.${def.id}.name`);
    this.desc.text = t(`chip.${def.id}.desc`);
    this.status.text = status === 'owned' ? t('chiptree.owned') : status === 'locked' ? t('chiptree.locked') : status === 'too_poor' ? t('chiptree.too_poor', { need: def.cost - this.shards }) : '';
    this.status.style.fill = status === 'available' || status === 'owned' ? UI_COLOR.heal : UI_COLOR.warn;
    this.buy.setText(status === 'owned' ? t('chiptree.owned') : t('chiptree.buy', { cost: def.cost }));
    this.buy.setEnabled(status === 'available');
  }

  /** Arrows step between nodes (left/right across branches, up/down along one), confirm buys, cancel closes. */
  handle(action: InputAction): void {
    if (action === 'cancel' || action === 'pause') return this.onBack();
    if (action === 'confirm') return this.tryBuy();
    const node = this.nodes[this.focus];
    if (!node) return;
    const columns = this.content.chipTree.branches.length;
    const rows = this.content.chipTree.order.length / columns;
    const dCol = action === 'left' ? -1 : action === 'right' ? 1 : 0;
    const dRow = action === 'up' ? 1 : action === 'down' ? -1 : 0;
    if (dCol === 0 && dRow === 0) return;
    const col = (node.col + dCol + columns) % columns;
    const row = Math.min(rows - 1, Math.max(0, node.row + dRow));
    const next = this.nodes.findIndex((other) => other.col === col && other.row === row);
    if (next >= 0) this.setFocus(next);
  }
}

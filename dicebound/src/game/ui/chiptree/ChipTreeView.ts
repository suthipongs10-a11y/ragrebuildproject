import { Container, Graphics, Rectangle, Sprite, type Text } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { InputAction } from '../../../app/input';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { ForkSideId } from '../../../data/chipTreeSchema';
import type { Content } from '../../../data/content';
import { activeSide, nodeStatus, type ForkChoices, type NodeStatus } from '../../../sim/chipTree';
import { arc, backOut, Tweener } from '../../anim/tween';
import { prefersReducedMotion } from '../../anim/tuning';
import type { GameAssets } from '../../assets';
import { TEXT } from '../../layout';
import { UI_COLOR } from '../../theme';
import { boneChipFrame } from '../emblems';
import { Button, label } from '../widgets';
import { ChipDetail } from './ChipDetail';
import { CHIP_TREE as K } from './tuning';

/** What a purchase or a fork switch hands back so the view can redraw: owned nodes, chip balance and fork sides. */
export interface ChipTreeState {
  perks: string[];
  shards: number;
  forks: ForkChoices;
}

interface NodeView {
  id: string;
  col: number;
  row: number;
  box: Container;
  art: Sprite;
  icon: Sprite;
  cost: Text;
  pill: Graphics;
}

const ART: Record<NodeStatus, string> = { owned: 'ui_chip_node_owned', available: 'ui_chip_node_available', too_poor: 'ui_chip_node_available', locked: 'ui_chip_node_locked' };

/**
 * The Bone Chip tree: four branch columns of nodes climbing upward and a detail panel. Forks show their two sides as
 * cards and switch for free once owned; unlock and loadout nodes list what they add. Works with mouse, touch, keyboard
 * and pad (arrows move between nodes, confirm buys or switches the fork side).
 */
export class ChipTreeView extends Container {
  private focus = 0;
  private state: ChipTreeState;
  private readonly nodes: NodeView[] = [];
  private readonly lines = new Graphics();
  private readonly ring = new Graphics();
  private readonly flash = new Graphics();
  private readonly chipIcon = new Sprite();
  private readonly chipText: Text;
  private readonly detail: ChipDetail;
  private readonly tweener = new Tweener();

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    initial: ChipTreeState,
    /** Tries to buy; returns the new state, or null when the purchase was refused. */
    private readonly onBuy: (id: string) => ChipTreeState | null,
    /** Switches an owned fork to `side`; returns the new state, or null when refused. */
    private readonly onFork: (id: string, side: ForkSideId) => ChipTreeState | null,
    private readonly onBack: () => void,
  ) {
    super();
    this.state = { perks: [...initial.perks], shards: initial.shards, forks: { ...initial.forks } };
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
      const head = label(t(`chip.branch.${branch}`), TEXT.label, UI_COLOR.gold, true);
      head.anchor.set(0.5);
      head.position.set(K.columns.firstX + col * K.columns.pitch, K.columns.labelY);
      this.addChild(head);
    });
    for (const id of content.chipTree.order) this.addNode(id);
    this.addChild(this.ring, this.flash);
    this.detail = new ChipDetail(content, assets, () => this.act(), (side) => this.switchTo(side));
    this.addChild(this.detail);

    const firstOpen = content.chipTree.order.findIndex((id) => this.statusOf(id) === 'available');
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
    const icon = new Sprite();
    icon.anchor.set(0.5);
    const cost = label('', TEXT.small, UI_COLOR.gold, true);
    cost.anchor.set(0.5, 0);
    cost.position.set(0, K.nodes.costOffsetY);
    // A dark backing so the branch line never strikes through the number.
    const pill = new Graphics()
      .roundRect(-K.nodes.pillWidth / 2, K.nodes.costOffsetY, K.nodes.pillWidth, K.nodes.pillHeight, K.nodes.pillHeight / 2)
      .fill({ color: UI_COLOR.black, alpha: K.nodes.pillAlpha });
    box.addChild(art, icon, pill, cost);
    box.on('pointerover', () => this.setFocus(index));
    box.on('pointertap', () => this.setFocus(index));
    this.nodes.push({ id, col, row, box, art, icon, cost, pill });
    this.addChild(box);
  }

  private statusOf(id: string): NodeStatus {
    return nodeStatus(this.content, this.state.perks, this.state.shards, id);
  }

  private setFocus(index: number): void {
    if (index === this.focus) return;
    this.focus = index;
    this.refresh();
  }

  /** The panel button: buy the node, or on an owned fork switch to the other side. */
  private act(): void {
    const node = this.nodes[this.focus];
    if (!node) return;
    const status = this.statusOf(node.id);
    if (status === 'owned' && this.content.chipTree.byId[node.id]?.kind === 'fork') {
      this.switchTo(activeSide(this.state.forks, node.id) === 'a' ? 'b' : 'a');
      return;
    }
    if (status !== 'available') return;
    const next = this.onBuy(node.id);
    if (!next) return;
    this.state = next;
    this.refresh();
    this.celebrate(node);
  }

  private switchTo(side: ForkSideId): void {
    const node = this.nodes[this.focus];
    if (!node || activeSide(this.state.forks, node.id) === side) return;
    const next = this.onFork(node.id, side);
    if (!next) return;
    this.state = next;
    this.refresh();
    this.celebrate(node);
  }

  /** A short pop and a fading ring on the node; skipped for players who asked for less motion. */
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
      const def = this.content.chipTree.byId[node.id];
      const keystone = node.row === keystoneRow && status !== 'locked';
      const frame = keystone ? 'ui_chip_node_keystone' : ART[status];
      node.art.texture = this.assets.frame(frame);
      node.art.width = node.art.height = K.nodes.art;
      node.art.tint = this.assets.has(frame) ? 0xffffff : K.fallbackTint[status];
      node.art.alpha = status === 'too_poor' ? K.dimNodeAlpha : status === 'locked' ? K.lockedAlpha : 1;
      // An owned fork shows the side in use; every other node its own picture.
      const iconId = def?.kind === 'fork' && status === 'owned' ? def[activeSide(this.state.forks, def.id)].icon : (def?.icon ?? '');
      node.icon.texture = this.assets.frame(iconId);
      node.icon.width = node.icon.height = K.nodes.icon;
      node.icon.alpha = status === 'owned' ? 1 : status === 'locked' ? K.dimNodeAlpha : K.iconUnownedAlpha;
      node.cost.visible = node.pill.visible = status !== 'owned';
      node.cost.text = String(def?.cost ?? '');
      node.cost.style.fill = status === 'available' ? UI_COLOR.gold : UI_COLOR.dim;
      const above = this.nodes.find((other) => other.col === node.col && other.row === node.row + 1);
      if (above) {
        const bright = status === 'owned' && this.statusOf(above.id) === 'owned';
        this.lines.moveTo(node.box.x, node.box.y).lineTo(above.box.x, above.box.y).stroke({ width: K.line.width, color: bright ? K.line.bright : K.line.dim, alpha: bright ? 1 : K.line.dimAlpha });
      }
    }
    this.chipIcon.texture = this.assets.frame(boneChipFrame(this.state.shards));
    this.chipIcon.width = this.chipIcon.height = K.chips.icon;
    this.chipText.text = t('chiptree.have', { n: this.state.shards });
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
    this.detail.show(def, this.statusOf(node.id), this.state.shards, activeSide(this.state.forks, def.id));
  }

  /** Arrows step between nodes (left/right across branches, up/down along one), confirm presses the panel button, cancel closes. */
  handle(action: InputAction): void {
    if (action === 'cancel' || action === 'pause') return this.onBack();
    if (action === 'confirm') return this.act();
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

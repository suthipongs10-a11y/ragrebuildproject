import { signatureHint } from '../bossskill/signatureText';
import { monsterRestFrame } from '../unitLook';
import { tileFrameId } from '../tileArt';
import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { realFrame } from '../artStore';
import { t } from '../../app/i18n';
import type { InputAction } from '../../app/input';
import type { CodexKind, Profile } from '../../app/profile';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { Content } from '../../data/content';
import type { GameAssets } from '../assets';
import { Tweener } from '../anim/tween';
import { relicText, tileDropLine, tileEffectText } from '../describe';
import { TEXT } from '../layout';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import { ItemTile } from '../ui/inventory/ItemTile';
import { INV } from '../ui/inventory/tuning';
import { label } from '../ui/widgets';
import { itemEntries, type Entry } from './codexEntries';

const KINDS: CodexKind[] = ['monsters', 'relics', 'tiles', 'faces', 'items'];
/** `rows` rows per page: more entries than that are paged (the detail text starts below the last row). */
const GRID = { cols: 10, rows: 4, cell: 132, icon: 104, top: 230, gap: 10, ring: 8 };
const SILHOUETTE = 0x4a3560;
/** Unseen items: darker than the monster silhouette, as their frames are bright. */
const ITEM_SILHOUETTE = 0x2c2040;
const TITLE_Y = 90;
const TABS_Y = 165;
const DETAIL_Y = 826;
/** Item entries are drawn with the bag's tile (gems and frame sized for it), scaled down to a codex cell. */
const ITEM_TILE = INV.bag.tile;
const PAGER = { y: 790, offset: 150, size: 40, arrow: 84 };
/** Black laid over the book picture so the light text stays readable on the parchment. */
const BACKDROP_DIM = 0.74;

/** The collection book: everything the player has met so far, the rest shown as silhouettes. */
export class CodexView extends Container {
  private kind = 0;
  private focus = 0;
  private entries: Entry[] = [];
  private readonly grid = new Container();
  private readonly ring = new Graphics();
  /** `ui_codex_ring` over the focused cell; the drawn ring above is the fallback. */
  private readonly ringArt = new Sprite();
  private readonly tweener = new Tweener();
  private readonly tabs: Text;
  private readonly heading: Text;
  private readonly detail: Text;
  private readonly pager: Text;
  private readonly prev: Container;
  private readonly next: Container;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly profile: Profile,
    private readonly footer: string,
    private readonly onBack: () => void,
  ) {
    super();
    const dim = this.backdrop();
    const title = label(t('codex.title'), TEXT.big, UI_COLOR.gold, true);
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, TITLE_Y);
    this.tabs = label('', TEXT.label, UI_COLOR.text, true);
    this.tabs.anchor.set(0.5);
    this.tabs.position.set(DESIGN_WIDTH / 2, TABS_Y);
    this.tabs.eventMode = 'static';
    this.tabs.cursor = 'pointer';
    this.tabs.on('pointertap', () => this.handle('alt'));
    this.heading = label('', TEXT.title, UI_COLOR.text, true);
    this.heading.anchor.set(0.5, 0);
    this.heading.position.set(DESIGN_WIDTH / 2, DETAIL_Y);
    this.pager = label('', TEXT.label, UI_COLOR.dim, true);
    this.prev = this.arrow('ui_page_arrow_left', '◀');
    this.next = this.arrow('ui_page_arrow_right', '▶');
    for (const [text, dx, step] of [[this.pager, 0, 0], [this.prev, -PAGER.offset, -1], [this.next, PAGER.offset, 1]] as const) {
      if (step === 0) (text as Text).anchor.set(0.5);
      text.position.set(DESIGN_WIDTH / 2 + dx, PAGER.y);
      if (step === 0) continue;
      text.eventMode = 'static';
      text.cursor = 'pointer';
      text.on('pointertap', () => this.turnPage(step));
    }
    this.detail = label('', TEXT.body, UI_COLOR.text);
    this.detail.anchor.set(0.5, 0);
    this.detail.style.align = 'center';
    this.detail.style.wordWrap = true;
    this.detail.style.wordWrapWidth = 1700;
    this.detail.position.set(DESIGN_WIDTH / 2, DETAIL_Y);
    const hint = label(footer, TEXT.small, UI_COLOR.dim);
    hint.anchor.set(0.5, 1);
    hint.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT - 24);
    hint.eventMode = 'static';
    hint.cursor = 'pointer';
    hint.on('pointertap', () => this.onBack());
    this.ringArt.anchor.set(0.5);
    this.ringArt.visible = false;
    this.addChild(dim, title, this.tabs, this.grid, this.ring, this.ringArt, this.pager, this.prev, this.next, this.heading, this.detail, hint);
    this.build();
  }

  /** The book picture covering the screen under a dark wash; the old flat dim when the art is missing. */
  private backdrop(): Container {
    const out = new Container();
    const alpha = this.assets.hasImage('bg_codex') ? BACKDROP_DIM : 0.92;
    if (this.assets.hasImage('bg_codex')) {
      const art = new Sprite(this.assets.image('bg_codex'));
      art.anchor.set(0.5);
      art.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
      art.scale.set(Math.max(DESIGN_WIDTH / art.texture.width, DESIGN_HEIGHT / art.texture.height));
      out.addChild(art);
    }
    out.addChild(new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha }));
    // Swallows clicks so nothing underneath reacts.
    out.eventMode = 'static';
    return out;
  }

  /** A page arrow: the painted `frame` fitted to a tap-sized box, or the `glyph` letter without the art. */
  private arrow(frame: string, glyph: string): Container {
    const tex = realFrame(frame);
    if (!tex) {
      const text = label(glyph, PAGER.size, UI_COLOR.gold, true);
      text.anchor.set(0.5);
      return text;
    }
    const sprite = new Sprite(tex);
    sprite.anchor.set(0.5);
    sprite.scale.set(PAGER.arrow / tex.width);
    return sprite;
  }

  private monsterDetail(id: string): string {
    const m = this.content.monsters[id];
    if (!m) return '';
    const traits = [...m.traits.map((trait) => t(`trait.${trait}`))];
    if (m.poison || m.special?.poison || (m.signature?.move.kind === 'brew' && m.signature.move.effects.some((e) => e.kind === 'poison'))) traits.push(t('trait.poison'));
    if (m.healAllies) traits.push(t('trait.heal'));
    if (m.summon) traits.push(t('trait.summon'));
    if (m.onDeath?.spawn) traits.push(t('trait.split'));
    if (m.onDeath?.explode) traits.push(t('trait.explode'));
    if (m.enrage) traits.push(t('trait.enrage'));
    const lines = [t('codex.stats', { hp: m.hp, atk: m.atk, armor: m.armor }), traits.join(' ')];
    if (m.signature) lines.push(signatureHint(m.signature));
    return lines.join('\n');
  }

  private entriesFor(kind: CodexKind): Entry[] {
    const c = this.content;
    if (kind === 'items') return itemEntries(c);
    if (kind === 'monsters') return Object.values(c.monsters).map((m) => ({ id: m.id, icon: monsterRestFrame(m), name: t(`monster.${m.id}.name`), detail: this.monsterDetail(m.id) }));
    if (kind === 'relics') return Object.values(c.relics).map((r) => ({ id: r.id, icon: r.icon, name: t(`relic.${r.id}.name`), detail: relicText(c, r.id) }));
    if (kind === 'faces') return Object.values(c.faces).map((f) => ({ id: f.id, icon: f.icon, name: t(`face.${f.id}.name`), detail: t(`face.${f.id}.desc`) }));
    return Object.values(c.tiles).map((tile) => ({ id: tile.id, icon: tileFrameId(tile.id, tile.icon, this.assets), name: t(`tile.${tile.id}.name`), detail: [tileEffectText(c, { tileId: tile.id, stars: 1, hazard: null }), tileDropLine(c, tile.id)].filter(Boolean).join('\n') }));
  }

  private get pageSize(): number {
    return GRID.cols * GRID.rows;
  }

  private get pageCount(): number {
    return Math.max(1, Math.ceil(this.entries.length / this.pageSize));
  }

  private isSeen(entry: Entry): boolean {
    return this.profile.seen[KINDS[this.kind] ?? 'monsters'].includes(entry.id);
  }

  private build(): void {
    const kind = KINDS[this.kind] ?? 'monsters';
    this.entries = this.entriesFor(kind);
    this.tabs.text = KINDS.map((k, i) => {
      const name = `${t(`codex.${k}`)} ${t('codex.count', { seen: this.profile.seen[k].length, total: this.entriesFor(k).length })}`;
      return i === this.kind ? `[ ${name} ]` : name;
    }).join('     ');
    this.focus = Math.min(this.focus, Math.max(0, this.entries.length - 1));
    for (const child of this.grid.removeChildren()) child.destroy({ children: true });
    const first = Math.floor(this.focus / this.pageSize) * this.pageSize;
    const width = GRID.cols * GRID.cell;
    this.entries.slice(first, first + this.pageSize).forEach((entry, slot) => {
      const index = first + slot;
      const slotCell = new Container();
      const plate = realFrame(this.isSeen(entry) ? 'ui_codex_cell_seen' : 'ui_codex_cell_unseen');
      if (plate) {
        const back = new Sprite(plate);
        back.anchor.set(0.5);
        back.scale.set((GRID.cell - GRID.gap) / plate.width);
        slotCell.addChild(back);
      }
      slotCell.addChild(entry.item ? this.itemCell(entry, index) : this.spriteCell(entry, index));
      const cell = slotCell;
      cell.position.set((DESIGN_WIDTH - width) / 2 + (slot % GRID.cols) * GRID.cell + GRID.cell / 2, GRID.top + Math.floor(slot / GRID.cols) * GRID.cell + GRID.cell / 2);
      this.grid.addChild(cell);
    });
    const paged = this.pageCount > 1;
    for (const part of [this.pager, this.prev, this.next]) part.visible = paged;
    this.pager.text = t('codex.page', { n: Math.floor(this.focus / this.pageSize) + 1, total: this.pageCount });
    this.setFocus(this.focus);
  }

  private spriteCell(entry: Entry, index: number): Sprite {
    const icon = new Sprite(this.assets.frame(entry.icon));
    icon.scale.set(Math.min(GRID.icon / icon.texture.width, GRID.icon / icon.texture.height));
    icon.anchor.set(0.5);
    // A silhouette: the shape is a hint, the picture is the reward for meeting it.
    if (!this.isSeen(entry)) icon.tint = SILHOUETTE;
    icon.eventMode = 'static';
    icon.on('pointerover', () => this.setFocus(index));
    return icon;
  }

  /** The inventory's own tile (rarity frame, art, gems); unseen entries get the same dark tint as unseen monsters. */
  private itemCell(entry: Entry, index: number): ItemTile {
    const tile = new ItemTile(ITEM_TILE, this.tweener, () => this.setFocus(index));
    const known = this.isSeen(entry);
    tile.set(entry.item?.sample ?? null, { noAura: !known });
    tile.pivot.set(ITEM_TILE / 2);
    tile.scale.set(GRID.icon / ITEM_TILE);
    if (!known) tile.tint = ITEM_SILHOUETTE;
    tile.on('pointerover', () => this.setFocus(index));
    return tile;
  }

  private setFocus(index: number): void {
    const page = Math.floor(index / this.pageSize);
    if (page !== Math.floor(this.focus / this.pageSize)) {
      this.focus = index;
      return this.build();
    }
    this.focus = index;
    const entry = this.entries[index];
    const icon = this.grid.children[index % this.pageSize];
    this.ring.clear();
    const ringTex = realFrame('ui_codex_ring');
    this.ringArt.visible = false;
    if (!entry || !icon) return;
    const half = GRID.cell / 2 - GRID.gap / 2;
    if (ringTex) {
      this.ringArt.texture = ringTex;
      this.ringArt.scale.set((half * 2 + GRID.ring) / ringTex.width);
      this.ringArt.position.set(icon.x, icon.y);
      this.ringArt.visible = true;
    } else this.ring.roundRect(icon.x - half, icon.y - half, half * 2, half * 2, 10).stroke({ width: 4, color: UI_COLOR.gold });
    const known = this.isSeen(entry);
    // Items get a rarity-coloured heading line; every other kind keeps its single block of text.
    const headed = !!entry.item && known;
    this.heading.visible = headed;
    this.heading.text = headed ? entry.name : '';
    this.heading.style.fill = entry.item ? RARITY_COLOR[entry.item.rarity] : UI_COLOR.text;
    this.detail.y = DETAIL_Y + (headed ? this.heading.height : 0);
    if (!known) this.detail.text = entry.item ? `${t('codex.unknown')}\n${t('codex.item_drops', { slot: t(`slot.${entry.item.sample.slot}`) })}` : `${t('codex.unknown')}\n${t('codex.unknown_desc')}`;
    else this.detail.text = headed ? entry.detail : `${entry.name}\n${entry.detail}`;
  }

  /** Moves to the first entry of the previous (-1) or next (1) page, wrapping round. */
  private turnPage(step: number): void {
    this.focus = ((Math.floor(this.focus / this.pageSize) + step + this.pageCount) % this.pageCount) * this.pageSize;
    this.build();
  }

  handle(action: InputAction): void {
    if (action === 'cancel' || action === 'pause') return this.onBack();
    if (action === 'alt' || action === 'confirm') {
      this.kind = (this.kind + 1) % KINDS.length;
      this.focus = 0;
      return this.build();
    }
    const step = action === 'left' ? -1 : action === 'right' ? 1 : action === 'up' ? -GRID.cols : action === 'down' ? GRID.cols : 0;
    const next = this.focus + step;
    if (step !== 0 && next >= 0 && next < this.entries.length) this.setFocus(next);
  }
}

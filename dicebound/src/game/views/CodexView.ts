import { tileFrameId } from '../tileArt';
import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { t } from '../../app/i18n';
import type { InputAction } from '../../app/input';
import type { CodexKind, Profile } from '../../app/profile';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { Content } from '../../data/content';
import type { GameAssets } from '../assets';
import { relicText, tileEffectText } from '../describe';
import { TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';

const KINDS: CodexKind[] = ['monsters', 'relics', 'tiles', 'faces'];
const GRID = { cols: 10, cell: 132, icon: 104, top: 250, gap: 10 };
const SILHOUETTE = 0x4a3560;
const TITLE_Y = 90;
const TABS_Y = 170;
const DETAIL_Y = 860;

interface Entry {
  id: string;
  icon: string;
  name: string;
  detail: string;
}

/** The collection book: everything the player has met so far, the rest shown as silhouettes. */
export class CodexView extends Container {
  private kind = 0;
  private focus = 0;
  private entries: Entry[] = [];
  private readonly grid = new Container();
  private readonly ring = new Graphics();
  private readonly tabs: Text;
  private readonly detail: Text;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly profile: Profile,
    private readonly footer: string,
    private readonly onBack: () => void,
  ) {
    super();
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: 0.92 });
    dim.eventMode = 'static';
    const title = label(t('codex.title'), TEXT.big, UI_COLOR.gold, true);
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, TITLE_Y);
    this.tabs = label('', TEXT.label, UI_COLOR.text, true);
    this.tabs.anchor.set(0.5);
    this.tabs.position.set(DESIGN_WIDTH / 2, TABS_Y);
    this.tabs.eventMode = 'static';
    this.tabs.cursor = 'pointer';
    this.tabs.on('pointertap', () => this.handle('alt'));
    this.detail = label('', TEXT.body, UI_COLOR.text);
    this.detail.anchor.set(0.5, 0);
    this.detail.style.align = 'center';
    this.detail.style.wordWrap = true;
    this.detail.style.wordWrapWidth = 1300;
    this.detail.position.set(DESIGN_WIDTH / 2, DETAIL_Y);
    const hint = label(footer, TEXT.small, UI_COLOR.dim);
    hint.anchor.set(0.5, 1);
    hint.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT - 24);
    hint.eventMode = 'static';
    hint.cursor = 'pointer';
    hint.on('pointertap', () => this.onBack());
    this.addChild(dim, title, this.tabs, this.grid, this.ring, this.detail, hint);
    this.build();
  }

  private monsterDetail(id: string): string {
    const m = this.content.monsters[id];
    if (!m) return '';
    const traits = [...m.traits.map((trait) => t(`trait.${trait}`))];
    if (m.poison || m.special?.poison) traits.push(t('trait.poison'));
    if (m.healAllies) traits.push(t('trait.heal'));
    if (m.summon) traits.push(t('trait.summon'));
    if (m.onDeath?.spawn) traits.push(t('trait.split'));
    if (m.onDeath?.explode) traits.push(t('trait.explode'));
    if (m.enrage) traits.push(t('trait.enrage'));
    return `${t('codex.stats', { hp: m.hp, atk: m.atk, armor: m.armor })}\n${traits.join(' ')}`;
  }

  private entriesFor(kind: CodexKind): Entry[] {
    const c = this.content;
    if (kind === 'monsters') return Object.values(c.monsters).map((m) => ({ id: m.id, icon: `${m.sprite}_idle`, name: t(`monster.${m.id}.name`), detail: this.monsterDetail(m.id) }));
    if (kind === 'relics') return Object.values(c.relics).map((r) => ({ id: r.id, icon: r.icon, name: t(`relic.${r.id}.name`), detail: relicText(c, r.id) }));
    if (kind === 'faces') return Object.values(c.faces).map((f) => ({ id: f.id, icon: f.icon, name: t(`face.${f.id}.name`), detail: t(`face.${f.id}.desc`) }));
    return Object.values(c.tiles).map((tile) => ({ id: tile.id, icon: tileFrameId(tile.id, tile.icon, this.assets), name: t(`tile.${tile.id}.name`), detail: tileEffectText(c, { tileId: tile.id, stars: 1, hazard: null }) }));
  }

  private build(): void {
    const kind = KINDS[this.kind] ?? 'monsters';
    const seen = this.profile.seen[kind];
    this.entries = this.entriesFor(kind);
    this.tabs.text = KINDS.map((k, i) => {
      const name = `${t(`codex.${k}`)} ${t('codex.count', { seen: this.profile.seen[k].length, total: this.entriesFor(k).length })}`;
      return i === this.kind ? `[ ${name} ]` : name;
    }).join('     ');
    this.grid.removeChildren();
    const width = GRID.cols * GRID.cell;
    this.entries.forEach((entry, index) => {
      const icon = new Sprite(this.assets.frame(entry.icon));
      const scale = Math.min(GRID.icon / icon.texture.width, GRID.icon / icon.texture.height);
      icon.scale.set(scale);
      icon.anchor.set(0.5);
      icon.position.set((DESIGN_WIDTH - width) / 2 + (index % GRID.cols) * GRID.cell + GRID.cell / 2, GRID.top + Math.floor(index / GRID.cols) * GRID.cell + GRID.cell / 2);
      if (!seen.includes(entry.id)) {
        // A silhouette: the shape is a hint, the picture is the reward for meeting it.
        icon.tint = SILHOUETTE;
      }
      icon.eventMode = 'static';
      icon.on('pointerover', () => this.setFocus(index));
      this.grid.addChild(icon);
    });
    this.setFocus(Math.min(this.focus, Math.max(0, this.entries.length - 1)));
  }

  private setFocus(index: number): void {
    this.focus = index;
    const entry = this.entries[index];
    const icon = this.grid.children[index];
    this.ring.clear();
    if (!entry || !icon) return;
    const half = GRID.cell / 2 - GRID.gap / 2;
    this.ring.roundRect(icon.x - half, icon.y - half, half * 2, half * 2, 10).stroke({ width: 4, color: UI_COLOR.gold });
    const known = this.profile.seen[KINDS[this.kind] ?? 'monsters'].includes(entry.id);
    this.detail.text = known ? `${entry.name}\n${entry.detail}` : `${t('codex.unknown')}\n${t('codex.unknown_desc')}`;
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

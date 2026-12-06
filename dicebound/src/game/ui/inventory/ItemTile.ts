import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { RARITIES } from '../../../data/gameSchema';
import type { ItemInstance, ItemSlot } from '../../../sim/types';
import { realFrame } from '../../artStore';
import { prefersReducedMotion } from '../../anim/tuning';
import { easeOut, type Tweener } from '../../anim/tween';
import { RARITY_COLOR, UI_COLOR } from '../../theme';
import { hasRarityFrame, ItemIcon } from './ItemIcon';
import { INV } from './tuning';

export interface TileLook {
  /** Shown dimmed with a lock: the unit cannot use it. */
  locked?: boolean;
  selected?: boolean;
  /** A green arrow: better than what the unit wears. */
  better?: boolean;
  /** Which silhouette an empty tile shows (the slot it stands for); none = a plain empty cell. */
  ghost?: ItemSlot;
  /** Show the looping aura for every rarity (the big detail card), not only rare and above. */
  bigAura?: boolean;
  /** No looping aura at all (the collection book's unseen entries). */
  noAura?: boolean;
}

/** One cell of the bag or one equipment slot: rarity frame, icon, 1-5 corner gems. Redrawn only when what it shows changes. */
export class ItemTile extends Container {
  private readonly back = new Graphics();
  /** The printed empty slot (`ui_equip_slot_*`), shown instead of the drawn box and silhouette when a worn slot is empty. */
  private readonly slotArt = new Sprite();
  private readonly icon = new ItemIcon();
  private readonly marks = new Graphics();
  private readonly ring = new Graphics();
  private readonly glow = new Graphics();
  private key = '';
  item: ItemInstance | null = null;

  constructor(readonly size: number, private readonly tweener: Tweener, onTap: () => void) {
    super();
    this.glow.visible = false;
    this.slotArt.visible = false;
    this.addChild(this.back, this.slotArt, this.icon, this.marks, this.ring, this.glow);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    // The framed art is not hit-testable (the icon ignores events), so the whole cell is the tap target.
    this.hitArea = new Rectangle(0, 0, size, size);
    this.on('pointertap', onTap);
  }

  set(item: ItemInstance | null, look: TileLook = {}): void {
    const key = `${item?.id ?? 'none'}|${look.locked ? 1 : 0}${look.selected ? 1 : 0}${look.better ? 1 : 0}|${look.ghost ?? ''}${look.bigAura ? 'A' : ''}${look.noAura ? 'N' : ''}`;
    this.item = item;
    if (key === this.key) return;
    this.key = key;
    const { size } = this;
    const { tile } = INV;
    const color = item ? RARITY_COLOR[item.rarity] : tile.emptyLine;
    const line = item ? (tile.lineByRarity[RARITIES.indexOf(item.rarity)] ?? tile.lineByRarity[0]) : 3;
    const framed = !!item && hasRarityFrame(item.rarity);
    this.back.clear();
    const emptySlot = !item && look.ghost ? realFrame(`ui_equip_slot_${look.ghost}`) : null;
    this.slotArt.visible = emptySlot !== null;
    if (emptySlot) {
      this.slotArt.texture = emptySlot;
      this.slotArt.width = size;
      this.slotArt.height = size;
    }
    // The rarity frame art carries its own dark inside and border; the drawn box is only the fallback and the empty cell.
    if (!framed && !emptySlot) this.back.roundRect(0, 0, size, size, tile.radius).fill(tile.back).stroke({ width: line, color, alignment: 1 });
    if (!framed && item && (item.rarity === 'legendary' || item.rarity === 'mythic')) this.back.roundRect(line + 4, line + 4, size - 2 * line - 8, size - 2 * line - 8, tile.radius - 4).stroke({ width: 2, color, alpha: 0.55 });
    this.drawIcon(item, look);
    if (emptySlot) this.icon.visible = false;
    this.drawMarks(item, look);
    this.ring.clear();
    if (look.selected) this.ring.roundRect(-6, -6, size + 12, size + 12, tile.radius + 4).stroke({ width: tile.selectLine, color: UI_COLOR.text });
  }

  private drawIcon(item: ItemInstance | null, look: TileLook): void {
    const base = item ? item.baseId : (look.ghost ?? '');
    this.icon.visible = base !== '';
    if (!base) return;
    this.icon.show(item?.rarity ?? null, base, this.size, { frame: true, aura: look.noAura ? 'none' : look.bigAura ? 'all' : 'rare', ghost: item === null });
    this.icon.position.set(this.size / 2, this.size / 2);
    this.icon.alpha = look.locked ? INV.tile.dimAlpha : 1;
  }

  private drawMarks(item: ItemInstance | null, look: TileLook): void {
    const g = this.marks.clear();
    if (!item) return;
    const { gem, gemStep, gemInset, lockSize, upSize } = INV.tile;
    const count = RARITIES.indexOf(item.rarity) + 1;
    const color = RARITY_COLOR[item.rarity];
    for (let i = 0; i < count; i++) {
      const x = gemInset + gem + i * gemStep;
      const y = this.size - gemInset - gem;
      g.poly([x, y - gem, x + gem, y, x, y + gem, x - gem, y]).fill(color).stroke({ width: 3, color: UI_COLOR.black });
    }
    if (look.locked) {
      const x = this.size - gemInset - lockSize - 2;
      const y = gemInset + 2;
      const cx = x + lockSize / 2;
      const r = lockSize * 0.38;
      g.moveTo(cx + r, y + 8).arc(cx, y + 8, r, 0, Math.PI, true).stroke({ width: 6, color: UI_COLOR.black });
      g.moveTo(cx + r, y + 8).arc(cx, y + 8, r, 0, Math.PI, true).stroke({ width: 3.5, color: 0xdfe9f3 });
      g.roundRect(x, y + 8, lockSize, lockSize * 0.8, 4).fill(0xdfe9f3).stroke({ width: 3, color: UI_COLOR.black });
    }
    if (look.better) {
      const x = gemInset + 4;
      const y = gemInset + 2;
      g.poly([x + upSize, y, x + upSize * 2, y + upSize * 1.7, x, y + upSize * 1.7]).fill(UI_COLOR.heal).stroke({ width: 3, color: UI_COLOR.black });
    }
  }

  /** A burst of `color` over the tile: the slot just changed. The overlay swells past the frame and fades. */
  flash(color: number): void {
    if (prefersReducedMotion()) return;
    const { size } = this;
    const { duration, scale, alpha } = INV.flash;
    this.glow.clear().roundRect(0, 0, size, size, INV.tile.radius).fill({ color, alpha: 0.6 }).stroke({ width: 8, color: 0xffffff });
    this.glow.pivot.set(size / 2);
    this.glow.position.set(size / 2);
    this.glow.visible = true;
    void this.tweener
      .run(duration, (v) => {
        this.glow.alpha = alpha * (1 - v);
        this.glow.scale.set(1 + scale * v);
      }, easeOut)
      .then(() => {
        this.glow.visible = false;
      });
  }
}

import { Container } from 'pixi.js';
import type { Tweener } from '../../anim/tween';
import { ItemTile } from './ItemTile';
import { INV } from './tuning';

const ROWS = 2;

/** The bag cells. The bag can grow (charms add places), so cells are made on demand and shrink to keep two rows. */
export class BagGrid extends Container {
  readonly tiles: ItemTile[] = [];

  constructor(private readonly tweener: Tweener, private readonly onPick: (index: number) => void) {
    super();
  }

  /** Shows `count` cells: five columns, or more (smaller cells) when the bag outgrows two rows. */
  fit(count: number): void {
    const b = INV.bag;
    while (this.tiles.length < count) {
      const index = this.tiles.length;
      const tile = new ItemTile(b.tile, this.tweener, () => this.onPick(index));
      this.tiles.push(tile);
      this.addChild(tile);
    }
    const cols = Math.max(b.cols, Math.ceil(count / ROWS));
    const scale = Math.min(1, (b.w - (cols - 1) * b.gap) / (cols * b.tile));
    const cell = b.tile * scale;
    const x0 = b.x + (b.w - (cols * cell + (cols - 1) * b.gap)) / 2;
    this.tiles.forEach((tile, i) => {
      tile.visible = i < count;
      tile.scale.set(scale);
      tile.position.set(x0 + (i % cols) * (cell + b.gap), b.gridY + Math.floor(i / cols) * (cell + b.gap));
    });
  }
}

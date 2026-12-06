import { Container, Graphics, type Text } from 'pixi.js';
import { LAYOUT } from '../../layout';
import { txt } from '../inventory/kit';
import { NUDGE } from '../charms/tuning';

const DIRS = [-1, 1] as const;

/** On the board: a faint outline and a -1 / +1 chip on the two tiles a nudge could land on. */
export class NudgeMarks extends Container {
  private readonly parts: Array<{ view: Container; text: Text }>;
  private readonly half = (LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize)) / 2;

  constructor() {
    super();
    this.eventMode = 'none';
    this.visible = false;
    const { mark } = NUDGE;
    this.parts = DIRS.map(() => {
      const view = new Container();
      const pad = this.half + mark.pad;
      const outline = new Graphics().roundRect(-pad, -pad, pad * 2, pad * 2, mark.radius).stroke({ width: mark.line, color: mark.color, alpha: mark.alpha });
      const chip = new Graphics().roundRect(-mark.chipW / 2, -mark.chipH / 2, mark.chipW, mark.chipH, mark.chipH / 2).fill({ color: 0x1c1024, alpha: 0.9 }).stroke({ width: 3, color: mark.color, alpha: mark.alpha + 0.2 });
      chip.position.y = -pad;
      const text = txt('', mark.chipText, mark.color, { bold: true });
      text.anchor.set(0.5);
      text.position.y = -pad;
      view.addChild(outline, chip, text);
      this.addChild(view);
      return { view, text };
    });
  }

  /** `spots` holds one entry per open direction (board-local centre of the landing tile). */
  show(spots: Array<{ dir: 1 | -1; x: number; y: number }>): void {
    this.visible = spots.length > 0;
    DIRS.forEach((dir, i) => {
      const part = this.parts[i];
      const spot = spots.find((s) => s.dir === dir);
      if (!part) return;
      part.view.visible = spot !== undefined;
      if (!spot) return;
      part.view.position.set(spot.x, spot.y);
      part.text.text = dir > 0 ? '+1' : '−1';
    });
  }

  hide(): void {
    this.visible = false;
  }
}

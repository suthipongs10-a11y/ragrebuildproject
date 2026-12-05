import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { Point } from './arcMath';

const RING_BASE = 14;

/**
 * The running light over the tiles the pawn will walk: it chases from the pawn to the target like a roulette,
 * then leaves a dim trail until the pawn moves. Cells and the lead glow are built once and only tinted and faded.
 */
export class PathLight extends Container {
  private readonly cells: Graphics[] = [];
  private readonly head = new Graphics();
  private count = 0;
  private key = '';
  private token = 0;

  constructor(
    private readonly tileHalf: number,
    private readonly tweener: Tweener,
  ) {
    super();
    this.eventMode = 'none';
    this.head.blendMode = 'add';
    const { bands, reach, alpha } = TUNING.boardFx.path.head;
    const step = reach / bands;
    for (let i = bands - 1; i >= 0; i--) {
      const mid = tileHalf + step * (i + 0.5);
      this.head.roundRect(-mid, -mid, mid * 2, mid * 2, RING_BASE + step * i).stroke({ width: step + 1, color: 0xffffff, alpha: alpha * (1 - i / bands) });
    }
    this.head.visible = false;
    this.visible = false;
  }

  private cell(i: number): Graphics {
    let g = this.cells[i];
    if (!g) {
      const { fill, line, pad, radius } = TUNING.boardFx.path;
      const half = this.tileHalf + pad;
      // White so one tint recolours it; plain blending keeps it visible wherever 'add' is unreliable.
      g = new Graphics().roundRect(-half, -half, half * 2, half * 2, radius).fill({ color: 0xffffff, alpha: fill }).stroke({ width: line, color: 0xffffff });
      this.cells[i] = g;
      this.addChildAt(g, 0);
    }
    return g;
  }

  private place(points: Point[], color: number): void {
    this.visible = true;
    this.count = points.length;
    this.head.tint = color;
    points.forEach((p, i) => {
      const g = this.cell(i);
      g.visible = true;
      g.tint = color;
      g.position.set(p.x, p.y);
    });
    for (let i = points.length; i < this.cells.length; i++) {
      const g = this.cells[i];
      if (g) g.visible = false;
    }
    if (this.head.parent !== this) this.addChild(this.head);
  }

  /** The dim trail with no motion; the same `key` twice changes nothing, so it is cheap to call on every refresh. */
  trail(points: Point[], color: number, key: string): void {
    if (key === this.key) return;
    this.token++;
    this.key = key;
    this.place(points, color);
    this.head.visible = false;
    for (let i = 0; i < this.count; i++) this.setCell(i, i === this.count - 1 ? 1 : TUNING.boardFx.path.trailAlpha, 1);
  }

  private setCell(i: number, alpha: number, scale: number): void {
    const g = this.cells[i];
    if (!g) return;
    g.alpha = alpha;
    g.scale.set(scale);
  }

  /** Lights the cells one after another; the last one stays lit for the rarity glow to take over. */
  async chase(points: Point[], color: number, key: string): Promise<void> {
    if (prefersReducedMotion() || points.length === 0) return this.trail(points, color, key);
    const mine = ++this.token;
    this.key = key;
    this.place(points, color);
    const { step, pop, trailAlpha, popTime, settle } = TUNING.boardFx.path;
    for (let i = 0; i < this.count; i++) this.setCell(i, 0, pop);
    this.head.visible = true;
    for (let i = 0; i < this.count; i++) {
      const at = points[i];
      if (!at) break;
      this.head.position.set(at.x, at.y);
      const before = i - 1;
      await this.tweener.run(i === this.count - 1 ? step + settle : step, (v) => {
        const lit = Math.min(1, v * (step / popTime));
        this.setCell(i, 1, pop - (pop - 1) * lit);
        // The cell behind the lead dims to the trail as the light moves on.
        if (before >= 0) this.setCell(before, 1 - (1 - trailAlpha) * Math.min(1, v * 2), 1);
      }, easeOut);
      if (mine !== this.token) return;
    }
    this.head.visible = false;
    this.setCell(this.count - 1, 1, 1);
    if (this.count > 1) this.setCell(this.count - 2, trailAlpha, 1);
  }

  clear(): void {
    this.token++;
    this.key = '';
    this.visible = false;
    this.head.visible = false;
  }
}

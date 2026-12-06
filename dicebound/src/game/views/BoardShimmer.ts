import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { tileCenter } from '../layout';

/**
 * Slow comets of light travelling round the frame tiles while the board waits for a roll.
 * One prebuilt outline per tile; each frame only their alpha changes (no geometry is rebuilt).
 */
export class BoardShimmer extends Container {
  private readonly pieces: Graphics[] = [];
  private clock = 0;
  private level = 0;
  private wanted = false;

  constructor(
    private readonly tileHalf: number,
    private readonly boardSize: number,
  ) {
    super();
    this.eventMode = 'none';
    this.visible = false;
  }

  private build(length: number): void {
    const { fill, line, color, pad, radius } = TUNING.boardFx.shimmer;
    const half = this.tileHalf + pad;
    for (let i = this.pieces.length; i < length; i++) {
      const { x, y } = tileCenter(i, this.boardSize);
      const g = new Graphics().roundRect(-half, -half, half * 2, half * 2, radius).fill({ color, alpha: fill }).stroke({ width: line, color });
      g.blendMode = 'add';
      g.position.set(x, y);
      g.alpha = 0;
      this.pieces.push(g);
      this.addChild(g);
    }
  }

  /** On while the player may roll; `length` is the number of slots on the ring. */
  setActive(on: boolean, length: number): void {
    this.wanted = on && !prefersReducedMotion();
    if (this.wanted) {
      this.build(length);
      this.visible = true;
    }
  }

  update(deltaMs: number): void {
    if (!this.visible) return;
    const { count, tail, msPerTile, alpha, fade } = TUNING.boardFx.shimmer;
    this.level = Math.max(0, Math.min(1, this.level + ((this.wanted ? 1 : -1) * deltaMs) / fade));
    if (this.level === 0) {
      this.visible = false;
      return;
    }
    this.clock += deltaMs;
    const length = this.pieces.length;
    const head = this.clock / msPerTile;
    this.pieces.forEach((piece, i) => {
      let lit = 0;
      for (let c = 0; c < count; c++) {
        // Distance behind this comet's head, in tiles: the head is brightest and the tail fades out.
        const behind = (((head + (c * length) / count - i) % length) + length) % length;
        if (behind < tail) lit = Math.max(lit, (1 - behind / tail) ** 1.5);
      }
      piece.alpha = alpha * this.level * lit;
    });
  }
}

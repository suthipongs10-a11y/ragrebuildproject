import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion } from '../anim/tuning';
import { PATH_TUNING, type PathKey } from '../anim/pathTuning';
import { backOut, type Tweener } from '../anim/tween';
import { emblemNode } from './pathShapes';

const M = PATH_TUNING.mark;

/**
 * A hero's path mark under its skill gauge: the path emblem and the ultimate pips (one per gauge step, filled in the path
 * colour, gold and glowing once the ultimate is ready). Only draws what it is told; the values come from the sim.
 */
export class PathMark extends Container {
  private readonly emblem: Container;
  private readonly pips: Graphics[] = [];
  private readonly glow = new Graphics();
  private gauge = 0;
  private max = 0;

  constructor(
    private readonly tweener: Tweener,
    readonly key: PathKey,
    readonly color: number,
  ) {
    super();
    this.eventMode = 'none';
    this.emblem = emblemNode(key, M.emblem, color);
    this.position.set(0, M.rowY);
    this.glow.alpha = 0;
    this.emblem.position.set(M.emblemX, M.emblemY - M.rowY);
    this.addChild(this.glow, this.emblem);
  }

  get isFull(): boolean {
    return this.max > 0 && this.gauge >= this.max;
  }

  /** `animate`: the pip that just filled pops; reaching full starts the glow. */
  set(gauge: number, max: number, animate: boolean): void {
    if (gauge === this.gauge && max === this.max) return;
    const gained = gauge > this.gauge;
    const before = this.gauge;
    this.gauge = gauge;
    this.max = max;
    while (this.pips.length < max) {
      const pip = new Graphics();
      this.pips.push(pip);
      this.addChild(pip);
    }
    const pipW = (M.barW - (max - 1) * M.pipGap) / Math.max(1, max);
    const left = -M.barW / 2;
    this.pips.forEach((pip, i) => {
      pip.visible = i < max;
      const filled = i < gauge;
      const color = this.isFull ? M.full : filled ? this.color : M.empty;
      pip.clear().roundRect(-pipW / 2, -M.pipH / 2, pipW, M.pipH, 3).fill(color).stroke({ width: M.edge, color: 0x14071c });
      pip.position.set(left + pipW / 2 + i * (pipW + M.pipGap), 0);
      if (animate && gained && i >= before && i < gauge && !prefersReducedMotion()) {
        void this.tweener.run(M.pop, (t) => pip.scale.set(1 + (M.popScale - 1) * Math.sin(t * Math.PI)), backOut);
      }
    });
    this.glow.clear().roundRect(left - 4, -M.pipH / 2 - 3, M.barW + 8, M.pipH + 6, 6).stroke({ width: 4, color: M.glow });
  }

  /** Every frame (`timeMs` on the game clock): the glow breathes and the emblem turns while the ultimate is ready. */
  update(timeMs: number): void {
    if (!this.isFull) {
      this.glow.alpha = 0;
      this.emblem.rotation = 0;
      return;
    }
    const wave = 0.5 + 0.5 * Math.sin((timeMs / M.glowPeriod) * Math.PI * 2);
    this.glow.alpha = prefersReducedMotion() ? M.glowHigh : M.glowLow + (M.glowHigh - M.glowLow) * wave;
    this.emblem.rotation = prefersReducedMotion() ? 0 : (timeMs / 1000) * M.spin * Math.PI * 2;
  }
}

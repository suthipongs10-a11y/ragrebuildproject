import type { Container } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';
import type { ShakeWeight } from './landingStyles';

const TAU = Math.PI * 2;

/**
 * The one board shake. It moves only the container it was given (never the stage), always returns it to where it started,
 * and a harder shake interrupts a softer one in flight instead of stacking.
 */
export class BoardShake {
  private base: { x: number; y: number } | null = null;
  private token = 0;
  private power = 0;

  constructor(
    private readonly target: Container,
    private readonly tweener: Tweener,
  ) {}

  shake(weight: ShakeWeight, scale = 1): void {
    if (prefersReducedMotion()) return;
    const s = TUNING.landing.shake;
    const amount = s[weight] * scale;
    if (this.base && amount < this.power) return;
    this.base ??= { x: this.target.x, y: this.target.y };
    this.power = amount;
    const mine = ++this.token;
    const base = this.base;
    void this.tweener
      .run(s.duration, (t) => {
        if (mine !== this.token) return;
        const decay = (1 - t) * (1 - t);
        this.target.x = base.x + Math.sin(t * TAU * s.cycles) * amount * decay;
        this.target.y = base.y + Math.cos(t * TAU * s.cycles * 0.8) * amount * s.vertical * decay;
      })
      .then(() => {
        if (mine !== this.token) return;
        this.target.position.set(base.x, base.y);
        this.base = null;
        this.power = 0;
      });
  }
}

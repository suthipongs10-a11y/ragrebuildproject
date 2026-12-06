import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { SKILL_COLOR } from '../theme';
import { ShotFx } from './ShotFx';

/** One pip per charge step under the HP bar; the whole row glows and pulses once the skill is ready. */
export class SkillGauge extends Container {
  private readonly pips = new Graphics();
  private readonly glow = new Graphics();
  private readonly flash = new Graphics();
  private charge = 0;
  private max = 0;
  private full = false;
  private readonly readyFx: ShotFx;

  constructor(
    private readonly span: number,
    private readonly fill: number,
    private readonly tweener: Tweener,
  ) {
    super();
    this.glow.alpha = 0;
    this.flash.alpha = 0;
    this.eventMode = 'none';
    this.readyFx = new ShotFx(tweener, 'fx_skill_charge_full');
    this.addChild(this.glow, this.pips, this.flash, this.readyFx);
  }

  /** `animate` pops the row on a gain and flashes it when a full gauge empties. */
  set(charge: number, max: number, animate: boolean): void {
    const { pop, flash } = TUNING.skill.gauge;
    const gained = charge > this.charge;
    const spent = this.full && charge < max;
    if (max === this.max && charge === this.charge) return;
    this.charge = charge;
    this.max = max;
    const wasFull = this.full;
    this.full = charge >= max && max > 0;
    this.draw();
    if (!animate) return;
    if (this.full && !wasFull) void this.readyFx.play(this.span / 2, TUNING.skill.gauge.height / 2, TUNING.skill.gauge.readySize);
    if (gained) {
      void this.tweener.run(pop, (t) => {
        this.scale.y = 1 + 0.45 * Math.sin(t * Math.PI);
      }, easeOut);
    }
    if (spent) {
      this.flash.alpha = 1;
      void this.tweener.run(flash, (t) => {
        this.flash.alpha = 1 - t;
      });
    }
  }

  private draw(): void {
    const { height, gap, edge, empty, full } = TUNING.skill.gauge;
    const { max, charge, span: width } = this;
    this.pips.clear();
    this.glow.clear();
    this.flash.clear();
    if (max <= 0) return;
    const pip = (width - gap * (max - 1)) / max;
    this.pips.roundRect(-edge, -edge, width + edge * 2, height + edge * 2, 4).fill(SKILL_COLOR.dark);
    for (let i = 0; i < max; i++) {
      const x = i * (pip + gap);
      this.pips.rect(x, 0, pip, height).fill(i < charge ? (this.full ? full : this.fill) : empty);
    }
    this.glow.roundRect(-edge - 5, -edge - 5, width + edge * 2 + 10, height + edge * 2 + 10, 8).stroke({ width: 6, color: TUNING.skill.gauge.glow });
    this.flash.rect(0, 0, width, height).fill(0xffffff);
  }

  /** Every frame; touches alpha only. */
  update(timeMs: number): void {
    const { pulsePeriod, pulseLow, pulseHigh } = TUNING.skill.gauge;
    if (!this.full) {
      this.glow.alpha = 0;
      return;
    }
    const wave = 0.5 + 0.5 * Math.sin((timeMs / pulsePeriod) * Math.PI * 2);
    this.glow.alpha = prefersReducedMotion() ? pulseHigh : pulseLow + (pulseHigh - pulseLow) * wave;
  }
}

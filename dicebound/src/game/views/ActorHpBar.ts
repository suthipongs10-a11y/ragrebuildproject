import { Graphics, Text, type Sprite } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { LAYOUT } from '../layout';
import { FONT_FAMILY, UI_COLOR } from '../theme';
import { LoopFx } from './LoopFx';

const HP_RADIUS = 3;

/** A fighter's HP bar with its shield strip, and on enemies the shield number and the bubble around the body. */
export class ActorHpBar {
  readonly bar = new Graphics();
  readonly bubble = new LoopFx('fx_enemy_shield', TUNING.difficulty.loops.shieldFrames);
  readonly number: Text;
  private hp = 1;
  private maxHp = 1;
  private shownHp = 1;
  shield = 0;

  constructor(
    private readonly tweener: Tweener,
    private readonly body: Sprite,
    /** Only enemies show the shield number and bubble. */
    private readonly enemy: boolean,
    private readonly width: number,
    private readonly color: number,
    private readonly isDead: () => boolean,
  ) {
    const sn = TUNING.difficulty.shieldNumber;
    this.number = new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: sn.font, fill: UI_COLOR.shield, stroke: { color: UI_COLOR.black, width: sn.stroke } } });
    this.number.anchor.set(0, 1);
    this.number.position.set(width / 2 + sn.gap, LAYOUT.hpBar.offsetY + LAYOUT.hpBar.height + sn.lift);
    this.number.visible = false;
    this.bar.position.set(-width / 2, LAYOUT.hpBar.offsetY);
  }

  get share(): number {
    return this.hp / this.maxHp;
  }

  set(hp: number, maxHp: number, shield: number, animate: boolean): void {
    const from = this.shownHp;
    this.hp = Math.max(0, hp);
    this.maxHp = Math.max(1, maxHp);
    this.shield = shield;
    if (!animate) {
      this.shownHp = this.hp;
      this.draw();
      return;
    }
    void this.tweener.run(TUNING.hpBar.tween, (t) => {
      this.shownHp = from + (this.hp - from) * t;
      this.draw();
    }, easeOut);
  }

  change(delta: number, shieldDelta: number): void {
    this.set(this.hp + delta, Math.max(this.maxHp, this.hp + delta), Math.max(0, this.shield + shieldDelta), true);
  }

  addShield(amount: number): void {
    this.shield += amount;
    this.draw();
  }

  /** Death hides everything; a revive brings the bar back. */
  show(on: boolean): void {
    this.bar.visible = on;
    this.number.visible = on && this.enemy && this.shield > 0;
    if (!on) this.bubble.hide();
  }

  private draw(): void {
    const { height } = LAYOUT.hpBar;
    const share = Math.max(0, Math.min(1, this.shownHp / this.maxHp));
    this.bar.clear().roundRect(-1, -1, this.width + 2, height + 2, HP_RADIUS).fill(UI_COLOR.hpBack);
    if (share > 0) this.bar.roundRect(0, 0, this.width * share, height, HP_RADIUS).fill(this.color);
    const { height: sh, gap } = TUNING.difficulty.shieldBar;
    if (this.shield > 0) this.bar.roundRect(0, -sh - gap, Math.min(this.width, this.width * (this.shield / this.maxHp)), sh, 2).fill(UI_COLOR.shield);
    const shown = this.enemy && this.shield > 0 && !this.isDead();
    this.number.visible = shown;
    this.number.text = this.shield > 0 ? String(Math.ceil(this.shield)) : '';
    // The bubble hugs a shielded enemy; it goes with the shield.
    const l = TUNING.difficulty.loops;
    if (shown) this.bubble.place(0, -this.body.height / 2, Math.max(l.shieldMin, this.body.height * l.shieldSize));
    else this.bubble.hide();
  }
}

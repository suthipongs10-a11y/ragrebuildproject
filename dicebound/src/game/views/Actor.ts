import { Container, Graphics, Sprite } from 'pixi.js';
import type { Rarity } from '../../data/gameSchema';
import { TUNING, prefersReducedMotion } from '../anim/tuning';
import { arc, easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT } from '../layout';
import { RARITY_COLOR, UI_COLOR } from '../theme';
import { unitPrefix } from '../unitLook';
import { RarityAura } from './RarityAura';
import { SkillGauge } from './SkillGauge';
import { TauntMark } from './TauntMark';
import { TierStars } from './TierStars';

const HP_RADIUS = 3;
const WHITE = 0xffffff;
/** When a creature has no art for a pose, try these instead, in order, before idle. */
const POSE_FALLBACK: Record<string, string[]> = { special: ['curse', 'attack'], windup: ['curse'], defeated: ['hurt'] };

/** A fighter on the battlefield: sprite, pose frames, HP bar and its own little animations. */
export class Actor extends Container {
  readonly body = new Sprite();
  private readonly bar = new Graphics();
  private readonly ring = new Graphics();
  private readonly aura = new RarityAura();
  private readonly stars = new TierStars();
  private ringRarity: Rarity = 'common';
  private hp = 1;
  private maxHp = 1;
  private shownHp = 1;
  private shield = 0;
  private breathSeed = 0;
  private gauge: SkillGauge | null = null;
  private taunt: TauntMark | null = null;
  dead = false;

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    /** e.g. `char_warrior_t1` or `mon_sand_wolf`. */
    private spritePrefix: string,
    /** +1 for the team (faces right), -1 for enemies. */
    readonly facing: 1 | -1,
    private readonly barWidth: number,
    private readonly barColor: number,
  ) {
    super();
    this.body.anchor.set(0.5, 1);
    // Normal blend: an additive ring washes out on bright ground such as the desert.
    this.addChild(this.aura, this.ring, this.body, this.aura.front, this.bar, this.stars);
    this.bar.position.set(-barWidth / 2, LAYOUT.hpBar.offsetY);
    // Just above the bar: below it, the back row of the formation would be cut by the battlefield's lower edge.
    // Only the team shows a tier, so enemies leave it hidden.
    this.stars.position.set(0, LAYOUT.hpBar.offsetY - TUNING.rarity.stars.offsetY - TUNING.rarity.stars.size);
    this.stars.visible = false;
    this.setPose('idle');
    this.breathSeed = Math.abs(this.hashOf(spritePrefix)) % TUNING.idle.breathPeriod;
  }

  private hashOf(text: string): number {
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
    return hash;
  }

  /** Coloured ring under the feet; common units carry none. Drawn only when the rarity changes. */
  setRarity(rarity: Rarity): void {
    if (rarity === this.ringRarity && (rarity === 'common') === !this.ring.visible) return;
    this.ringRarity = rarity;
    this.ring.visible = rarity !== 'common';
    this.aura.setRarity(rarity);
    this.ring.clear();
    if (rarity === 'common') return;
    const { rx, ry, line, alpha, fillAlpha } = TUNING.rarity.ring;
    this.ring.ellipse(0, -ry / 2, rx, ry).fill({ color: RARITY_COLOR[rarity], alpha: fillAlpha }).stroke({ width: line, color: RARITY_COLOR[rarity], alpha });
  }

  /** Art set follows rarity (see unitLook); the ring and aura follow it too. */
  setLook(sprite: string, rarity: Rarity): void {
    const prefix = unitPrefix(this.assets, sprite, rarity);
    if (prefix !== this.spritePrefix) this.setPrefix(prefix);
    this.setRarity(rarity);
  }

  /** Skill gauge under the HP bar; hidden for fighters without a skill. */
  setCharge(charge: number, max: number, animate: boolean): void {
    if (!this.gauge) {
      const { team, enemy, offsetY } = TUNING.skill.gauge;
      this.gauge = new SkillGauge(this.barWidth, this.facing === 1 ? team : enemy, this.tweener);
      this.gauge.position.set(-this.barWidth / 2, LAYOUT.hpBar.offsetY + LAYOUT.hpBar.height + offsetY - TUNING.skill.gauge.edge);
      this.addChild(this.gauge);
    }
    this.gauge.visible = !this.dead;
    this.gauge.set(charge, max, animate);
  }

  /** Ring and badge on a unit that is drawing enemy attacks. */
  setTaunt(attacks: number): void {
    if (!this.taunt && attacks <= 0) return;
    if (!this.taunt) {
      this.taunt = new TauntMark(this.tweener);
      this.addChildAt(this.taunt, this.getChildIndex(this.body));
    }
    this.taunt.set(attacks);
  }

  /** Taps on the fighter (the battle panel's unit info). */
  onTap(handler: () => void): void {
    this.body.eventMode = 'static';
    this.body.cursor = 'pointer';
    this.body.on('pointertap', handler);
  }

  setTier(tier: number): void {
    this.stars.setTier(tier);
  }

  /** Puts an effect between the glow/ring and the body, so wings and pillars stay behind the unit. */
  attachBehind(node: Container): void {
    this.addChildAt(node, this.getChildIndex(this.body));
  }

  get rarity(): Rarity {
    return this.ringRarity;
  }

  setPrefix(prefix: string): void {
    this.spritePrefix = prefix;
    this.setPose('idle');
  }

  private basePose = 'idle';

  /** The pose the fighter returns to between actions (an enraged elite stays enraged). */
  setBasePose(pose: string): void {
    this.basePose = pose;
    this.setPose(pose);
  }

  /** Uses the closest pose the creature has art for. */
  setPose(pose: string): void {
    const wanted = pose === 'idle' ? this.basePose : pose;
    const options = [wanted, ...(POSE_FALLBACK[wanted] ?? []), 'idle'];
    const found = options.find((option) => this.assets.has(`${this.spritePrefix}_${option}`)) ?? 'idle';
    this.body.texture = this.assets.frame(`${this.spritePrefix}_${found}`);
  }

  setHp(hp: number, maxHp: number, shield: number, animate: boolean): void {
    const from = this.shownHp;
    this.hp = Math.max(0, hp);
    this.maxHp = Math.max(1, maxHp);
    this.shield = shield;
    if (!animate) {
      this.shownHp = this.hp;
      this.drawBar();
      return;
    }
    void this.tweener.run(TUNING.hpBar.tween, (t) => {
      this.shownHp = from + (this.hp - from) * t;
      this.drawBar();
    }, easeOut);
  }

  changeHp(delta: number, shieldDelta = 0): void {
    this.setHp(this.hp + delta, Math.max(this.maxHp, this.hp + delta), Math.max(0, this.shield + shieldDelta), true);
  }

  private drawBar(): void {
    const { height } = LAYOUT.hpBar;
    const share = Math.max(0, Math.min(1, this.shownHp / this.maxHp));
    this.bar.clear().roundRect(-1, -1, this.barWidth + 2, height + 2, HP_RADIUS).fill(UI_COLOR.hpBack);
    if (share > 0) this.bar.roundRect(0, 0, this.barWidth * share, height, HP_RADIUS).fill(this.barColor);
    if (this.shield > 0) this.bar.roundRect(0, -height * 0.6, Math.min(this.barWidth, this.barWidth * (this.shield / this.maxHp) * 3), height * 0.4, 2).fill(UI_COLOR.shield);
  }

  /** Called every frame: the idle "breathing" (no allocation here). */
  breathe(timeMs: number): void {
    if (this.dead) return;
    const phase = ((timeMs + this.breathSeed) % TUNING.idle.breathPeriod) / TUNING.idle.breathPeriod;
    this.body.scale.y = 1 + TUNING.idle.breathScale * Math.sin(phase * Math.PI * 2);
    this.aura.update(timeMs);
    this.gauge?.update(timeMs);
    this.taunt?.update(timeMs);
    if (this.ringRarity === 'legendary') this.ring.alpha = prefersReducedMotion() ? 1 : 1 - TUNING.rarity.ring.legendaryPulse * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2));
  }

  /** Crouch, lunge forward switching to the attack frame, then spring back. Resolves at the moment of impact. */
  async attack(pose = 'attack'): Promise<void> {
    const { crouch, lunge, hold, recover, lungeDistance } = TUNING.attack;
    await this.tweener.run(crouch, (t) => {
      this.body.x = -this.facing * 8 * t;
    }, easeOut);
    this.setPose(pose);
    await this.tweener.run(lunge, (t) => {
      this.body.x = this.facing * (-8 + (lungeDistance + 8) * t);
    }, easeIn);
    void this.tweener
      .wait(hold)
      .then(() => this.tweener.run(recover, (t) => {
        this.body.x = this.facing * lungeDistance * (1 - t);
      }, easeOut))
      .then(() => {
        if (!this.dead) this.setPose('idle');
      });
  }

  /** Hurt frame, tint flash and a small shove backwards. */
  hurt(): void {
    if (this.dead) return;
    this.setPose('hurt');
    this.body.tint = TUNING.hurt.flashTint;
    void this.tweener
      .run(TUNING.hurt.duration, (t) => {
        this.body.x = -this.facing * TUNING.hurt.knockback * arc(t);
      })
      .then(() => {
        this.body.tint = WHITE;
        if (!this.dead) this.setPose('idle');
      });
  }

  async die(pose: string | null): Promise<void> {
    this.dead = true;
    this.bar.visible = false;
    if (this.gauge) this.gauge.visible = false;
    if (pose) this.setPose(pose);
    await this.tweener.run(TUNING.death.duration, (t) => {
      this.body.scale.set(1 + 0.15 * t, 1 - 0.75 * t);
      this.body.alpha = 1 - t;
    }, easeIn);
    this.visible = false;
  }

  /** Stands a fallen team member back up. */
  revive(): void {
    this.dead = false;
    this.visible = true;
    this.bar.visible = true;
    if (this.gauge) this.gauge.visible = true;
    this.body.alpha = 1;
    this.body.scale.set(1);
    this.body.tint = WHITE;
    this.setPose('idle');
  }

  async enter(fromX: number): Promise<void> {
    const targetX = this.x;
    this.alpha = 0;
    await this.tweener.run(TUNING.spawn.duration, (t) => {
      this.x = fromX + (targetX - fromX) * t;
      this.alpha = t;
    }, easeOut);
  }
}

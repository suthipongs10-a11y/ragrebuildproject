import { Container, Sprite, type Texture } from 'pixi.js';
import type { Rarity } from '../../data/gameSchema';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT } from '../layout';
import { artHeight } from '../sizeFit';
import { unitPrefix } from '../unitLook';
import { ActorShadow } from './ActorShadow';
import type { EliteLook } from '../eliteLook';
import { EliteMark } from './EliteMark';
import { GearLayer } from '../gear/GearLayer';
import { RarityAura } from './RarityAura';
import { SkillGauge } from './SkillGauge';
import { TauntMark } from './TauntMark';
import { TierStars } from './TierStars';
import { HitFlash } from './HitFlash';
import { ActorHpBar } from './ActorHpBar';
import { RigLink } from '../rig/RigLink';
import type { RigLook } from '../rig/rigLook';
import { HandGear } from '../handgear/HandGear';
import { sameHandLook, type HandLook } from '../handgear/handGearLook';

/** The beats of a swing (TUNING.attack and the duel variants share this shape). */
export interface AttackTiming {
  crouch: number;
  lunge: number;
  hold: number;
  recover: number;
  lungeDistance: number;
}

const WHITE = 0xffffff;
/** When a creature has no art for a pose, try these instead, in order, before idle. */
const POSE_FALLBACK: Record<string, string[]> = { special: ['curse', 'ultimate', 'cast', 'attack'], windup: ['curse', 'cast'], defeated: ['hurt'], strike: ['attack', 'cast'] };

/** A fighter on the battlefield: sprite, pose frames, HP bar and its own little animations. */
export class Actor extends Container {
  readonly body = new Sprite();
  private readonly flash = new HitFlash(this.body);
  /** Run squash (-1..1) of the duel style: wider and flatter on landing, taller in the hop. */
  private stride = 0;
  private readonly aura = new RarityAura();
  /** Weapon light (and the dev hat try-on) pinned to points of the current frame. */
  private readonly gear = new GearLayer(this.body);
  private readonly stars = new TierStars();
  private readonly hpBar: ActorHpBar;
  private elite: EliteMark | null = null;
  /** An elite stands taller than the plain monster; breathing and death scale from this. */
  private bodyScale = 1;
  private breathSeed = 0;
  private gauge: SkillGauge | null = null;
  private taunt: TauntMark | null = null;
  dead = false;
  /** Optional looping idle (a flying dragon's wing beat): swapped by texture each frame, no allocation. */
  private loopFrames: Texture[] = [];
  private loopMs = 1;
  private loopIndex = -1;
  private looping = false;
  /** Frames kept at their place in a 512 cell float above the ground line the still frames use; this drops them to it (art px). */
  private motionDrop = 0;
  /** Contact and cast shadows and the haze layer; null when switched off in tuning. */
  private readonly shadow: ActorShadow | null = ActorShadow.create(this);
  /** Flyers keep a fainter ellipse on `groundY` (panel y) instead of at their feet. */
  flyer = false;
  groundY: number | null = null;
  /** Elites and bosses cast a proportionally bigger contact shadow. */
  shadowGrow = 1;
  /** Scale the layout gives this fighter before the depth (perspective) scale is applied. */
  layoutScale = 1;
  /** Cut-out rig drawn instead of the painted sheet (the duel knight); off by default. */
  private readonly rig: RigLink;
  /** Hand gear (pack 27): the bare frame plus the held weapon and shield; built on first use. */
  private hand: HandGear | null = null;
  /** The pose last asked for, so a new look can redraw it. */
  private shownPose = 'idle';

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    /** e.g. `char_warrior_t1` or `mon_sand_wolf`. */
    private spritePrefix: string,
    /** +1 for the team (faces right), -1 for enemies. */
    readonly facing: 1 | -1,
    private readonly barWidth: number,
    barColor: number,
  ) {
    super();
    this.body.anchor.set(0.5, 1);
    // Normal blend: an additive ring washes out on bright ground such as the desert.
    const hp = (this.hpBar = new ActorHpBar(tweener, this.body, facing === -1, barWidth, barColor, () => this.dead));
    this.addChild(this.aura, this.body, this.gear, hp.bubble, this.aura.front, hp.bar, this.stars, hp.number);
    // Just above the bar: below it, the back row of the formation would be cut by the battlefield's lower edge.
    // Only the team shows a tier, so enemies leave it hidden.
    this.stars.position.set(0, LAYOUT.hpBar.offsetY - TUNING.rarity.stars.offsetY - TUNING.rarity.stars.size);
    this.stars.visible = false;
    if (this.shadow) {
      this.addChildAt(this.shadow, 0);
      this.addChildAt(this.shadow.haze, this.getChildIndex(this.body) + 1);
    }
    this.rig = new RigLink(this, this.body, this.flash, assets, this.shadow ? [this.gear, this.shadow.haze] : [this.gear]);
    this.setPose('idle');
    this.breathSeed = Math.abs(this.hashOf(spritePrefix)) % TUNING.idle.breathPeriod;
  }

  private hashOf(text: string): number {
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
    return hash;
  }

  /** Art set and stars follow the unit's tier (1-3); rarity lives on the gear, not on the unit. */
  setLook(sprite: string, tier: number): void {
    const prefix = unitPrefix(sprite, tier);
    if (prefix !== this.spritePrefix) this.setPrefix(prefix);
    this.stars.setTier(tier);
    this.rig.setTier(tier);
  }

  /** A legendary or mythic weapon puts a soft glow under the unit's feet (it upgrades the unit's skill); advanced and up also light the weapon in the hand. */
  setWeaponGlow(rarity: Rarity | null): void {
    this.aura.setRarity(rarity ?? 'common');
    this.gear.setWeaponRarity(rarity);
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
    this.rig.onTap(handler);
  }

  /** Puts an effect between the glow/ring and the body, so wings and pillars stay behind the unit. */
  attachBehind(node: Container): void {
    this.addChildAt(node, this.getChildIndex(this.body));
  }

  get prefix(): string {
    return this.spritePrefix;
  }

  /** How tall the drawn body stands, in this actor's own px (before its layout and depth scale): where its head is. */
  get bodyHeight(): number {
    return artHeight(this.spritePrefix) * this.bodyScale;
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

  /** Gives the idle pose a frame loop (`frameMs` per frame); an empty list keeps the still idle frame. */
  setLoop(frames: Texture[], frameMs: number, drop = 0): void {
    this.motionDrop = drop;
    this.loopFrames = frames;
    this.loopMs = Math.max(1, frameMs);
    this.loopIndex = -1;
    this.looping = frames.length > 0 && this.basePose === 'idle';
  }

  /** Shows one named frame of this creature (`<prefix>_<name>`), pausing the loop. False when there is no such art. */
  showFrame(name: string): boolean {
    const id = `${this.spritePrefix}_${name}`;
    if (!this.assets.has(id)) return false;
    this.looping = false;
    this.hand?.clear();
    this.setBodyTexture(this.assets.frame(id));
    this.body.pivot.y = -this.motionDrop;
    return true;
  }

  /** Uses the closest pose the creature has art for. */
  setPose(pose: string): void {
    const wanted = pose === 'idle' ? this.basePose : pose;
    this.looping = this.loopFrames.length > 0 && wanted === 'idle';
    this.loopIndex = -1;
    this.body.pivot.y = this.looping ? -this.motionDrop : 0;
    const options = [wanted, ...(POSE_FALLBACK[wanted] ?? []), this.basePose, 'idle'];
    const found = options.find((option) => this.assets.has(`${this.spritePrefix}_${option}`)) ?? this.basePose;
    this.shownPose = pose;
    // With hand gear the body draws the bare frame and the held pieces replace the painted weapon and its light.
    const bare = this.hand?.show(this.spritePrefix, found) ?? null;
    this.setBodyTexture(this.assets.frame(bare ?? `${this.spritePrefix}_${found}`));
    this.gear.setFrame(bare ? '' : `${this.spritePrefix}_${found}`);
    this.rig.pose(wanted);
  }

  /** Draws the hero bare with this weapon and shield in hand; null goes back to the painted sheet. */
  useHandGear(look: HandLook | null): void {
    if (!look && !this.hand) return;
    if (!this.hand) {
      this.hand = new HandGear(this.body, this.flash, this.assets);
      this.addChildAt(this.hand.back, this.getChildIndex(this.body));
      this.addChildAt(this.hand.front, this.getChildIndex(this.gear));
    }
    if (sameHandLook(this.hand.look, look)) return;
    this.hand.setLook(look);
    if (!this.dead) this.setPose(this.shownPose);
  }

  /** Draws the cut-out rig in this look instead of the painted sheet; null switches back. */
  useRig(look: RigLook | null): void {
    this.rig.use(look);
  }

  /** Duel runs: the rig cycles its legs (`dir` < 0 while running back to the left). */
  setRunning(on: boolean, dir: number): void {
    this.rig.setRunning(on, dir);
  }

  setHp(hp: number, maxHp: number, shield: number, animate: boolean): void {
    this.hpBar.set(hp, maxHp, shield, animate);
  }

  changeHp(delta: number, shieldDelta = 0): void {
    this.hpBar.change(delta, shieldDelta);
  }

  /** An enemy gains shield mid-fight (an elite trait, a run modifier). */
  addShield(amount: number): void {
    this.hpBar.addShield(amount);
  }

  /**
   * Elite: taller, a glow and ring in its affix colour, a badge with its affixes over the HP bar, and the HP its bonus
   * gave. The badge goes on `tagLayer` (above every fighter, so none covers it) when the battle gives one.
   */
  markElite(look: EliteLook, hp?: number, tagLayer?: Container): void {
    if (hp !== undefined) this.setHp(hp, hp, this.hpBar.shield, false);
    if (!this.elite) {
      const elite = new EliteMark(this.body, this.tweener, this.assets);
      this.elite = elite;
      this.addChildAt(elite.under, this.getChildIndex(this.body));
      elite.badge.owner = this;
      (tagLayer ?? this).addChild(elite.badge);
      this.once('removed', () => elite.badge.removeFromParent());
    }
    this.bodyScale = TUNING.difficulty.elite.scale;
    this.body.scale.set(this.bodyScale);
    this.elite.show(look);
  }

  /** Called every frame: the idle "breathing" (no allocation here). */
  breathe(timeMs: number): void {
    this.rig.tick(timeMs);
    if (this.dead) return;
    if (this.looping) this.tickLoop(timeMs);
    const phase = ((timeMs + this.breathSeed) % TUNING.idle.breathPeriod) / TUNING.idle.breathPeriod;
    const squash = this.stride * TUNING.duel.run.squash;
    this.body.scale.y = this.bodyScale * (1 + TUNING.idle.breathScale * Math.sin(phase * Math.PI * 2)) * (1 - squash);
    this.body.scale.x = this.bodyScale * (1 + squash);
    this.aura.update(timeMs);
    this.gauge?.update(timeMs);
    this.taunt?.update(timeMs);
    this.shadow?.sync();
  }

  /** Frame of the idle loop at this time; game speed speeds it up, reduced motion holds the first frame. */
  private tickLoop(timeMs: number): void {
    const n = this.loopFrames.length;
    const index = prefersReducedMotion() ? 0 : Math.floor((timeMs * this.tweener.speed) / this.loopMs) % n;
    if (index === this.loopIndex) return;
    this.loopIndex = index;
    this.setBodyTexture(this.loopFrames[index] as Texture);
  }

  /** The one place the body's frame changes, so the shadow silhouettes always match it. */
  private setBodyTexture(texture: Texture): void {
    this.body.texture = texture;
    this.shadow?.setTexture(texture);
  }

  /** How far back in the formation this fighter stands (0 front .. 1 rear): hazes it. */
  setDepth(share: number): void {
    this.shadow?.setDepth(share);
    this.shadow?.sync();
  }

  /**
   * Crouch, lunge forward switching to the attack frame, then spring back. Resolves at the moment of impact.
   * `onLunge` runs as the lunge starts (the swing's sound), after the crouch.
   */
  async attack(pose = 'attack', timing: AttackTiming = TUNING.attack, onLunge?: () => void): Promise<void> {
    const { crouch, lunge, hold, recover, lungeDistance } = timing;
    this.rig.play('attack', 0, timing);
    await this.tweener.run(crouch, (t) => {
      this.body.x = -this.facing * 8 * t;
    }, easeOut);
    this.setPose(pose);
    onLunge?.();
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
  hurt(duel = false): void {
    if (this.dead) return;
    this.setPose('hurt');
    this.body.tint = TUNING.hurt.flashTint;
    const { hit } = TUNING.duel;
    const knock = duel ? hit.knockback : TUNING.hurt.knockback;
    this.rig.play('hurt', duel ? hit.duration : TUNING.hurt.duration);
    if (duel) {
      this.flash.start(hit.flash);
      void this.tweener.run(hit.flashMs, (t) => this.flash.fade(hit.flash, t));
    }
    void this.tweener
      .run(duel ? hit.duration : TUNING.hurt.duration, (t) => {
        this.body.x = -this.facing * knock * arc(t);
      })
      .then(() => {
        this.body.tint = WHITE;
        if (!this.dead) this.setPose('idle');
      });
  }

  /** Duel style: hop height (px) and squash (-1..1) while running. */
  setStride(lift: number, squash: number): void {
    this.body.y = -lift;
    this.stride = squash;
  }

  /** Share of max HP shown on the bar (0..1). */
  get hpShare(): number {
    return this.hpBar.share;
  }

  /** `keep`: the body stays where it fell (a broken pillar); `duration` overrides the collapse time. */
  async die(pose: string | null, options: { keep?: boolean; duration?: number } = {}): Promise<void> {
    this.dead = true;
    this.hpBar.show(false);
    this.elite?.hide();
    if (this.gauge) this.gauge.visible = false;
    if (pose) this.setPose(pose);
    this.rig.play('death', options.duration ?? TUNING.death.duration);
    if (options.keep) return;
    await this.tweener.run(options.duration ?? TUNING.death.duration, (t) => {
      this.body.scale.set(this.bodyScale * (1 + 0.15 * t), this.bodyScale * (1 - 0.75 * t));
      this.body.alpha = 1 - t;
      this.shadow?.sync();
    }, easeIn);
    this.visible = false;
  }

  /** Stands a fallen team member back up. */
  revive(): void {
    this.dead = false;
    this.visible = true;
    this.hpBar.show(true);
    if (this.gauge) this.gauge.visible = true;
    this.body.alpha = 1;
    this.body.scale.set(this.bodyScale);
    this.body.tint = WHITE;
    this.rig.reset();
    this.setPose('idle');
    this.shadow?.sync();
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

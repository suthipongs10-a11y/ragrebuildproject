import { Container, Graphics, Sprite } from 'pixi.js';
import { pickArt } from '../anim/livingBoardArt';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, easeIn, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT } from '../layout';
import { NUDGE } from '../ui/charms/tuning';
import { DieAura } from './DieAura';
import { DieSixFx } from './DieSixFx';
import { FxLayer } from './FxLayer';
import { ResultPop } from './ResultPop';

const L = TUNING.living;
const TAU = Math.PI * 2;
const WHITE = 0xffffff;
const REST = { x0: 0, lift: 0, sx: 1, sy: 1, tilt: 0, droop: 0 };
/** Frame ids for the tumble when pack 09's tumble art is missing. */
const OLD_TUMBLE = ['dice3d_tilt', 'dice3d_spin', 'dice3d_normal', 'dice3d_spin'];
/** A six burns gold, a one droops grey; anything else is plain. */
export type DieMood = 'six' | 'one' | null;

/** The mood of a face: a crit (six) burns, the lowest face fizzles. */
export function dieMood(value: number, crit: boolean, lowest: number): DieMood {
  return crit ? 'six' : value === lowest ? 'one' : null;
}

/**
 * The die in the middle of the board. Between turns it rests small, showing the last face; while the game waits for
 * a roll it bobs, glows and every few seconds hops and wiggles (and tells `onBeg` so the ROLL button pulses with it).
 * A roll launches it up, tumbles it with faces flickering and slowing, and slams it down on the result. A six burns
 * gold until walked, a one droops under a grey puff. Position, squash and tilt are plain numbers set in one place.
 */
export class DieView extends Container {
  readonly aura = new DieAura();
  /** Called every frame with the beg pulse (0..1): the ROLL button scales with it. */
  onBeg: (pulse: number) => void = () => {};
  private readonly shadow = new Graphics();
  private readonly six = new DieSixFx();
  private readonly die = new Sprite();
  private readonly fx: FxLayer;
  private readonly pop: ResultPop;
  private k: number = L.idle.restScale;
  /** Offset, height, squash, tilt and droop: written by the tweens, applied to the sprites by `pose`. */
  private readonly at = { ...REST };
  private idle = false;
  private clock = 0;
  private begClock = 0;
  private begOut = 0;
  private mood: DieMood = null;
  private token = 0;

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
  ) {
    super();
    this.eventMode = 'none';
    const { rx, ry, color } = L.idle.shadow;
    this.shadow.ellipse(0, 0, rx * LAYOUT.die.size, ry * LAYOUT.die.size).fill(color);
    this.die.anchor.set(0.5);
    this.fx = new FxLayer(assets, tweener);
    this.pop = new ResultPop(tweener);
    this.addChild(this.shadow, this.six, this.die, this.fx, this.pop);
    this.visible = false;
  }

  /** The settled face: pack 09 face art when it exists, else the older pip sprite. */
  private faceId(value: number): string {
    return this.assets.has(`dice_face_${value}`) ? `dice_face_${value}` : `die_${value}`;
  }

  private face(id: string): void {
    this.die.texture = this.assets.frame(id);
  }

  /** Writes every number onto the sprites; squash keeps the die's bottom edge on the ground. */
  private pose(bob = 0): void {
    const size = LAYOUT.die.size * this.k;
    const tex = this.die.texture;
    this.die.scale.set((size * this.at.sx) / tex.width, (size * this.at.sy) / tex.height);
    this.die.position.set(this.at.x0, -this.at.lift - bob + this.at.droop + ((1 - this.at.sy) * size) / 2);
    this.die.rotation = this.at.tilt;
    const s = L.idle.shadow;
    const height = this.at.lift + bob;
    const near = Math.max(0.3, 1 - height * s.fade);
    this.shadow.position.set(this.at.x0 * 0.5, size * s.drop);
    this.shadow.scale.set(this.k * near * this.at.sx, this.k * near);
    this.shadow.alpha = s.alpha * near;
    this.six.place(this.die.x, this.die.y, this.k);
  }

  private reset(k: number): void {
    this.token++;
    this.k = k;
    Object.assign(this.at, REST);
    this.alpha = 1;
    this.setMood(null);
  }

  /** Before the first roll: the die waits with three faces showing. */
  ready(): void {
    this.reset(L.idle.restScale);
    this.face(this.assets.has('dice_tumble_0') ? 'dice_tumble_0' : 'dice3d_normal');
    this.visible = true;
    this.pose();
  }

  /** Between turns: small, on the last face it showed; a die that was showing a roll shrinks back rather than snapping. */
  rest(value: number | null): void {
    if (value === null) return this.ready();
    const from = this.visible ? this.k : L.idle.restScale;
    this.reset(L.idle.restScale);
    this.face(this.faceId(value));
    this.visible = true;
    const mine = this.token;
    if (from === this.k || prefersReducedMotion()) return this.pose();
    void this.tweener.run(L.idle.restTime, (u) => {
      if (mine !== this.token) return;
      this.k = from + (L.idle.restScale - from) * u;
      this.pose();
    }, easeOut);
  }

  /** A roll waiting for the move (a resumed save): full size, with its mood. */
  show(value: number, mood: DieMood): void {
    this.reset(1);
    this.face(this.faceId(value));
    this.visible = true;
    this.setMood(mood);
    this.pose();
  }

  /** On while the game waits for a roll: bob, glow, motes and the beg. Off stops all of it at once. */
  setIdle(on: boolean): void {
    if (on === this.idle) return;
    this.idle = on;
    this.aura.setActive(on);
    this.begClock = L.idle.beg.every - L.idle.beg.first;
    if (!on) {
      this.onBeg(0);
      this.begOut = 0;
      this.at.tilt = this.mood === 'one' ? L.mood.one.tilt : 0;
      this.at.sy = this.mood === 'one' ? L.mood.one.sag : 1;
      this.at.sx = 1;
      this.at.lift = 0;
      this.pose();
    }
  }

  private setMood(mood: DieMood): void {
    this.mood = mood;
    this.die.tint = mood === 'six' ? L.mood.six.tint : mood === 'one' ? L.mood.one.tint : WHITE;
    this.six.set(mood === 'six');
  }

  /**
   * Launch, tumble, slam, settle. `onImpact` fires the moment the die hits the board (dust, sparks, shake);
   * `chip` is where the number lands in the roll strip, relative to the die centre.
   */
  async roll(value: number, mood: DieMood, chip: { x: number; y: number } | null, onImpact: () => void): Promise<void> {
    const startK = this.k;
    this.setIdle(false);
    this.reset(startK);
    const mine = this.token;
    this.visible = true;
    this.pop.clear();
    const art = this.assets.sequence('dice_tumble');
    const frames = art.length > 0 ? art.map((_, i) => `dice_tumble_${i}`) : OLD_TUMBLE;
    const frame = (n: number): void => this.face(frames[Math.floor(n) % frames.length] ?? 'dice3d_normal');
    const R = L.roll;
    if (prefersReducedMotion()) {
      this.k = 1;
      await this.tweener.run(R.calmTumble, (u) => {
        frame((u * R.calmTumble) / R.frameFrom);
        this.pose();
      });
    } else {
      await this.flight(mine, frame, startK, art.length === 0);
    }
    if (mine !== this.token) return;
    this.face(this.faceId(value));
    this.k = 1;
    onImpact();
    this.pop.pop(value, mood === 'six' ? L.pop.six : mood === 'one' ? L.pop.one : L.pop.plain, chip);
    await this.settle(mine, mood);
  }

  /** Up with a streak, a rattling hang that slows, then down hard. */
  private async flight(mine: number, frame: (n: number) => void, startK: number, spin: boolean): Promise<void> {
    const R = L.roll;
    await this.tweener.run(R.launch, (u) => {
      if (mine !== this.token) return;
      const e = easeOut(u);
      this.at.lift = R.rise * e;
      this.k = startK + (R.launchScale - startK) * e;
      frame((u * R.launch) / R.frameFrom);
      this.pose();
    });
    const launched = R.launch / R.frameFrom;
    // Frames advance with a frame time growing linearly from frameFrom to frameTo: n(u) is its integral.
    const span = R.frameTo - R.frameFrom;
    await this.tweener.run(R.tumble, (u) => {
      if (mine !== this.token) return;
      const fade = 1 - u;
      this.at.lift = R.rise * (1 - (1 - R.hang) * u * u);
      this.at.x0 = R.sway * Math.sin(u * Math.PI * 3) * fade;
      this.at.tilt = spin ? u * TAU : R.tilt * Math.sin(u * Math.PI * 4) * fade;
      frame(launched + (R.tumble / span) * Math.log((R.frameFrom + span * u) / R.frameFrom));
      this.pose();
    });
    await this.tweener.run(R.slam, (u) => {
      if (mine !== this.token) return;
      this.at.lift = R.rise * R.hang * (1 - u);
      this.k = R.launchScale - (R.launchScale - 1) * u;
      this.at.x0 *= 1 - u;
      this.at.tilt *= 1 - u;
      this.pose();
    }, easeIn);
  }

  /** Squash on impact and spring back; a one sags and tips, a six swells once. */
  private async settle(mine: number, mood: DieMood): Promise<void> {
    const R = L.roll;
    const calm = prefersReducedMotion();
    this.at.x0 = 0;
    this.at.lift = 0;
    this.at.tilt = 0;
    this.setMood(mood);
    const one = L.mood.one;
    await this.tweener.run(R.settle, (u) => {
      if (mine !== this.token) return;
      const spring = calm ? 0 : (1 - u) * (1 - u) * Math.cos(u * Math.PI * 3);
      this.at.sx = 1 + (R.squashX - 1) * spring;
      this.at.sy = 1 + (R.squashY - 1) * spring;
      if (mood === 'six' && !calm) this.k = 1 + (L.mood.six.punch - 1) * arc(u);
      if (mood === 'one') {
        this.at.droop = one.droop * u;
        this.at.sy *= 1 - (1 - one.sag) * u;
        this.at.tilt = calm ? 0 : one.tilt * easeOut(u);
      }
      this.pose();
    });
    if (mine !== this.token) return;
    this.k = 1;
    this.pose();
    if (mood === 'one' && !calm) {
      const puff = pickArt('dieLowFizzle');
      if (puff) void this.fx.playArt(puff, one.puffSide, -one.puffLift);
    }
  }

  /** A nudge changed the pending roll: the new face slides in from the side the push came from. */
  async nudge(value: number, mood: DieMood, dir: number): Promise<void> {
    this.reset(1);
    const mine = this.token;
    this.face(this.faceId(value));
    this.setMood(mood);
    this.pose();
    if (prefersReducedMotion()) return;
    await this.tweener.run(NUDGE.slide.duration, (v) => {
      if (mine !== this.token) return;
      this.at.x0 = -dir * NUDGE.slide.distance * (1 - v);
      this.alpha = v;
      this.pose();
    }, easeOut);
    this.at.x0 = 0;
    this.alpha = 1;
    this.pose();
  }

  update(deltaMs: number): void {
    this.aura.update(deltaMs);
    this.six.update(deltaMs);
    if (!this.idle || !this.visible || prefersReducedMotion()) return;
    this.clock += deltaMs;
    const b = L.idle.beg;
    this.begClock += deltaMs;
    const begging = this.begClock >= b.every;
    const u = begging ? Math.min(1, (this.begClock - b.every) / b.time) : 0;
    const bob = L.idle.bob.height * (0.5 + 0.5 * Math.sin((this.clock / L.idle.bob.period) * TAU));
    this.at.lift = b.hop * arc(u);
    this.at.tilt = b.wiggle * Math.sin(u * Math.PI * 2 * b.wiggles) * (1 - u);
    // A crouch before the hop and a little squash as it lands.
    const squash = begging ? b.squash * Math.sin(u * TAU) * (1 - u) : 0;
    this.at.sx = 1 + squash;
    this.at.sy = 1 - squash;
    this.begOut = begging ? arc(u) : 0;
    this.onBeg(this.begOut);
    if (u >= 1) this.begClock = 0;
    this.pose(bob);
  }

  /** Nothing left over: a new run, a loaded save or a scene change. */
  clearAll(): void {
    this.setIdle(false);
    this.pop.clear();
    this.ready();
  }
}


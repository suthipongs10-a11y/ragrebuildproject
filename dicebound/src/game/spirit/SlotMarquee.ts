import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion } from '../anim/tuning';
import { SPIRIT_TUNING } from '../anim/spiritTuning';
import { tileCenter } from '../layout';

const M = SPIRIT_TUNING.marquee;
const WHITE = 0xffffff;

/**
 * The slot line paying out: every tile lamp flashes on, comets of coloured light chase round the ring while the bulbs
 * on the board frame run like a theatre marquee, then everything blinks and fades. Board-local; all shapes are built
 * once in white and only tinted and faded per frame. Reduced motion: one soft steady wash, no chase and no blinking.
 */
export class SlotMarquee extends Container {
  private readonly lamps: Graphics[] = [];
  private readonly bulbs: Graphics[] = [];
  private clock = 0;
  private level: (typeof M.levels)[number] | null = null;
  private palette: readonly number[] = SPIRIT_TUNING.rainbow;
  private ticked = 0;

  constructor(
    private readonly tileHalf: number,
    private readonly boardSize: number,
    /** A sound at a playback rate (the chase ticks up its first lap). */
    private readonly cue: (id: string, rate?: number) => void,
  ) {
    super();
    this.eventMode = 'none';
    this.visible = false;
    this.buildBulbs();
  }

  private buildLamps(length: number): void {
    const half = this.tileHalf + M.tilePad;
    for (let i = this.lamps.length; i < length; i++) {
      const { x, y } = tileCenter(i, this.boardSize);
      const lamp = new Graphics()
        .roundRect(-half, -half, half * 2, half * 2, M.tileRadius)
        .stroke({ width: M.tileHalo * 2, color: WHITE, alpha: M.tileHaloAlpha })
        .roundRect(-half, -half, half * 2, half * 2, M.tileRadius)
        .fill({ color: WHITE, alpha: M.tileFill })
        .stroke({ width: M.tileLine, color: WHITE });
      lamp.blendMode = 'add';
      lamp.position.set(x, y);
      this.lamps.push(lamp);
      this.addChildAt(lamp, 0);
    }
  }

  /** Bulbs evenly spaced round the frame, clockwise from the top-left corner like the ring. */
  private buildBulbs(): void {
    const inset = M.bulbInset;
    const side = this.boardSize - inset * 2;
    for (let i = 0; i < M.bulbs; i++) {
      const along = (i / M.bulbs) * side * 4;
      const edge = Math.floor(along / side);
      const d = along - edge * side;
      const x = edge === 0 ? inset + d : edge === 1 ? inset + side : edge === 2 ? inset + side - d : inset;
      const y = edge === 0 ? inset : edge === 1 ? inset + d : edge === 2 ? inset + side : inset + side - d;
      const bulb = new Graphics().circle(0, 0, M.bulbGlow).fill({ color: WHITE, alpha: M.bulbGlowAlpha }).circle(0, 0, M.bulbCore).fill(WHITE);
      bulb.blendMode = 'add';
      bulb.position.set(x, y);
      this.bulbs.push(bulb);
      this.addChild(bulb);
    }
  }

  /** Starts the show for a fanfare of `intensity` (2 triple / straight, 3 jackpot) on a ring of `length` tiles. */
  play(intensity: number, length: number): void {
    const level = M.levels[intensity];
    if (!level) return;
    this.buildLamps(length);
    this.level = level;
    this.palette = intensity >= 3 ? SPIRIT_TUNING.jackpotLamps : SPIRIT_TUNING.rainbow;
    this.clock = 0;
    this.ticked = 0;
    this.visible = true;
    this.update(0);
  }

  stop(): void {
    this.level = null;
    this.visible = false;
  }

  update(deltaMs: number): void {
    const level = this.level;
    if (!level || !this.visible) return;
    this.clock += deltaMs;
    const t = this.clock;
    if (t >= level.duration) return this.stop();
    const fade = Math.min(1, (level.duration - t) / M.fadeOut);
    if (prefersReducedMotion()) return this.drawCalm(Math.min(1, t / M.flashIn) * fade);
    const blinkFrom = level.duration - M.fadeOut - level.blinks * M.blinkTime * 2;
    const blinking = t >= blinkFrom && t < level.duration - M.fadeOut;
    const blinkOn = blinking && Math.floor((t - blinkFrom) / M.blinkTime) % 2 === 0;
    const flash = t < M.flashIn ? 1 - t / M.flashIn : 0;
    const length = this.lamps.length;
    const head = t / level.msPerTile;
    this.tick(head, length);
    this.lamps.forEach((lamp, i) => {
      let lit = 0;
      for (let c = 0; c < level.comets; c++) {
        const behind = (((head + (c * length) / level.comets - i) % length) + length) % length;
        if (behind < level.tail) lit = Math.max(lit, 1 - behind / level.tail);
      }
      if (blinking) lit = blinkOn ? 1 : M.blinkOff;
      lamp.alpha = level.alpha * fade * Math.max(lit, flash);
      // Colours travel with the comets: each lamp shows the hue of the comet that passed it last.
      lamp.tint = this.palette[Math.floor(head - i + length * 4) % this.palette.length] ?? WHITE;
    });
    const step = Math.floor(t / level.bulbStep);
    this.bulbs.forEach((bulb, i) => {
      const on = blinking ? blinkOn : (i + step) % M.pattern === 0;
      bulb.alpha = fade * (on ? 1 : M.bulbOff + flash);
      bulb.tint = this.palette[(i + step) % this.palette.length] ?? WHITE;
    });
  }

  /** A rising tick each time a comet head reaches a new tile, for the first lap only. */
  private tick(head: number, length: number): void {
    const reached = Math.floor(head);
    if (reached <= this.ticked || reached > length) return;
    this.ticked = reached;
    if (reached % M.tick.every === 0) this.cue(M.tick.sound, Math.min(M.tick.max, M.tick.from + M.tick.step * reached));
  }

  private drawCalm(alpha: number): void {
    const color = this.palette[0] ?? WHITE;
    for (const lamp of this.lamps) {
      lamp.alpha = M.calmAlpha * alpha;
      lamp.tint = color;
    }
    for (const bulb of this.bulbs) {
      bulb.alpha = alpha;
      bulb.tint = color;
    }
  }
}

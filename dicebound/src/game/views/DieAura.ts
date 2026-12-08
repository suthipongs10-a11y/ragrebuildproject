import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { pickArt, pingPong } from '../anim/livingBoardArt';
import { prefersReducedMotion, TUNING } from '../anim/tuning';

const TAU = Math.PI * 2;
const I = TUNING.living.idle;
/** Glyph kinds drawn round the rune circle, in turn. */
const GLYPHS = 4;
const HEX = 6;

/** A four-point sparkle, white so a tint colours it. */
function sparkle(size: number): Graphics {
  const s = size;
  const w = s * 0.28;
  return new Graphics().poly([0, -s, w, -w, s, 0, w, w, 0, s, -w, w, -s, 0, -w, -w]).fill(0xffffff).circle(0, 0, s * 0.3).fill(0xffffff);
}

/** The procedural rune circle: two rings, a ring of ticks, small glyphs and a faint six-point star, drawn once. */
function runeCircle(): Graphics {
  const { radius, inner, line, ticks, tick, glyphs, glyph, star, starAlpha } = I.rune;
  const g = new Graphics();
  g.circle(0, 0, radius).stroke({ width: line, color: 0xffffff });
  g.circle(0, 0, inner).stroke({ width: line * 0.7, color: 0xffffff });
  g.circle(0, 0, radius + line * 3).stroke({ width: line * 0.5, color: 0xffffff, alpha: 0.5 });
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * TAU;
    const long = i % (ticks / glyphs) === 0 ? 1.8 : 1;
    g.moveTo(Math.cos(a) * (radius - tick * long), Math.sin(a) * (radius - tick * long)).lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  g.stroke({ width: line * 0.6, color: 0xffffff, alpha: 0.8 });
  const mid = (radius + inner) / 2;
  for (let i = 0; i < glyphs; i++) {
    const a = ((i + 0.5) / glyphs) * TAU;
    const x = Math.cos(a) * mid;
    const y = Math.sin(a) * mid;
    const kind = i % GLYPHS;
    if (kind === 0) g.poly([x, y - glyph, x + glyph * 0.7, y, x, y + glyph, x - glyph * 0.7, y]).stroke({ width: line * 0.7, color: 0xffffff });
    else if (kind === 1) g.circle(x, y, glyph * 0.6).stroke({ width: line * 0.7, color: 0xffffff }).circle(x, y, glyph * 0.18).fill(0xffffff);
    else if (kind === 2) g.poly([x, y - glyph * 0.8, x + glyph * 0.75, y + glyph * 0.6, x - glyph * 0.75, y + glyph * 0.6]).stroke({ width: line * 0.7, color: 0xffffff });
    else g.moveTo(x - glyph * 0.7, y).lineTo(x + glyph * 0.7, y).moveTo(x, y - glyph * 0.8).lineTo(x, y + glyph * 0.8).stroke({ width: line * 0.7, color: 0xffffff });
  }
  // Two triangles make the star; its points touch the inner ring.
  for (const turn of [0, Math.PI / 3]) {
    const pts: number[] = [];
    for (let k = 0; k < 3; k++) {
      const a = turn - Math.PI / 2 + (k / 3) * TAU;
      pts.push(Math.cos(a) * (inner - star), Math.sin(a) * (inner - star));
    }
    g.poly(pts).stroke({ width: line * 0.6, color: 0xffffff, alpha: starAlpha / I.rune.alpha });
  }
  g.circle(0, 0, (inner - star) * Math.cos(Math.PI / HEX) * 0.62).stroke({ width: line * 0.5, color: 0xffffff, alpha: starAlpha / I.rune.alpha });
  return g;
}

interface Mote {
  back: Graphics;
  front: Graphics;
  phase: number;
  tilt: number;
}

/**
 * What surrounds the die while it waits to be rolled: a slowly turning rune circle and a warm glow behind it, and
 * sparkle motes orbiting it (passing behind it on the far side). Everything is built once; each frame only moves it.
 * `back` goes under the die, `front` over it. Reduced motion keeps the circle and glow still and drops the motes.
 */
export class DieAura {
  readonly back = new Container();
  readonly front = new Container();
  private readonly rune: Container;
  private readonly glow = new Container();
  private readonly motes: Mote[] = [];
  private readonly moteLoop = new Sprite();
  private moteFrames: Texture[] = [];
  private active = false;
  private level = 0;
  private clock = 0;

  constructor() {
    for (const layer of [this.back, this.front]) layer.eventMode = 'none';
    const { radius, bands, color } = I.glow;
    for (let i = bands; i >= 1; i--) this.glow.addChild(new Graphics().circle(0, 0, (radius * i) / bands).fill({ color, alpha: 1 / bands }));
    this.glow.blendMode = 'add';
    const art = pickArt('runeCircle');
    const first = art?.textures[0];
    if (art && first) {
      const sprite = new Sprite(first);
      sprite.anchor.set(0.5);
      sprite.scale.set(art.choice.size / first.width);
      this.rune = sprite;
    } else {
      this.rune = runeCircle();
      this.rune.tint = I.rune.color;
    }
    this.rune.blendMode = 'add';
    this.back.addChild(this.glow, this.rune);
    const loop = pickArt('dieIdleMotes');
    if (loop) {
      this.moteFrames = loop.textures;
      this.moteLoop.anchor.set(0.5);
      this.moteLoop.blendMode = 'add';
      this.moteLoop.texture = loop.textures[0] as Texture;
      this.moteLoop.scale.set(loop.choice.size / (loop.textures[0] as Texture).width);
      this.front.addChild(this.moteLoop);
    } else {
      const { count, colors, size } = I.motes;
      for (let i = 0; i < count; i++) {
        const tint = colors[i % colors.length] ?? 0xffffff;
        const scale = 0.7 + ((i * 37) % 10) / 20;
        const back = sparkle(size * scale);
        const front = sparkle(size * scale);
        back.tint = tint;
        front.tint = tint;
        back.blendMode = 'add';
        front.blendMode = 'add';
        this.back.addChild(back);
        this.front.addChild(front);
        this.motes.push({ back, front, phase: i / count, tilt: ((i % 3) - 1) * 0.18 });
      }
    }
    this.setActive(false);
  }

  /** On fades the aura in; off hides it at once (a roll has started). */
  setActive(on: boolean): void {
    if (on === this.active) return;
    this.active = on;
    if (!on) {
      this.level = 0;
      this.back.visible = false;
      this.front.visible = false;
    }
  }

  update(deltaMs: number): void {
    if (!this.active) return;
    const calm = prefersReducedMotion();
    this.clock += deltaMs;
    this.level = Math.min(1, this.level + deltaMs / I.fadeIn);
    this.back.visible = true;
    this.front.visible = !calm;
    const wave = 0.5 + 0.5 * Math.sin((this.clock / I.glow.period) * TAU);
    this.glow.alpha = this.level * I.glow.alpha * (calm ? I.glow.calm : 1 - I.glow.pulse * wave);
    this.rune.alpha = this.level * I.rune.alpha;
    if (!calm) this.rune.rotation = ((this.clock / 1000) * I.rune.spin) % TAU;
    if (calm) return;
    if (this.moteFrames.length > 0) {
      this.moteLoop.texture = this.moteFrames[pingPong(Math.floor(this.clock / TUNING.fx.loopFrame), this.moteFrames.length)] as Texture;
      this.moteLoop.alpha = this.level;
      return;
    }
    this.placeMotes();
  }

  private placeMotes(): void {
    const { rx, ry, centerY, period, twinkle, alpha, backAlpha } = I.motes;
    for (const mote of this.motes) {
      const a = (this.clock / period + mote.phase) * TAU;
      const x = Math.cos(a) * rx;
      const y = centerY + Math.sin(a) * ry + x * mote.tilt;
      // The near half of the orbit passes in front of the die, the far half behind it.
      const near = Math.sin(a) > 0;
      const shine = 0.55 + 0.45 * Math.sin((this.clock / twinkle) * TAU + mote.phase * TAU * 3);
      const lit = this.level * shine * (near ? alpha : backAlpha);
      mote.front.visible = near;
      mote.back.visible = !near;
      const g = near ? mote.front : mote.back;
      g.position.set(x, y);
      g.alpha = lit;
      g.scale.set(near ? 1 : 0.75);
      g.rotation = a * 0.5;
    }
  }
}

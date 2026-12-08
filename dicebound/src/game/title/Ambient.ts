import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { TITLE_ART } from '../anim/titleArt';
import { TITLE } from '../anim/titleTuning';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { drawDie, titleTexture } from './draw';

const wrap = (v: number, size: number): number => ((v % size) + size) % size;
const frac = (v: number): number => v - Math.floor(v);
const MS = 1000;
/** Spreads motes and clouds without a random source: golden-ratio steps. */
const GOLDEN = 0.618034;
const COLUMNS = 3;
/** Faces advance by this many per half turn, so the sequence looks shuffled. */
const FACE_STEP = 5;

interface Cloud { node: Container; lane: number; x0: number; y: number; width: number }
interface Die { node: Container; faces: Container[]; spec: (typeof TITLE.dice)[number]; face: number; solid: Sprite | null }

/** The 3D die textures (poses by top number, then the turn frames), or null unless every one is in the atlas. */
function solidDieArt(): { poses: Texture[]; tumble: Texture[] } | null {
  const poses = TITLE_ART.dice3d.poses.map(titleTexture);
  const tumble = TITLE_ART.dice3d.tumble.map(titleTexture);
  if (poses.some((p) => !p) || tumble.some((p) => !p)) return null;
  return { poses: poses as Texture[], tumble: tumble as Texture[] };
}
interface Mote { node: Sprite; x0: number; y0: number; rise: number; sway: number; ember: boolean; seed: number }

/** Clouds that drift over the map at their own speed, dice tumbling gently through the frame, and faint dust and ember motes. */
export class Ambient extends Container {
  private readonly cloudLayer = new Container();
  private readonly diceLayer = new Container();
  private readonly moteLayer = new Container();
  private readonly clouds: Cloud[] = [];
  private readonly dice: Die[] = [];
  private readonly motes: Mote[] = [];
  private parallax = 0;

  constructor() {
    super();
    this.buildClouds();
    this.buildDice();
    this.buildMotes();
    this.addChild(this.cloudLayer, this.diceLayer, this.moteLayer);
  }

  private buildClouds(): void {
    const c = TITLE.clouds;
    for (let i = 0; i < c.count; i++) {
      const lane = i % COLUMNS;
      const width = c.fallbackW * (c.scale[lane] ?? 1);
      const real = titleTexture(TITLE_ART.clouds[lane] ?? '');
      let node: Container;
      if (real) {
        const sprite = new Sprite(real);
        sprite.anchor.set(0.5);
        sprite.scale.set(width / real.width);
        node = sprite;
      } else {
        node = this.drawCloud(width, c.fallbackH * (c.scale[lane] ?? 1), i);
      }
      node.alpha = c.alpha[lane] ?? c.fallbackAlpha;
      const cloud = { node, lane, x0: frac(i * GOLDEN) * DESIGN_WIDTH, y: (c.bandY[0] + frac(i * GOLDEN * 2 + 0.2) * (c.bandY[1] - c.bandY[0])) * DESIGN_HEIGHT, width };
      this.clouds.push(cloud);
      this.cloudLayer.addChild(node);
    }
  }

  /** A soft cloud out of stacked low-alpha ellipses: three lobes, four layers each. */
  private drawCloud(w: number, h: number, seed: number): Graphics {
    const g = new Graphics();
    const lobes = [[-0.22, 0.05, 0.5], [0.1, -0.08, 0.62], [0.28, 0.06, 0.42]] as const;
    for (const [ox, oy, size] of lobes) {
      for (let layer = 4; layer >= 1; layer--) {
        const k = (layer / 4) * size * (1 + 0.1 * Math.sin(seed));
        g.ellipse(ox * w, oy * h, (w / 2) * k * 1.4, (h / 2) * k * 1.4).fill({ color: TITLE.clouds.fallbackColor, alpha: TITLE.clouds.fallbackAlpha * 6 });
      }
    }
    return g;
  }

  private solidArt: { poses: Texture[]; tumble: Texture[] } | null = null;

  private buildDice(): void {
    this.solidArt = solidDieArt();
    for (const [i, spec] of TITLE.dice.entries()) {
      const node = new Container();
      if (this.solidArt) {
        const first = this.solidArt.poses[0] as Texture;
        const solid = new Sprite(first);
        solid.anchor.set(0.5);
        solid.scale.set(spec.size / (first.width * TITLE.die3d.cubeFill));
        node.addChild(solid);
        node.alpha = spec.alpha;
        this.dice.push({ node, faces: [], spec, face: i, solid });
        this.diceLayer.addChild(node);
        continue;
      }
      const faces = TITLE_ART.dice.map((id, n) => {
        const real = titleTexture(id);
        let face: Container;
        if (real) {
          const sprite = new Sprite(real);
          sprite.anchor.set(0.5);
          sprite.scale.set(spec.size / real.width);
          face = sprite;
        } else face = drawDie(n + 1, spec.size);
        face.visible = false;
        node.addChild(face);
        return face;
      });
      node.alpha = spec.alpha;
      this.dice.push({ node, faces, spec, face: i, solid: null });
      this.diceLayer.addChild(node);
    }
  }

  private buildMotes(): void {
    const m = TITLE.motes;
    for (let i = 0; i < m.dust + m.ember; i++) {
      const ember = i >= m.dust;
      const node = new Sprite(Texture.WHITE);
      const size = ember ? m.emberSize : m.dustSize;
      node.width = node.height = size;
      node.anchor.set(0.5);
      node.tint = ember ? m.emberColor : m.dustColor;
      if (ember) node.blendMode = 'add';
      const low = m.rise[0] ?? 0;
      const high = m.rise[1] ?? low;
      this.motes.push({ node, x0: frac(i * GOLDEN + 0.13) * DESIGN_WIDTH, y0: frac(i * GOLDEN * 3 + 0.4) * DESIGN_HEIGHT, rise: low + frac(i * GOLDEN * 5) * (high - low), sway: m.sway * (0.5 + frac(i * GOLDEN * 7)), ember, seed: i });
      this.moteLayer.addChild(node);
    }
  }

  /** `dx` is how far the map moved this frame; clouds follow a fraction of it for parallax. */
  update(timeMs: number, dx: number, reduced: boolean): void {
    const t = reduced ? 0 : timeMs / MS;
    this.parallax += reduced ? 0 : dx * TITLE.clouds.parallax;
    for (const cloud of this.clouds) {
      const span = DESIGN_WIDTH + cloud.width * 2;
      const speed = TITLE.clouds.speed[cloud.lane] ?? 0;
      cloud.node.position.set(wrap(cloud.x0 + speed * t + this.parallax, span) - cloud.width, cloud.y);
    }
    this.diceLayer.visible = !reduced;
    this.moteLayer.visible = !reduced;
    if (reduced) return;
    for (const die of this.dice) this.updateDie(die, t);
    for (const mote of this.motes) this.updateMote(mote, t);
  }

  private updateDie(die: Die, t: number): void {
    const s = die.spec;
    const span = DESIGN_WIDTH + s.size * 2;
    const spanY = DESIGN_HEIGHT + s.size * 2;
    die.node.position.set(wrap(s.x * DESIGN_WIDTH + s.vx * t, span) - s.size, wrap(s.y * DESIGN_HEIGHT + s.vy * t, spanY) - s.size + Math.sin(t * 0.9 + s.phase) * TITLE.dieBob);
    if (die.solid && this.solidArt) {
      this.turnSolidDie(die, die.solid, this.solidArt, t);
      return;
    }
    const a = Math.PI * 2 * TITLE.dieFlipHz * t + s.phase;
    // The die turns about its horizontal axis: squash to a sliver, swap the face there, and open again.
    const side = Math.floor((a - Math.PI / 2) / Math.PI);
    const face = wrap(side * FACE_STEP + Math.round(s.phase * 3), TITLE_ART.dice.length);
    if (face !== die.face || !die.faces[face]?.visible) {
      die.face = face;
      die.faces.forEach((f, n) => (f.visible = n === face));
    }
    die.node.scale.set(1, Math.max(0.08, Math.abs(Math.cos(a))));
    die.node.rotation = Math.sin(t * Math.abs(s.spin) + s.phase) * 0.5 * Math.sign(s.spin);
  }

  /** A solid die rests showing one number on top, then plays the turn frames with a little swell and lands on the next number. */
  private turnSolidDie(die: Die, sprite: Sprite, art: { poses: Texture[]; tumble: Texture[] }, t: number): void {
    const cfg = TITLE.die3d;
    const s = die.spec;
    const tumbleS = art.tumble.length / cfg.tumbleFps;
    const period = cfg.restS + tumbleS;
    // Each die runs on its own clock so they never turn together.
    const local = t + s.phase * period;
    const cycle = Math.floor(local / period);
    const within = local - cycle * period;
    const sway = Math.sin(t * Math.abs(s.spin) + s.phase) * cfg.sway * Math.sign(s.spin);
    let swell = 1;
    if (within < cfg.restS) {
      sprite.texture = art.poses[wrap(cycle * FACE_STEP + Math.round(s.phase * 3), art.poses.length)] as Texture;
    } else {
      const progress = (within - cfg.restS) / tumbleS;
      sprite.texture = art.tumble[Math.min(art.tumble.length - 1, Math.floor(progress * art.tumble.length))] as Texture;
      swell = 1 + cfg.hop * Math.sin(Math.PI * progress);
    }
    die.node.scale.set(swell);
    die.node.rotation = sway;
  }

  private updateMote(mote: Mote, t: number): void {
    mote.node.position.set(mote.x0 + Math.sin(t * 0.5 + mote.seed) * mote.sway, wrap(mote.y0 - mote.rise * t, DESIGN_HEIGHT));
    const twinkle = 0.55 + 0.45 * Math.sin(t * 1.3 + mote.seed * 2.1);
    mote.node.alpha = (mote.ember ? TITLE.motes.emberAlpha : TITLE.motes.dustAlpha) * twinkle;
  }
}

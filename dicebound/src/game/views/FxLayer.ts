import { Container, Sprite, Text, type Texture } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { TEXT } from '../layout';
import { FONT_FAMILY, UI_COLOR } from '../theme';
import type { PickedArt } from '../anim/livingBoardArt';

const WHITE = 0xffffff;
const BIG_STROKE = 8;

/** One-shot effects and floating numbers. Sprites and texts are pooled, never created per hit. */
export class FxLayer extends Container {
  private readonly spritePool: Sprite[] = [];
  private readonly textPool: Text[] = [];
  private readonly sequences = new Map<string, Texture[]>();

  constructor(
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
  ) {
    super();
    this.eventMode = 'none';
  }

  /** Plays a numbered effect (`fx_slash_0..n`) once at a point. Black-backed art is added to the scene; `tint` colours it; `frameMs` is one frame's time. */
  play(prefix: string, x: number, y: number, scale = 1, tint: number = WHITE, frameMs: number = TUNING.fx.frame): Promise<void> {
    let frames = this.sequences.get(prefix);
    if (!frames) {
      frames = this.assets.sequence(prefix);
      this.sequences.set(prefix, frames);
    }
    return this.playFrames(frames, x, y, scale, tint, frameMs);
  }

  /** Plays one choice of a living-board art slot `size` wide, its middle `lift` above (x, y). */
  playArt(art: PickedArt, x: number, y: number, sizeScale = 1): Promise<void> {
    const { choice, textures } = art;
    const first = textures[0];
    if (!first) return Promise.resolve();
    const scale = (choice.size * sizeScale) / first.width;
    return this.playFrames(textures, x, y - (choice.lift ?? 0) * sizeScale, scale, choice.tint ?? WHITE, choice.frameMs ?? TUNING.living.land.frameMs, art.blend);
  }

  /** Plays the given frames once from a pooled sprite (added to the scene unless `blend` says the art is keyed). */
  playFrames(frames: readonly Texture[], x: number, y: number, scale = 1, tint: number = WHITE, frameMs: number = TUNING.fx.frame, blend: 'normal' | 'add' = 'add'): Promise<void> {
    if (frames.length === 0) return Promise.resolve();
    const sprite = this.spritePool.pop() ?? new Sprite();
    sprite.anchor.set(0.5);
    sprite.blendMode = blend;
    sprite.position.set(x, y);
    sprite.scale.set(scale);
    sprite.alpha = 1;
    sprite.tint = tint;
    const sequence = frames;
    sprite.texture = sequence[0] as Texture;
    this.addChild(sprite);
    return this.tweener
      .run(sequence.length * frameMs, (t) => {
        sprite.texture = sequence[Math.min(sequence.length - 1, Math.floor(t * sequence.length))] as Texture;
      })
      .then(() => {
        this.removeChild(sprite);
        this.spritePool.push(sprite);
      });
  }

  /** A number or short word that rises and fades. `pop` makes it slam in big and settle (board rewards). */
  float(text: string, x: number, y: number, color: number = UI_COLOR.damage, size: number = TEXT.damage, pop = false): void {
    const node =
      this.textPool.pop() ??
      new Text({ text: '', style: { fontFamily: FONT_FAMILY, fontWeight: '900', fontSize: size, fill: color, stroke: { color: UI_COLOR.black, width: 5 } } });
    const big = TUNING.landing.float;
    node.text = text;
    node.style.fill = color;
    node.style.fontSize = size;
    node.style.stroke = { color: UI_COLOR.black, width: pop ? Math.max(5, size / BIG_STROKE) : 5 };
    node.anchor.set(0.5);
    node.position.set(x, y);
    node.alpha = 1;
    node.scale.set(pop ? big.startScale : 1);
    this.addChild(node);
    const rise = pop ? big.rise : TUNING.floatText.rise;
    void this.tweener
      .run(
        pop ? big.duration : TUNING.floatText.duration,
        (t) => {
          node.y = y - rise * t;
          node.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
          if (pop) node.scale.set(t < big.pop ? big.startScale + (big.overshoot - big.startScale) * easeOut(t / big.pop) : Math.max(1, big.overshoot - ((t - big.pop) / big.pop) * (big.overshoot - 1)));
        },
        easeOut,
      )
      .then(() => {
        this.removeChild(node);
        node.scale.set(1);
        this.textPool.push(node);
      });
  }
}

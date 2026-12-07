import { Container, Sprite, type Texture } from 'pixi.js';
import { arc, easeIn, type Tweener } from '../anim/tween';
import { SPIRIT_TUNING } from '../anim/spiritTuning';

const C = SPIRIT_TUNING.coins;
/** Golden angle: spreads the coins round the burst without a random source. */
const SPREAD = 2.399963;

/** Coins that burst from a point and arc into the gold counter, one by one with a rising clink. Sprites are pooled. */
export class CoinFlight extends Container {
  private readonly pool: Sprite[] = [];

  constructor(
    private readonly coin: Texture,
    private readonly tweener: Tweener,
    private readonly cue: (id: string, rate?: number) => void,
  ) {
    super();
    this.eventMode = 'none';
  }

  /** `count` coins from (x, y) to the counter; resolves when the last one lands. */
  async fly(x: number, y: number, count: number = C.count): Promise<void> {
    const flights: Promise<void>[] = [];
    for (let i = 0; i < count; i++) flights.push(this.one(i, x, y));
    await Promise.all(flights);
  }

  private async one(i: number, x: number, y: number): Promise<void> {
    await this.tweener.wait(i * C.stagger);
    const sprite = this.pool.pop() ?? new Sprite(this.coin);
    sprite.anchor.set(0.5);
    sprite.width = C.size;
    sprite.height = C.size;
    sprite.alpha = 1;
    this.addChild(sprite);
    const angle = i * SPREAD;
    const fromX = x + Math.cos(angle) * C.spread * ((i % C.rings) / C.rings + C.ringFrom);
    const fromY = y + Math.sin(angle) * C.spread * C.flatten;
    const { x: toX, y: toY } = C.target;
    await this.tweener.run(C.flight, (v) => {
      sprite.position.set(fromX + (toX - fromX) * v, fromY + (toY - fromY) * v - C.arc * arc(v));
      sprite.scale.set((C.size / this.coin.width) * (1 - C.shrink * v));
    }, easeIn);
    this.removeChild(sprite);
    this.pool.push(sprite);
    if (i % C.every === 0) this.cue(C.sound, C.rateFrom + C.rateStep * (i / C.every));
  }
}

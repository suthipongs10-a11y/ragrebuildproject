import { PIXEL_LAB } from '../anim/pixelLabTuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import type { Arena } from './Arena';
import type { PixelFighter } from './PixelFighter';

/**
 * The scripted "option A" duel, looping forever: the knight runs in to a wolf, slashes, takes a bite back, finishes it
 * (death frames + poof), runs back to its slot, and a fresh wolf trots in. View-only: nothing here comes from the sim.
 */
export class Duel {
  /** What the duel is doing (read by screenshot automation). */
  phase = 'start';
  private target = 0;

  constructor(
    private readonly arena: Arena,
    private readonly tweener: Tweener,
  ) {}

  async run(): Promise<void> {
    for (;;) {
      await this.round(this.arena.wolves[this.target] as PixelFighter, this.target);
      this.target = (this.target + 1) % this.arena.wolves.length;
    }
  }

  private wait(ms: number): Promise<void> {
    return this.tweener.wait(ms);
  }

  private async round(wolf: PixelFighter, slot: number): Promise<void> {
    const { arena } = this;
    const d = PIXEL_LAB.duel;
    const knight = arena.knight;
    this.phase = 'rest';
    await this.wait(d.rest);

    this.phase = 'run-in';
    await arena.runTo(knight, wolf.x - d.reach, wolf.y + 1);
    await this.wait(d.beat / 2);

    for (let hit = 1; hit <= d.wolfHits; hit++) {
      const fatal = hit === d.wolfHits;
      this.phase = fatal ? 'finisher' : 'slash';
      let landed: Promise<void> = Promise.resolve();
      await knight.play('attack', () => {
        this.phase = fatal ? 'kill-hit' : 'slash-hit';
        landed = arena.hit(wolf, d.slash, d.damage.knight, fatal);
      });
      knight.loop('idle');
      if (fatal) break;
      await landed;
      await this.wait(d.beat);
      this.phase = 'bite';
      await this.bite(wolf, knight);
      await this.wait(d.beat);
    }

    this.phase = 'run-back';
    await this.wait(d.beat);
    await arena.runTo(knight, arena.home.x, arena.home.y);
    this.phase = 'respawn';
    await this.respawn(wolf, slot);
  }

  /** The wolf springs at the knight (lunge out with its bite frames), lands the bite, and hops back. */
  private async bite(wolf: PixelFighter, knight: PixelFighter): Promise<void> {
    const d = PIXEL_LAB.duel;
    const x0 = wolf.x;
    const out = this.tweener.run(d.lunge.out, (t) => {
      wolf.x = x0 - d.lunge.distance * t;
    }, easeIn);
    let landed: Promise<void> = Promise.resolve();
    const attack = wolf.play('attack', () => {
      this.phase = 'bite-hit';
      landed = this.arena.hit(knight, d.bite, d.damage.wolf, false);
    });
    await out;
    await attack;
    wolf.loop('idle');
    await this.tweener.run(d.lunge.back, (t) => {
      wolf.x = x0 - d.lunge.distance * (1 - t);
    }, easeOut);
    await landed;
  }

  private async respawn(wolf: PixelFighter, slot: number): Promise<void> {
    const home = this.arena.wolfHomes[slot];
    if (!home) return;
    wolf.alpha = 1;
    wolf.visible = true;
    wolf.position.set(home.x + PIXEL_LAB.duel.enterFrom, home.y);
    await this.arena.runTo(wolf, home.x, home.y);
  }
}

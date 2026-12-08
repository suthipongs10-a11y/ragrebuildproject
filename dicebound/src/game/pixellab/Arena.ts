import { Container, Graphics, Sprite } from 'pixi.js';
import { PIXEL_LAB } from '../anim/pixelLabTuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { UI_COLOR } from '../theme';
import { enemySpot, teamSpot, type Spot } from '../views/formation';
import { FxLayer } from '../views/FxLayer';
import { PixelFighter } from './PixelFighter';
import type { PixelSheets } from './PixelSheets';

const ENEMY_SLOTS = 4;
const FRAME_LINE = 4;

/** Act 1 battle panel at game scale with the pixel knight on the left and sand wolves on the right. */
export class Arena extends Container {
  readonly world = new Container();
  readonly actors = new Container();
  readonly fx: FxLayer;
  readonly knight: PixelFighter;
  readonly wolves: PixelFighter[] = [];
  readonly home: Spot;
  readonly wolfHomes: Spot[] = [];
  /** Remaining freeze-frame (ms); the page stops animation clocks while it is above 0. */
  hitStop = 0;

  constructor(
    assets: GameAssets,
    sheets: PixelSheets,
    private readonly tweener: Tweener,
  ) {
    super();
    const { width, height } = PIXEL_LAB.arena;
    const bg = new Sprite(assets.image(PIXEL_LAB.backdrop));
    const scale = Math.max(width / bg.texture.width, height / bg.texture.height);
    bg.scale.set(scale);
    bg.position.set((width - bg.texture.width * scale) / 2, height - bg.texture.height * scale);
    this.fx = new FxLayer(assets, tweener);
    this.actors.sortableChildren = true;
    this.world.addChild(bg, this.actors, this.fx);
    const mask = new Graphics().rect(0, 0, width, height).fill(UI_COLOR.black);
    this.world.mask = mask;
    this.addChild(this.world, mask, new Graphics().rect(0, 0, width, height).stroke({ width: FRAME_LINE, color: UI_COLOR.panelLine }));

    const s = sheets.meta.scale;
    this.home = teamSpot(0, 1);
    this.knight = this.add(new PixelFighter(sheets, 'knight', s), this.home);
    for (let i = 0; i < PIXEL_LAB.wolves; i++) {
      const spot = enemySpot(i, false, ENEMY_SLOTS);
      this.wolfHomes.push(spot);
      const wolf = this.add(new PixelFighter(sheets, 'wolf', s), spot);
      // Out of step, so the pack does not breathe as one.
      wolf.update(i * 170);
      this.wolves.push(wolf);
    }
  }

  private add(f: PixelFighter, spot: Spot): PixelFighter {
    f.position.set(spot.x, spot.y);
    f.zIndex = spot.y;
    this.actors.addChild(f);
    return f;
  }

  /** Every fighter's animation clock. */
  update(dt: number): void {
    this.knight.update(dt);
    for (const w of this.wolves) if (w.visible) w.update(dt);
  }

  /** Moves a fighter to (x, y) at the run speed, playing its run loop; it faces the way it goes. */
  async runTo(f: PixelFighter, x: number, y: number): Promise<void> {
    const fromX = f.x;
    const fromY = f.y;
    const dist = Math.hypot(x - fromX, y - fromY);
    const ms = (dist / PIXEL_LAB.duel.runSpeed) * 1000;
    f.loop('run');
    if (f.char === 'knight') f.facing = x >= fromX ? 1 : -1;
    await this.tweener.run(ms, (t) => {
      f.position.set(fromX + (x - fromX) * t, fromY + (y - fromY) * t);
      f.zIndex = f.y;
    });
    f.facing = 1;
    f.loop('idle');
  }

  /** One blow lands on `target`: effect, white flash, freeze-frame, knockback, hurt frames and a damage number. */
  async hit(target: PixelFighter, fx: { fx: string; scale: number; lift: number }, damage: number, fatal: boolean): Promise<void> {
    const d = PIXEL_LAB.duel;
    void this.fx.play(fx.fx, target.x, target.y - fx.lift, fx.scale);
    this.fx.float(String(damage), target.x, target.y - d.float.lift, target.char === 'knight' ? UI_COLOR.warn : UI_COLOR.damage, d.float.damageSize);
    target.setFlash(true);
    this.hitStop = d.hitStop;
    this.shake();
    void this.tweener.wait(d.flash).then(() => target.setFlash(false));
    // Shoved away from the attacker: wolves stand on the right, the knight on the left.
    const away = target.char === 'wolf' ? 1 : -1;
    const x0 = target.x;
    const push = away * d.knockback.distance;
    void this.tweener
      .run(d.knockback.out, (t) => {
        target.x = x0 + push * t;
      }, easeOut)
      .then(() => this.tweener.run(d.knockback.back, (t) => {
        target.x = x0 + push * (1 - t);
      }));
    if (fatal) return this.die(target);
    await target.play('hurt');
    target.loop('idle');
  }

  private async die(target: PixelFighter): Promise<void> {
    const d = PIXEL_LAB.duel;
    await target.play('death');
    void this.fx.play(d.poof.fx, target.x, target.y - d.poof.lift, d.poof.scale);
    await this.tweener.wait(d.corpse);
    await this.tweener.run(d.fade, (t) => {
      target.alpha = 1 - t;
    }, easeOut);
    target.visible = false;
  }

  private shake(): void {
    const { amount, duration } = PIXEL_LAB.duel.shake;
    void this.tweener.run(duration, (t) => {
      this.world.x = Math.sin(t * Math.PI * 6) * amount * (1 - t);
    });
  }
}

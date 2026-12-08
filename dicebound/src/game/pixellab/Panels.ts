import { Container, Graphics, Sprite, Text } from 'pixi.js';
import { PIXEL_LAB } from '../anim/pixelLabTuning';
import type { GameAssets } from '../assets';
import { COLOR, FONT_FAMILY, UI_COLOR } from '../theme';
import { PixelFighter, type Look } from './PixelFighter';
import type { PixelSheets } from './PixelSheets';

const LABEL = { fontFamily: FONT_FAMILY, fontSize: 20, fontWeight: '700', fill: COLOR.cream, stroke: { color: UI_COLOR.black, width: 4 } } as const;
const CELL_BG = 0x1c1024;
const CELL_LINE = 0x45305a;

/**
 * Before/after strip: the current painterly knight t1 and sand_wolf at their in-game size (front rank, scale 1) next to
 * the pixel pair at x3, on the same Act 1 ground.
 */
export class ComparePanel extends Container {
  readonly fighters: PixelFighter[] = [];

  constructor(assets: GameAssets, sheets: PixelSheets) {
    super();
    const { width } = PIXEL_LAB.arena;
    const c = PIXEL_LAB.compare;
    const bg = new Sprite(assets.image(PIXEL_LAB.backdrop));
    const scale = width / bg.texture.width;
    bg.scale.set(scale);
    // Show the ground band the fighters stand on.
    bg.y = c.height - bg.texture.height * scale;
    const mask = new Graphics().rect(0, 0, width, c.height).fill(UI_COLOR.black);
    bg.mask = mask;
    this.addChild(bg, mask);
    const [pk, pw] = c.painterly;
    for (const [id, x] of [['char_knight_t1_idle', pk], ['mon_sand_wolf_idle', pw]] as const) {
      const s = new Sprite(assets.frame(id));
      s.anchor.set(0.5, 1);
      s.position.set(x, c.groundY);
      this.addChild(s);
    }
    const [xk, xw] = c.pixel;
    const knight = new PixelFighter(sheets, 'knight', sheets.meta.scale);
    knight.position.set(xk, c.groundY);
    const wolf = new PixelFighter(sheets, 'wolf', sheets.meta.scale);
    wolf.position.set(xw, c.groundY);
    this.fighters.push(knight, wolf);
    this.addChild(knight, wolf);
    this.caption('current (painterly, 256 px art at 1:1)', (pk + pw) / 2);
    this.caption(`pixel prototype (48 px frames at x${sheets.meta.scale})`, (xk + xw) / 2);
  }

  private caption(text: string, x: number): void {
    const t = new Text({ text, style: LABEL });
    t.anchor.set(0.5, 0);
    t.position.set(x, PIXEL_LAB.compare.labelY);
    this.addChild(t);
  }
}

/** Every animation of both characters on its own enlarged cell, each looping (one-shots replay after a pause). */
export class AnimViewer extends Container {
  readonly fighters: PixelFighter[] = [];
  private readonly oneShots: Array<{ f: PixelFighter; name: string; busy: boolean }> = [];

  constructor(sheets: PixelSheets) {
    super();
    const v = PIXEL_LAB.viewer;
    const cells: Array<['knight' | 'wolf', string]> = [];
    for (const char of ['knight', 'wolf'] as const) for (const name of Object.keys(sheets.meta[char].anims)) cells.push([char, name]);
    cells.forEach(([char, name], i) => {
      const x = (i % v.perRow) * v.cellW;
      const y = Math.floor(i / v.perRow) * v.cellH;
      this.addChild(new Graphics().rect(x + 2, y + 2, v.cellW - 4, v.cellH - 4).fill(CELL_BG).stroke({ width: 2, color: CELL_LINE }));
      const label = new Text({ text: `${char === 'wolf' ? 'sand_wolf' : 'knight'} · ${name}`, style: { ...LABEL, fontSize: 18 } });
      label.position.set(x + 12, y + v.labelY + 4);
      const f = new PixelFighter(sheets, char, v.scale);
      f.position.set(x + v.cellW / 2, y + v.footY);
      this.addChild(f, label);
      this.fighters.push(f);
      const anim = sheets.meta[char].anims[name];
      if (anim?.loop) f.loop(name);
      else this.oneShots.push({ f, name, busy: false });
    });
  }

  setKnightLook(look: Partial<Look>): void {
    for (const f of this.fighters) if (f.char === 'knight') f.setLook(look);
  }

  update(dt: number, wait: (ms: number) => Promise<void>): void {
    for (const f of this.fighters) f.update(dt);
    for (const shot of this.oneShots) {
      if (shot.busy) continue;
      shot.busy = true;
      void shot.f
        .play(shot.name)
        .then(() => wait(PIXEL_LAB.duel.rest))
        .then(() => {
          shot.busy = false;
        });
    }
  }
}

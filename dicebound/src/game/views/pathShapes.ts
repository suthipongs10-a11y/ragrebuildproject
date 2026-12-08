import { Container, Graphics, Sprite } from 'pixi.js';
import { emblemArtId, statusArtId } from '../anim/pathArt';
import { PATH_TUNING, type MarkName, type PathKey } from '../anim/pathTuning';
import { realFrame } from '../artStore';

const DARK = 0x14071c;
const WHITE = 0xffffff;
const RAYS = 8;
const SNOW_ARMS = 3;

type Glyph = PathKey | MarkName;

function flame(g: Graphics, r: number, color: number): void {
  const body = (k: number): void => {
    g.moveTo(0, -r * k).bezierCurveTo(r * 0.95 * k, -r * 0.25 * k, r * 0.8 * k, r * 0.95 * k, 0, r * 0.95 * k).bezierCurveTo(-r * 0.8 * k, r * 0.95 * k, -r * 0.95 * k, -r * 0.25 * k, 0, -r * k);
  };
  body(1);
  g.fill(color).stroke({ width: r * 0.14, color: DARK });
  body(0.5);
  g.fill({ color: WHITE, alpha: 0.75 });
}

function snow(g: Graphics, r: number, color: number): void {
  for (let i = 0; i < SNOW_ARMS; i++) {
    const a = (i / SNOW_ARMS) * Math.PI;
    g.moveTo(Math.cos(a) * -r, Math.sin(a) * -r).lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.stroke({ width: r * 0.5, color: DARK, cap: 'round' });
  for (let i = 0; i < SNOW_ARMS; i++) {
    const a = (i / SNOW_ARMS) * Math.PI;
    g.moveTo(Math.cos(a) * -r, Math.sin(a) * -r).lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.stroke({ width: r * 0.26, color, cap: 'round' });
  g.circle(0, 0, r * 0.28).fill(WHITE);
}

function bolt(g: Graphics, r: number, color: number): void {
  const pts = [-0.1, -1, 0.65, -1, 0.15, -0.1, 0.65, -0.1, -0.45, 1, -0.05, 0.12, -0.65, 0.12].map((v) => v * r);
  g.poly(pts).fill(color).stroke({ width: r * 0.14, color: DARK });
}

function lantern(g: Graphics, r: number, color: number): void {
  g.moveTo(-r * 0.4, -r * 0.7).arc(0, -r * 0.7, r * 0.4, Math.PI, 0).stroke({ width: r * 0.14, color: DARK });
  g.roundRect(-r * 0.55, -r * 0.7, r * 1.1, r * 0.22, r * 0.08).fill(DARK);
  g.roundRect(-r * 0.7, -r * 0.5, r * 1.4, r * 1.2, r * 0.3).fill(color).stroke({ width: r * 0.14, color: DARK });
  g.roundRect(-r * 0.55, r * 0.6, r * 1.1, r * 0.3, r * 0.08).fill(DARK);
  g.ellipse(0, r * 0.1, r * 0.26, r * 0.38).fill({ color: WHITE, alpha: 0.85 });
}

function sun(g: Graphics, r: number, color: number): void {
  for (let i = 0; i < RAYS; i++) {
    const a = (i / RAYS) * Math.PI * 2;
    const tip = (side: number): number[] => [Math.cos(a + side * 0.2) * r * 0.62, Math.sin(a + side * 0.2) * r * 0.62];
    g.poly([...tip(-1), Math.cos(a) * r, Math.sin(a) * r, ...tip(1)]).fill(color).stroke({ width: r * 0.1, color: DARK });
  }
  g.circle(0, 0, r * 0.55).fill(color).stroke({ width: r * 0.14, color: DARK });
  g.circle(0, 0, r * 0.28).fill({ color: WHITE, alpha: 0.8 });
}

function frozen(g: Graphics, r: number, color: number): void {
  const hex = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * Math.PI * 2 + Math.PI / 6) * r, Math.sin((i / 6) * Math.PI * 2 + Math.PI / 6) * r]).flat();
  g.poly(hex).fill(color).stroke({ width: r * 0.14, color: DARK });
  g.poly([-r * 0.35, -r * 0.5, r * 0.1, -r * 0.6, -r * 0.2, -r * 0.1]).fill({ color: WHITE, alpha: 0.8 });
}

function brand(g: Graphics, r: number, color: number): void {
  g.circle(0, 0, r * 0.85).fill(DARK);
  g.circle(0, 0, r * 0.7).stroke({ width: r * 0.22, color });
  g.poly([0, -r * 0.4, r * 0.4, 0, 0, r * 0.4, -r * 0.4, 0]).fill(color);
}

function target(g: Graphics, r: number, color: number): void {
  g.circle(0, 0, r * 0.62).stroke({ width: r * 0.4, color: DARK });
  g.circle(0, 0, r * 0.62).stroke({ width: r * 0.22, color });
  for (const [x, y] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) g.moveTo(x * r * 0.35, y * r * 0.35).lineTo(x * r, y * r);
  g.stroke({ width: r * 0.22, color, cap: 'round' });
}

function eye(g: Graphics, r: number, color: number): void {
  g.moveTo(-r, 0).quadraticCurveTo(0, -r * 1.0, r, 0).quadraticCurveTo(0, r * 1.0, -r, 0).fill(color).stroke({ width: r * 0.14, color: DARK });
  g.circle(0, 0, r * 0.38).fill(DARK);
  g.circle(-r * 0.1, -r * 0.1, r * 0.12).fill(WHITE);
}

function arrows(g: Graphics, r: number, color: number): void {
  for (const y of [-0.35, 0.45]) g.poly([0, (y - 0.5) * r, r * 0.7, (y + 0.1) * r, -r * 0.7, (y + 0.1) * r]).fill(color).stroke({ width: r * 0.12, color: DARK });
}

const DRAW: Record<Glyph, (g: Graphics, r: number, color: number) => void> = {
  fire: flame, scorch: flame, frost: snow, chill: snow, storm: bolt, lantern, sun, frozen, brand, mark: target, vigil: eye, surge: arrows, thorns: target, guard: lantern,
};

/** A white-centred glyph of radius `r` in `color`, centred on the origin: the drawn stand-in for emblems and status icons. */
export function drawGlyph(glyph: Glyph, r: number, color: number): Graphics {
  const g = new Graphics();
  DRAW[glyph](g, r, color);
  return g;
}

function fitted(sprite: Sprite, size: number): Sprite {
  sprite.anchor.set(0.5);
  sprite.scale.set(size / Math.max(sprite.texture.width, sprite.texture.height));
  return sprite;
}

/** A path's emblem `size` px wide: the drawn `path_emblem_<key>` art, else a round badge with a shape of its own. */
export function emblemNode(key: PathKey, size: number, color: number): Container {
  const holder = new Container();
  const art = realFrame(emblemArtId(key));
  if (art) {
    holder.addChild(fitted(new Sprite(art), size));
    return holder;
  }
  const r = size / 2;
  const disc = new Graphics().circle(0, 0, r).fill({ color: DARK, alpha: 0.9 }).stroke({ width: Math.max(2, r * 0.14), color });
  holder.addChild(disc, drawGlyph(key, r * 0.66, color));
  return holder;
}

/** A status icon `size` px wide: `status_<name>` art, else a small drawn one. */
export function statusNode(name: MarkName, size: number): Container {
  const holder = new Container();
  const art = realFrame(statusArtId(name));
  if (art) holder.addChild(fitted(new Sprite(art), size));
  else holder.addChild(drawGlyph(name, size / 2, PATH_TUNING.statusColor[name]));
  return holder;
}

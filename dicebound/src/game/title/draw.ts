import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { TITLE_ART } from '../anim/titleArt';
import { artStore } from '../artStore';
import type { StopKind } from './realms';

/** A picture by id, from the images or the atlas frames; null while the art does not exist (callers draw a stand-in). */
export function titleTexture(id: string): Texture | null {
  const art = artStore();
  if (!art) return null;
  if (art.hasImage(id)) return art.image(id);
  return art.has(id) ? art.frame(id) : null;
}

/** A canvas gradient as a texture: `stops` are [position 0..1, css colour]; horizontal or vertical. */
export function gradientTexture(width: number, height: number, stops: ReadonlyArray<readonly [number, string]>, vertical = false): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = vertical ? 1 : width;
  canvas.height = vertical ? height : 1;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, vertical ? 0 : width, vertical ? height : 0);
    for (const [at, color] of stops) grad.addColorStop(at, color);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return Texture.from(canvas);
}

const PIN = { fill: { open: 0xf2b134, locked: 0x6a5a82, abyss: 0xff6a2a }, edge: { open: 0xfff1c9, locked: 0xc9b8e0, abyss: 0xffc08a }, head: 0.34, tip: 0.5 } as const;

/** A map pin of `size` px centred on its head: the real art when it exists, else a drawn pin (padlock for locked, ember for the abyss). */
export function makeMarker(kind: StopKind, size: number): Container {
  const root = new Container();
  const real = titleTexture(TITLE_ART.markers[kind === 'locked' ? 'locked' : kind === 'abyss' ? 'abyss' : 'open']);
  if (real) {
    const sprite = new Sprite(real);
    sprite.anchor.set(0.5, 1);
    sprite.scale.set(size / Math.max(real.width, real.height));
    root.addChild(sprite);
    return root;
  }
  const g = new Graphics();
  const r = size * PIN.head;
  const cy = -size * PIN.tip;
  g.poly([-r * 0.8, cy + r * 0.5, r * 0.8, cy + r * 0.5, 0, 0]).fill(PIN.fill[kind]);
  g.circle(0, cy, r).fill(PIN.fill[kind]).stroke({ width: Math.max(2, size / 14), color: PIN.edge[kind] });
  if (kind === 'locked') {
    const w = r * 0.9;
    g.roundRect(-w / 2, cy - r * 0.05, w, r * 0.7, 2).fill(0x1c1024);
    g.arc(0, cy - r * 0.05, w * 0.32, Math.PI, 0).stroke({ width: Math.max(2, size / 16), color: 0x1c1024 });
  } else if (kind === 'abyss') {
    g.circle(0, cy, r * 0.42).fill(0x2a0a06);
    g.circle(0, cy, r * 0.2).fill(0xffd08a);
  } else {
    g.circle(0, cy, r * 0.4).fill(0xfff1c9);
  }
  root.addChild(g);
  return root;
}

const PIPS: Record<number, ReadonlyArray<readonly [number, number]>> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
const DIE = { fill: 0xf4e3c1, edge: 0x6b4a86, pip: 0x2a1a35, radius: 0.16, pipR: 0.09, pipStep: 0.26 } as const;

/** A drawn die face centred on the origin, used while the die art is missing. */
export function drawDie(face: number, size: number): Graphics {
  const g = new Graphics();
  g.roundRect(-size / 2, -size / 2, size, size, size * DIE.radius).fill(DIE.fill).stroke({ width: Math.max(3, size / 22), color: DIE.edge });
  for (const [x, y] of PIPS[face] ?? PIPS[1] ?? []) g.circle(x * size * DIE.pipStep, y * size * DIE.pipStep, size * DIE.pipR).fill(DIE.pip);
  return g;
}

import { Graphics } from 'pixi.js';
import type { ShapeId } from './landingStyles';

const R = 16;
const POINTS = 5;
const DARK = 0x000000;

/** One white, centred shape of radius ~16; the particle's tint gives it its colour, so the shapes are drawn once and pooled. */
export function drawShape(shape: ShapeId): Graphics {
  const g = new Graphics();
  switch (shape) {
    case 'coin':
      g.circle(0, 0, R).fill(0xffffff).circle(0, 0, R * 0.62).stroke({ width: 3, color: DARK, alpha: 0.35 }).rect(-2, -R * 0.4, 4, R * 0.8).fill({ color: DARK, alpha: 0.3 });
      break;
    case 'star': {
      const pts: number[] = [];
      for (let i = 0; i < POINTS * 2; i++) {
        const radius = i % 2 === 0 ? R : R * 0.45;
        const a = (i / (POINTS * 2)) * Math.PI * 2 - Math.PI / 2;
        pts.push(Math.cos(a) * radius, Math.sin(a) * radius);
      }
      g.poly(pts).fill(0xffffff);
      break;
    }
    case 'cross':
      g.roundRect(-R, -R * 0.36, R * 2, R * 0.72, 4).fill(0xffffff).roundRect(-R * 0.36, -R, R * 0.72, R * 2, 4).fill(0xffffff);
      break;
    case 'spark':
      g.poly([-R * 1.5, 0, 0, -R * 0.32, R * 1.5, 0, 0, R * 0.32]).fill(0xffffff);
      break;
    case 'shard':
      g.poly([0, -R * 1.3, R * 0.55, R * 0.2, 0, R * 0.9, -R * 0.55, R * 0.2]).fill(0xffffff).poly([0, -R * 1.3, R * 0.55, R * 0.2, 0, R * 0.2]).fill({ color: DARK, alpha: 0.18 });
      break;
    case 'card':
      g.roundRect(-R * 0.7, -R, R * 1.4, R * 2, 4).fill(0xffffff).roundRect(-R * 0.45, -R * 0.72, R * 0.9, R * 1.44, 3).stroke({ width: 2.5, color: DARK, alpha: 0.4 });
      break;
    case 'die':
      g.roundRect(-R * 0.85, -R * 0.85, R * 1.7, R * 1.7, 5).fill(0xffffff);
      for (const [x, y] of [[-0.42, -0.42], [0.42, 0.42], [0, 0]] as const) g.circle(x * R, y * R, R * 0.17).fill({ color: DARK, alpha: 0.55 });
      break;
    case 'mote':
      g.circle(0, 0, R * 0.8).fill(0xffffff);
      break;
  }
  return g;
}

import type { Graphics } from 'pixi.js';
import type { ItemSlot } from '../../../sim/types';
import { darken, lighten, mix } from './kit';
import { INV } from './tuning';

/** Icons are drawn in a 100x100 box and scaled by the caller; outlines are wide enough to stay crisp at a third of the size. */
export const ICON_BOX = 100;
const OUT = 5;
const OUTLINE = 0x1a0e22;
const STEEL = 0xdfe9f3;
const WOOD = 0x8a5a32;
const GOLD = 0xf2c14e;
const GLASS = 0xbfe6ff;

interface Pal {
  steel: number;
  steelDark: number;
  accent: number;
  accentDark: number;
  accentLight: number;
  wood: number;
  gold: number;
  glass: number;
  ghost: boolean;
}

function palette(accent: number, ghost: boolean): Pal {
  if (ghost) {
    const flat = INV.tile.ghost;
    return { steel: flat, steelDark: flat, accent: flat, accentDark: flat, accentLight: flat, wood: flat, gold: flat, glass: flat, ghost };
  }
  return { steel: mix(STEEL, accent, 0.12), steelDark: mix(0x8fa3b8, accent, 0.18), accent, accentDark: darken(accent, 0.45), accentLight: lighten(accent, 0.45), wood: mix(WOOD, accent, 0.15), gold: GOLD, glass: GLASS, ghost };
}

/** Fills the path just drawn (and outlines it unless this is the flat empty-slot silhouette). */
function paint(g: Graphics, color: number, p: Pal): void {
  g.fill(color);
  if (!p.ghost) g.stroke({ width: OUT, color: OUTLINE, join: 'round' });
}

/** A line with a dark outline under it. */
function stroke(g: Graphics, x1: number, y1: number, x2: number, y2: number, width: number, color: number, p: Pal): void {
  if (!p.ghost) g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: width + OUT * 1.6, color: OUTLINE, cap: 'round' });
  g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width, color, cap: 'round' });
}

const shine = (g: Graphics, x: number, y: number, r: number, p: Pal): void => void (p.ghost || g.circle(x, y, r).fill({ color: 0xffffff, alpha: 0.85 }));

function sword(g: Graphics, p: Pal): void {
  paint(g.poly([50, 2, 59, 14, 59, 62, 41, 62, 41, 14]), p.steel, p);
  stroke(g, 50, 14, 50, 56, 4, p.steelDark, p);
  paint(g.roundRect(24, 62, 52, 11, 4), p.accent, p);
  paint(g.roundRect(45, 73, 10, 15, 3), p.wood, p);
  paint(g.circle(50, 93, 6.5), p.accent, p);
}

function dagger(g: Graphics, p: Pal): void {
  paint(g.poly([50, 8, 58, 22, 58, 56, 42, 56, 42, 22]), p.steel, p);
  stroke(g, 50, 20, 50, 52, 3.5, p.steelDark, p);
  paint(g.roundRect(30, 56, 40, 9, 4), p.accent, p);
  paint(g.roundRect(45, 65, 10, 20, 3), p.wood, p);
  paint(g.circle(50, 90, 6), p.accent, p);
}

function staff(g: Graphics, p: Pal): void {
  paint(g.roundRect(45, 28, 10, 68, 4), p.wood, p);
  paint(g.poly([38, 36, 62, 36, 55, 26, 45, 26]), p.gold, p);
  paint(g.circle(50, 16, 14), p.accent, p);
  shine(g, 45, 11, 4.5, p);
}

function bow(g: Graphics, p: Pal): void {
  const arc = (width: number, color: number): void => void g.moveTo(40, 4).quadraticCurveTo(96, 50, 40, 96).stroke({ width, color, cap: 'round' });
  if (!p.ghost) arc(18, OUTLINE);
  arc(10, p.accent);
  stroke(g, 40, 4, 40, 96, 3, p.ghost ? p.steel : 0xf4e3c1, p);
  stroke(g, 12, 50, 74, 50, 4, p.wood, p);
  paint(g.poly([82, 50, 66, 41, 66, 59]), p.steel, p);
  paint(g.poly([10, 50, 22, 42, 18, 50, 22, 58]), p.accent, p);
}

function plate(g: Graphics, p: Pal): void {
  paint(g.poly([12, 24, 34, 12, 50, 20, 66, 12, 88, 24, 80, 50, 72, 90, 28, 90, 20, 50]), p.steel, p);
  stroke(g, 50, 22, 50, 66, 4, p.steelDark, p);
  paint(g.roundRect(26, 68, 48, 11, 4), p.accent, p);
  paint(g.poly([50, 34, 60, 46, 50, 58, 40, 46]), p.accent, p);
  shine(g, 47, 43, 3.5, p);
}

function robe(g: Graphics, p: Pal): void {
  paint(g.poly([36, 8, 64, 8, 80, 28, 94, 40, 84, 54, 74, 46, 78, 94, 22, 94, 26, 46, 16, 54, 6, 40, 20, 28]), p.accent, p);
  paint(g.poly([40, 8, 60, 8, 50, 28]), p.accentLight, p);
  paint(g.roundRect(26, 58, 48, 10, 4), p.gold, p);
  stroke(g, 50, 68, 50, 90, 3.5, p.accentDark, p);
}

function leather(g: Graphics, p: Pal): void {
  const hide = p.ghost ? p.steel : mix(0xa8743e, p.accent, 0.22);
  paint(g.poly([30, 10, 70, 10, 86, 28, 76, 46, 72, 92, 28, 92, 24, 46, 14, 28]), hide, p);
  stroke(g, 32, 24, 68, 70, 5, p.accent, p);
  stroke(g, 68, 24, 32, 70, 5, p.accent, p);
  paint(g.roundRect(42, 44, 16, 14, 3), p.gold, p);
}

function ring(g: Graphics, p: Pal): void {
  g.circle(50, 62, 29).stroke({ width: 17, color: p.ghost ? p.steel : OUTLINE });
  g.circle(50, 62, 29).stroke({ width: 9, color: p.gold });
  paint(g.poly([50, 6, 66, 24, 50, 42, 34, 24]), p.accent, p);
  shine(g, 45, 19, 4, p);
}

function amulet(g: Graphics, p: Pal): void {
  stroke(g, 18, 6, 50, 46, 4, p.gold, p);
  stroke(g, 82, 6, 50, 46, 4, p.gold, p);
  paint(g.circle(50, 68, 25), p.gold, p);
  paint(g.circle(50, 68, 14), p.accent, p);
  shine(g, 45, 63, 4, p);
}

function charm(g: Graphics, p: Pal): void {
  g.circle(50, 12, 8).stroke({ width: 11, color: p.ghost ? p.steel : OUTLINE });
  g.circle(50, 12, 8).stroke({ width: 4, color: p.gold });
  g.moveTo(50, 92).bezierCurveTo(4, 58, 10, 22, 50, 38).bezierCurveTo(90, 22, 96, 58, 50, 92).closePath();
  paint(g, p.accent, p);
  shine(g, 32, 40, 5, p);
}

function hourglass(g: Graphics, p: Pal): void {
  paint(g.poly([28, 14, 72, 14, 55, 50, 72, 86, 28, 86, 45, 50]), p.glass, p);
  paint(g.poly([36, 21, 64, 21, 50, 42]), p.accentLight, p);
  paint(g.poly([32, 82, 68, 82, 50, 62]), p.accentLight, p);
  stroke(g, 50, 44, 50, 62, 2.5, p.accentLight, p);
  paint(g.roundRect(18, 4, 64, 11, 4), p.accent, p);
  paint(g.roundRect(18, 85, 64, 11, 4), p.accent, p);
}

const DRAW: Record<string, (g: Graphics, p: Pal) => void> = { sword, dagger, staff, bow, plate, robe, leather, ring, amulet, charm, hourglass };
/** Long, thin things lean like a hero holding them. */
export const ICON_TILT: Record<string, number> = { sword: 0.62, dagger: 0.62, staff: 0.5 };
/** What the empty-slot silhouette of each slot looks like. */
export const SLOT_GHOST: Record<ItemSlot, string> = { weapon: 'sword', armor: 'plate', accessory: 'ring' };

/** Draws the icon of an item base into `g` (100x100 box) in a rarity colour; `ghost` = the flat silhouette for an empty slot. */
export function drawItemIcon(g: Graphics, baseId: string, accent: number, ghost = false): void {
  g.clear();
  DRAW[baseId]?.(g, palette(accent, ghost));
}

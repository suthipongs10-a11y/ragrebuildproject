import type { Graphics } from 'pixi.js';
import type { SpiritLook } from '../anim/spiritTuning';
import { mix } from '../ui/inventory/kit';

const TAU = Math.PI * 2;
const WHITE = 0xffffff;
/** Share of the radius the white-hot core takes, and how much lighter the outer bands are than the deep shade. */
const CORE_SHARE = 0.32;
const RIM_SHARE = 0.06;
/** The hot centre dot (share of the core) and its strength; each pip's soft glow (share of the pip) and strength. */
const HOT_SHARE = 0.6;
const HOT_ALPHA = 0.85;
const PIP_GLOW = 1.8;
const PIP_GLOW_ALPHA = 0.35;

/**
 * The stand-in for a spirit until pack 15 is drawn: a glowing disc in the spirit's colours (deep rim to pale core)
 * with its pips, never a drawn character. Used by the cut-in (big, with the name) and the hovering figure (small).
 */
export function drawOrb(g: Graphics, look: SpiritLook, radius: number, rings: number): Graphics {
  g.clear();
  g.circle(0, 0, radius).fill(look.deep);
  for (let i = 0; i < rings; i++) {
    const k = i / Math.max(1, rings - 1);
    g.circle(0, 0, radius * (1 - k * (1 - CORE_SHARE))).fill(mix(look.color, look.glow, k));
  }
  g.circle(0, 0, radius * CORE_SHARE * HOT_SHARE).fill({ color: WHITE, alpha: HOT_ALPHA });
  g.circle(0, 0, radius).stroke({ width: Math.max(2, radius * RIM_SHARE), color: look.glow });
  return g;
}

/** The pips round an orb at `angle` (radians): three lamps, three steps or six coins, evenly spaced. */
export function drawPips(g: Graphics, look: SpiritLook, orbit: number, pip: number, angle: number): Graphics {
  g.clear();
  for (let i = 0; i < look.pips; i++) {
    const a = angle + (i / look.pips) * TAU;
    const x = Math.cos(a) * orbit;
    const y = Math.sin(a) * orbit;
    g.circle(x, y, pip * PIP_GLOW).fill({ color: look.color, alpha: PIP_GLOW_ALPHA });
    g.circle(x, y, pip).fill(look.glow).stroke({ width: Math.max(1, pip / 4), color: WHITE });
  }
  return g;
}

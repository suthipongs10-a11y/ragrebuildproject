import type { FxKit } from '../skillfx/kit';

export interface Spot {
  x: number;
  y: number;
}

/** What a drawn ultimate effect gets: where to play, the path's colours and the one callback it owes. */
export interface PathFxCtx {
  kit: FxKit;
  /** Where the foes (or allies) stand, battle-panel pixels; never empty. */
  targets: Spot[];
  /** The side's span, battle-panel pixels. */
  area: { x0: number; x1: number; y0: number; y1: number };
  /** The path colour. */
  color: number;
  /** Reduced motion: fewer parts, no spin. */
  calm: boolean;
  /** Deterministic 0..1. */
  rand(): number;
  /** Call once, when the effect lands: the cut-in shakes and flashes the screen here. */
  impact(): void;
}

export type PathFxDraw = (c: PathFxCtx) => Promise<void>;

/** A count thinned for reduced motion. */
export const countOf = (c: PathFxCtx, n: number): number => (c.calm ? Math.max(2, Math.ceil(n / 2)) : n);

/** `targets[i]` cycled, nudged a little so a crowd does not stack. */
export function aimAt(c: PathFxCtx, i: number, spread: number): Spot {
  const t = c.targets[i % c.targets.length] as Spot;
  return { x: t.x + (c.rand() - 0.5) * spread, y: t.y + (c.rand() - 0.5) * spread * 0.4 };
}

export const centreOf = (c: PathFxCtx): Spot => ({ x: (c.area.x0 + c.area.x1) / 2, y: (c.area.y0 + c.area.y1) / 2 });

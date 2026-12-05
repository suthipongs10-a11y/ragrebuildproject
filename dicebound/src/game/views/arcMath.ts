export interface Point {
  x: number;
  y: number;
}

export interface Arc {
  a: Point;
  /** Quadratic control point. */
  c: Point;
  b: Point;
  length: number;
}

/**
 * A curve from a to b that bows toward `centre`: for two tiles that are not neighbours it swings across the
 * open middle of the board instead of running behind the tiles in between. `bulge` is a share of the chord
 * length, `max` the cap in pixels, and `inset` pulls both ends in from the tile centres.
 */
export function arcBetween(from: Point, to: Point, centre: Point, bulge: number, max: number, inset: number): Arc {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const full = Math.hypot(dx, dy) || 1;
  const ux = dx / full;
  const uy = dy / full;
  const a = { x: from.x + ux * inset, y: from.y + uy * inset };
  const b = { x: to.x - ux * inset, y: to.y - uy * inset };
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const length = Math.max(1, full - inset * 2);
  // The side of the chord the board centre is on; a chord through the centre falls back to one fixed side.
  const side = (centre.x - mid.x) * -uy + (centre.y - mid.y) * ux >= 0 ? 1 : -1;
  // The control point sits at twice the wanted mid-curve offset.
  const offset = Math.min(length * bulge, max) * 2 * side;
  return { a, c: { x: mid.x - uy * offset, y: mid.y + ux * offset }, b, length };
}

export function arcPoint(arc: Arc, t: number): Point {
  const u = 1 - t;
  return { x: u * u * arc.a.x + 2 * u * t * arc.c.x + t * t * arc.b.x, y: u * u * arc.a.y + 2 * u * t * arc.c.y + t * t * arc.b.y };
}

/** Unit tangent of the curve at t (the normal is this turned a quarter). */
export function arcTangent(arc: Arc, t: number): Point {
  const u = 1 - t;
  const x = 2 * u * (arc.c.x - arc.a.x) + 2 * t * (arc.b.x - arc.c.x);
  const y = 2 * u * (arc.c.y - arc.a.y) + 2 * t * (arc.b.y - arc.c.y);
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

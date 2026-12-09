/**
 * Battle formation (view only): each side stands in columns. A column holds up to `perColumn` fighters on a staircase
 * of depth lanes (the first one nearest the viewer); the front row (melee) fills the columns next to the enemy, the back
 * row (ranged, casters, healers) the columns behind them, a little higher and smaller. Lengths are battle-panel px.
 */
interface Side {
  /** Fighters per column (lanes). */
  perColumn: number;
  /** Column step away from the enemy (px). */
  colGap: number;
  /** x offset of lane 0, 1, 2 inside a column, away from the enemy. */
  laneX: readonly number[];
  /** Panel limit the farthest fighter's feet may reach (x from the left for the team, from the right edge for enemies). */
  limit: number;
}

export const FORMATION_TUNING = {
  /** Rise (px up the screen) per lane, per column, and the extra rise of every odd column so no two fighters share a lane height. */
  laneStep: 58,
  colRise: 14,
  colStagger: 23,
  /** Rise at which a fighter is at the back for scale and haze. */
  maxRise: 200,
  /** Scale at maxRise (perspective). */
  backScale: 0.92,
  team: { perColumn: 3, colGap: 230, laneX: [0, 88, 176], limit: 110 } as Side,
  enemy: { perColumn: 2, colGap: 140, laneX: [0, 84], limit: 90 } as Side,
  /** x of the enemy front column's first lane (the team's front sits at centerX - frontOffset). */
  enemyFrontX: 690,
  /** A boss fight: the helpers stand here (x of their front column) between the team and the boss. */
  bossHelperX: 610,
  /** Where a boss stands (x of its feet): its width leaves the helpers room. */
  bossX: 835,
} as const;

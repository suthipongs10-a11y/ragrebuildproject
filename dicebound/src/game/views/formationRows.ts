import { FORMATION_TUNING as F } from '../anim/formationTuning';
import { SIZE_TUNING } from '../anim/sizeTuning';
import { LAYOUT } from '../layout';
import { TUNING } from '../anim/tuning';
import type { Spot } from './formation';

/** Columns the enemy side is laid out for (a wave rarely needs more; later arrivals wrap onto the first ones). */
const ENEMY_COLUMNS = 3;

/** Feet line of the nearest lane. */
function nearY(): number {
  return LAYOUT.battle.ground + TUNING.depth.frontDrop;
}

/** The spot of `lane` in column `col`; `step` is the column spacing already fitted to the panel. */
function spotAt(x: number, col: number, lane: number): Spot {
  const y = nearY() - lane * F.laneStep - col * F.colRise - (col % 2) * F.colStagger;
  const depth = Math.min(1, Math.max(0, (nearY() - y) / F.maxRise));
  return { x, y, scale: 1 - (1 - F.backScale) * depth, depth };
}

function laneX(side: typeof F.team | typeof F.enemy, lane: number): number {
  return side.laneX[lane] ?? side.laneX[side.laneX.length - 1] ?? 0;
}

/** How many fighters go in each column of a row of `n` (spread evenly: 4 become 2 + 2, not 3 + 1). */
function columnSizes(n: number): number[] {
  if (n <= 0) return [];
  const cols = Math.ceil(n / F.team.perColumn);
  const base = Math.floor(n / cols);
  return Array.from({ length: cols }, (_, i) => base + (i < n % cols ? 1 : 0));
}

/** Where a team side stands: `front` and `back` are uids, nearest-first within each row; the back row stands behind the front's columns. */
export function teamRowSpots(front: number[], back: number[]): Array<Spot & { uid: number }> {
  const frontSizes = columnSizes(front.length);
  const backSizes = columnSizes(back.length);
  const cols = frontSizes.length + backSizes.length;
  const frontX = LAYOUT.battle.centerX - LAYOUT.battle.frontOffset;
  const reach = laneX(F.team, F.team.perColumn - 1);
  const gap = cols > 1 ? Math.min(F.team.colGap, (frontX - F.team.limit - reach) / (cols - 1)) : F.team.colGap;
  const out: Array<Spot & { uid: number }> = [];
  let col = 0;
  for (const [uids, sizes] of [[front, frontSizes], [back, backSizes]] as const) {
    let at = 0;
    for (const size of sizes) {
      for (let lane = 0; lane < size; lane++) {
        const uid = uids[at++];
        if (uid !== undefined) out.push({ uid, ...spotAt(frontX - col * gap - laneX(F.team, lane), col, lane) });
      }
      col++;
    }
  }
  return out;
}

/** Spot of the `index`-th enemy of the wave (melee and flyers first, shooters and casters after them: they end up behind). Flyers hover above it. */
export function enemyRowSpot(index: number, boss: boolean, flyer: boolean): Spot {
  const frontX = boss ? F.bossHelperX : F.enemyFrontX;
  const per = F.enemy.perColumn;
  const slot = index % (ENEMY_COLUMNS * per);
  const col = Math.floor(slot / per);
  const lane = slot % per;
  const reach = laneX(F.enemy, per - 1);
  const room = LAYOUT.battle.width - F.enemy.limit - frontX - reach;
  const gap = Math.min(F.enemy.colGap, room / (ENEMY_COLUMNS - 1));
  const spot = spotAt(frontX + col * gap + laneX(F.enemy, lane), col, lane);
  return flyer ? { ...spot, air: SIZE_TUNING.flyLift } : spot;
}

/** The central spot of a boss: a clear place of its own, on the front line. */
export function bossSpot(): Spot {
  return { x: F.bossX, y: nearY(), scale: 1, depth: 0 };
}

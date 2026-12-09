import { TUNING } from '../anim/tuning';
import { LAYOUT } from '../layout';

/** Where a fighter stands: panel position, perspective scale and how far back it is (0 front .. 1 rear, for the haze). */
export interface Spot {
  x: number;
  y: number;
  scale: number;
  depth: number;
  /** Hover height above y (flyers); y stays the ground line the fighter is sorted and shadowed by. */
  air?: number;
}

interface Echelon {
  rise: number;
  maxRise: number;
  backScale: number;
}

/** Spacing of the enemies in a plain wave and of the helpers standing before a boss. */
const WAVE_SPREAD = 0.9;
const BOSS_HELPER_SPREAD = 0.7;

/** A rank `rank` steps back (rise capped to `maxRise` in all): its y, scale and haze share. */
function rankAt(rank: number, count: number, e: Echelon): Pick<Spot, 'y' | 'scale' | 'depth'> {
  const { ground, depthStep } = LAYOUT.battle;
  const d = TUNING.depth;
  if (!d.enabled) return { y: ground + (rank % 2) * depthStep, scale: 1, depth: 0 };
  const step = count > 1 ? Math.min(e.rise, e.maxRise / (count - 1)) : e.rise;
  const lift = Math.min(e.maxRise, rank * step);
  const depth = lift / e.maxRise;
  return { y: ground + d.frontDrop - lift, scale: 1 - (1 - e.backScale) * depth, depth };
}

/** A big team closes ranks so the rear unit stays inside the left edge of the battle panel; the rear stands higher and smaller. */
export function teamSpot(slot: number, count: number): Spot {
  const { centerX, frontOffset, teamGap, teamMinX } = LAYOUT.battle;
  const front = centerX - frontOffset;
  const gap = count > 1 ? Math.min(teamGap, (front - teamMinX) / (count - 1)) : teamGap;
  return { x: front - slot * gap, ...rankAt(slot, count, TUNING.depth.team) };
}

/** Enemies climb the other diagonal: the nearer ones low by the middle, newcomers further right and back. */
export function enemySpot(slot: number, boss: boolean, maxSlots: number): Spot {
  const { centerX, frontOffset, enemyGap, ground, depthStep, bossOffset } = LAYOUT.battle;
  if (boss && slot === 0) {
    const y = TUNING.depth.enabled ? ground + TUNING.depth.frontDrop : ground + depthStep;
    return { x: centerX + bossOffset, y, scale: 1, depth: 0 };
  }
  // In a boss fight the helpers stand in front of the boss, between it and the team.
  const rank = boss ? slot - 1 : slot;
  const x = centerX + frontOffset + rank * enemyGap * (boss ? BOSS_HELPER_SPREAD : WAVE_SPREAD);
  return { x, ...rankAt(rank, maxSlots, TUNING.depth.enemy) };
}

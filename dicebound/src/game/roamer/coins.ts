import { ROAMER_TUNING } from '../anim/roamerTuning';
import { LAYOUT } from '../layout';
import type { Point } from '../views/arcMath';
import type { LandingStyle } from '../views/landingStyles';

const C = ROAMER_TUNING.coins;

/** Board-local middle of the gold counter in the top bar (where landing coins fly to). */
export const GOLD_COUNTER: Point = {
  x: LAYOUT.topBar.goldX + LAYOUT.topBar.iconSize / 2 - LAYOUT.board.x,
  y: LAYOUT.topBar.y + LAYOUT.topBar.iconSize / 2 - LAYOUT.board.y,
};

function coins(color: number, accent: number): LandingStyle {
  return { color, accent, shape: 'coin', alt: 'coin', count: C.count, speed: C.speed, size: C.size, gravity: C.gravity, cone: C.cone, life: C.life, additive: false, weight: 'light', flash: color };
}

/** Gold the player gets: bright coins. */
export const GOLD_COINS = coins(0xffc928, 0xfff2a6);
/** Gold taken by Tollgnaw: the same coins with a red glint, so a loss never reads as a gain. */
export const STOLEN_COINS = coins(0xffc928, C.stolen);

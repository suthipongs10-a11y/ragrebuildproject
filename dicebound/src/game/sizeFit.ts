import heights from './anim/spriteHeights.json';
import { MONSTER_CLASS } from './anim/monsterClasses';
import { SIZE_TUNING } from './anim/sizeTuning';

const HEIGHTS = heights as Record<string, number>;

/** Visible height (frame px) of the idle frame of a sprite prefix (`char_knight_t1`, `mon_bat`). */
export function artHeight(prefix: string): number {
  return HEIGHTS[prefix] ?? SIZE_TUNING.fallbackArtHeight;
}

/** Scale that draws `prefix` with a visible height of `target` px. */
export function fitScale(prefix: string, target: number): number {
  return Math.max(SIZE_TUNING.minScale, target / artHeight(prefix));
}

/** Target height of a monster: the boss height for bosses, else its class (elites get their bump from the elite scale). */
export function monsterTarget(id: string, boss: boolean): number {
  if (boss) return SIZE_TUNING.boss;
  return SIZE_TUNING.classes[MONSTER_CLASS[id] ?? SIZE_TUNING.fallbackClass];
}

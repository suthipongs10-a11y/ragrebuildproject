import type { Content } from '../data/content';
import { prefersReducedMotion, TUNING } from './anim/tuning';

export type BattleStyle = 'duel' | 'classic';
/** How a fighter reaches its target: runs in, swoops in, shoots from its slot, or plays as it always did. */
export type DuelKind = 'melee' | 'flyer' | 'ranged' | 'none';

let style: BattleStyle = 'duel';

/** Settings toggle: the duel choreography or the standing classic one. */
export function setBattleStyle(next: BattleStyle): void {
  style = next;
}

/** True when battles play the duel style now: every map does, unless the settings pick classic or reduced motion is on. */
export function duelActive(): boolean {
  return style === 'duel' && !prefersReducedMotion();
}

/** Team members by their class role; monsters by traits and the view-side ranged list. Bosses and helpers keep their own moves. */
export function duelKindOf(content: Content, unitId: string | undefined, monsterId: string | undefined): DuelKind {
  if (unitId !== undefined) {
    const role = content.units[unitId]?.role;
    if (!role) return 'none';
    return role === 'melee' ? 'melee' : 'ranged';
  }
  const def = monsterId === undefined ? undefined : content.monsters[monsterId];
  if (!def || def.traits.includes('boss')) return 'none';
  if ((TUNING.duel.rangedMonsters as readonly string[]).includes(def.id)) return 'ranged';
  return def.traits.includes('flying') ? 'flyer' : 'melee';
}

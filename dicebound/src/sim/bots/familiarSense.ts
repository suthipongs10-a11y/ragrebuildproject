import type { Content } from '../../data/content';
import type { FamiliarKind } from '../../data/familiarSchema';
import { familiarDef, familiarsOf } from '../familiars';
import type { Action, RunState, UnitState } from '../types';

/**
 * Which hero the bot wants each familiar on, best first (unit ids). Hand-picked, only meant to be sensible:
 * ember on the mage, whose area hits poison every enemy; dew on a hero that attacks every round from the back, so it
 * keeps healing; hawk on the hardest single hitter. A class not listed comes last.
 */
const HOSTS: Record<FamiliarKind, string[]> = {
  ember: ['mage', 'archer', 'warrior', 'knight', 'cleric'],
  dew: ['archer', 'mage', 'warrior', 'knight', 'cleric'],
  hawk: ['archer', 'warrior', 'mage', 'knight', 'cleric'],
};

function rank(order: string[], unit: UnitState): number {
  const at = order.indexOf(unit.unitId);
  // Standing heroes first: a fallen host's familiar sits the fight out.
  return (unit.hp > 0 ? 0 : 100) + (at < 0 ? order.length : at) * 10 - unit.tier;
}

/**
 * The move that brings the familiars one step closer to where the bot wants them (each familiar, in craft order,
 * claims its best hero not claimed before it), or null when they all sit right. Never crafts.
 */
export function placeFamiliars(content: Content, state: RunState, actions: Action[]): Action | null {
  const claimed = new Set<number>();
  for (const owned of familiarsOf(state)) {
    const order = HOSTS[familiarDef(content, owned.familiarId).kind];
    const best = state.team.filter((u) => !claimed.has(u.uid)).sort((a, b) => rank(order, a) - rank(order, b) || a.uid - b.uid)[0];
    if (!best) continue;
    claimed.add(best.uid);
    if (owned.host === best.uid) continue;
    const move = actions.find((a) => a.type === 'attachFamiliar' && a.familiarId === owned.familiarId && a.uid === best.uid);
    if (move) return move;
  }
  return null;
}

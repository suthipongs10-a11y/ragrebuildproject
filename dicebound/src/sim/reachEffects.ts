import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import type { Foe } from './helperField';
import { mapDef } from './maps';
import { fightAtFlood } from './tide';
import { formation } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

/** A status lands mid-round: the round it lands in is counted on top of the rounds it lasts (as chill does). */
const LANDING_ROUND = 1;

const isUnit = (target: Foe | EnemyState): target is UnitState => 'unitId' in target && target.hp > 0;
const isMonster = (target: Foe | EnemyState): target is EnemyState => 'monsterId' in target && target.hp > 0;

/**
 * Whether crowd control of `kind` may land on `unit` now. On a map with a cap (maps.json `crowdControl`) a unit
 * takes at most one capped effect a round: the first one counts, later ones are resisted (and announced).
 */
export function takesCrowdControl(content: Content, state: RunState, unit: UnitState, kind: 'chill' | 'mark', events: GameEvent[]): boolean {
  const cap = mapDef(content, state.map).crowdControl;
  if (!cap || !cap.kinds.includes(kind)) return true;
  if (unit.ccThisRound) {
    events.push({ type: 'CrowdControlResisted', uid: unit.uid, kind });
    return false;
  }
  unit.ccThisRound = true;
  return true;
}

/** The new order of the line after a reorder, as uids (front first); null when there is nothing to move. */
function reordered(line: UnitState[], mode: 'swap_ends' | 'last_to_front'): number[] | null {
  if (line.length < 2) return null;
  const uids = line.map((unit) => unit.uid);
  const last = uids.length - 1;
  if (mode === 'last_to_front') return [uids[last] ?? 0, ...uids.slice(0, last)];
  return [uids[last] ?? 0, ...uids.slice(1, last), uids[0] ?? 0];
}

/** The monster effects of The Ebbing Reach: mark, surge and reorder (skillSchema.ts). */
export function reachEffect(content: Content, state: RunState, caster: EnemyState, effect: SkillEffect, targets: Array<Foe | EnemyState>, events: GameEvent[]): void {
  switch (effect.kind) {
    case 'mark':
      for (const unit of targets.filter(isUnit)) {
        if (!takesCrowdControl(content, state, unit, 'mark', events)) continue;
        unit.mark = { pct: effect.pct, rounds: effect.rounds + LANDING_ROUND };
        events.push({ type: 'UnitMarked', uid: unit.uid, pct: effect.pct, rounds: effect.rounds });
      }
      return;
    case 'surge': {
      const flood = 'floodAtkPct' in effect ? effect.floodAtkPct : undefined;
      const pct = fightAtFlood(content, state) ? (flood ?? effect.atkPct) : effect.atkPct;
      for (const monster of targets.filter(isMonster)) {
        // Refreshed, never stacked.
        monster.surge = { pct, rounds: effect.rounds + LANDING_ROUND };
        events.push({ type: 'EnemySurged', uid: monster.uid, pct, rounds: effect.rounds });
      }
      return;
    }
    case 'reorder': {
      const order = reordered(formation(content, state), effect.mode);
      if (!order) return;
      state.lineOrder = order;
      events.push({ type: 'LineReordered', source: caster.uid, order });
      return;
    }
    default:
      return;
  }
}

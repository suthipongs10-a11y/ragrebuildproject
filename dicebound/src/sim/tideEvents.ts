import type { Tide } from './statusTypes';

/** What a Pearl Bed gave: dust, an item (announced by its own ItemDropped), a clam's bite, or nothing (under water). */
export type PearlResult =
  | { kind: 'dust'; amount: number }
  | { kind: 'item' }
  | { kind: 'clam'; uid: number; damage: number }
  | { kind: 'none' };

/** Events of The Ebbing Reach: the tide board rule, its tiles and its monsters' tricks. */
export type TideEvent =
  /** The tide as it now stands (run start, or it just turned); `forecast`: the next rolls' tides, the coming one first. */
  | { type: 'TideTurned'; tide: Tide; forecast: Tide[] }
  /** A Lantern Buoy holds the tide for the next `rolls` rolls. */
  | { type: 'TideFrozen'; rolls: number; forecast: Tide[] }
  /** The flood came while the pawn stood on a shoal: it was carried to `to`, which then resolved. */
  | { type: 'PawnSwept'; from: number; to: number }
  /** An Undertow Drain at flood dragged the pawn back to `to`, which then resolved. */
  | { type: 'PawnDragged'; from: number; to: number }
  | { type: 'PearlBedResolved'; index: number; result: PearlResult }
  /** Two laps without a shoal landing: the next shoal landing at ebb is sure to drop an item. */
  | { type: 'ShoalPity' }
  /** A monster mark: the unit takes `pct`% more damage for `rounds` rounds. */
  | { type: 'UnitMarked'; uid: number; pct: number; rounds: number }
  /** Crowd control that did not land: the unit already took its share this round (maps.json `crowdControl`). */
  | { type: 'CrowdControlResisted'; uid: number; kind: 'chill' | 'mark' }
  /** A surge: the monster hits `pct`% harder for `rounds` rounds. */
  | { type: 'EnemySurged'; uid: number; pct: number; rounds: number }
  /** A monster reordered the team's line for the rest of the fight: `order` = uids, front first. */
  | { type: 'LineReordered'; source: number; order: number[] }
  /** A monster's toll stacks changed (`max`: the stacks that ring the Great Toll in this fight). */
  | { type: 'TollChanged'; uid: number; toll: number; max: number }
  /** The Great Toll rang (its hits follow as UnitAttacked, area). */
  | { type: 'GreatToll'; uid: number }
  /** A monster dived out of reach (and healed `healed`). */
  | { type: 'MonsterDived'; uid: number; healed: number }
  /** It came back up: stunned this turn, and exposed (`pct`% more damage) for `rounds` rounds. */
  | { type: 'MonsterSurfaced'; uid: number; pct: number; rounds: number }
  /** A stunned monster lost its turn. */
  | { type: 'MonsterStunned'; uid: number };

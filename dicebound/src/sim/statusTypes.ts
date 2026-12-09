/**
 * Battle statuses and map memories kept apart from types.ts so it stays small. Every field is optional:
 * a map, monster or run that never uses one never carries it, and old saves keep their shape.
 */

/** A timed status counted down at round ends (the round it lands in is counted on top, see monsterEffects). */
export interface TimedPct {
  pct: number;
  rounds: number;
}

/** What monster tricks leave on a unit. */
export interface UnitStatus {
  /** Chill: charge gains shrink by `pct`% while `rounds` > 0 (counted down at round ends); `carry` keeps the fraction. */
  chill?: { pct: number; rounds: number; carry: number };
  /** Mark: the unit takes `pct`% more damage from hits while `rounds` > 0. */
  mark?: TimedPct;
  /** Crowd control already landed on it this round (maps.json `crowdControl` caps it); cleared at round end. */
  ccThisRound?: boolean;
  /** Surge from a path skill: the unit hits `pct`% harder while `rounds` > 0; gone when the fight ends. */
  surge?: TimedPct;
  /** The class's path skill (paths.json) it casts instead of its class skill; set from the run's path and level. */
  pathSkill?: string;
}

/** A path status on a monster that remembers which hero laid it (its ultimate gauge may count the monster's death). */
export interface SourcedStatus {
  rounds: number;
  source: number;
}

/** What monster tricks and mechanics leave on a monster. */
export interface EnemyStatus {
  /** Set once a boss has entered its second phase. */
  phase2?: boolean;
  /** Additive attack bonus (percent) from rally effects; absent = 0. */
  atkBonusPct?: number;
  /** Plates left (monsters.json mechanics.plates); each swallows one damaging hit. */
  plates?: number;
  /** A skill hit has broken its guard (mechanics.guard with breakOnSkill). */
  guardBroken?: boolean;
  /** Left the field alive (mechanics.flee): it counts as gone, not killed. */
  fled?: boolean;
  /** Surge: a timed additive attack bonus (percent) from a surge effect. */
  surge?: TimedPct;
  /** Its shell (mechanics.shell) already softened a hit this round; cleared at round end. */
  shellSpent?: boolean;
  /** Toll stacks (mechanics.toll); Great Toll rings when they reach the fight's threshold. */
  toll?: number;
  /** Under the water (mechanics.dive): it cannot be targeted until it resurfaces. */
  submerged?: boolean;
  /** Skips its next turn (a resurfacing diver). */
  stunned?: boolean;
  /** Takes `pct`% more damage while `rounds` > 0 (a resurfaced diver). */
  exposed?: TimedPct;
  /** Path statuses (paths.json), only ever laid by a hero on a path. Chill: charge gains shrink by `pct`%. */
  chill?: { pct: number; rounds: number; carry: number };
  /** Mark: takes `pct`% more damage from team hits. */
  mark?: TimedPct;
  /** Scorch: loses `pct`% of its max HP at every round end, past armor and shields. */
  scorch?: SourcedStatus & { pct: number };
  /** Brand: heals it receives hurt it instead. */
  brand?: SourcedStatus;
  /** Frozen: skips its next action (and takes more damage until then); laid by hero `source`. */
  frozen?: { source: number };
  /** Rounds it cannot be Frozen again. */
  freezeImmune?: number;
  /** Heroes a boss's signature wind-up marked (signature.ts); its move lands on them next round. */
  marks?: number[];
}

export type Tide = 'ebb' | 'flood';

/** The tide on a tide map (maps.json `tide`): enough to know every coming roll's tide. */
export interface TideState {
  /** Position in the ebb-then-flood cycle (0 .. 2 x period - 1); the coming roll's tide is read from it. */
  step: number;
  /** Rolls the tide still stays as it is (a Lantern Buoy); the cycle does not move while > 0. */
  frozen: number;
  /** A Lantern Buoy was used this lap (once per lap). */
  buoyUsed: boolean;
  /** The pawn landed on a shoal tile this lap. */
  shoalLanded: boolean;
  /** Laps in a row that ended with no shoal landing. */
  dryLaps: number;
  /** Pity: the next shoal landing at ebb is sure to drop an item. */
  pity: boolean;
  /** Drawn with every natural roll: under the rule's shoalRarityChance, a shoal landing's drop is lifted. */
  omen: number;
}

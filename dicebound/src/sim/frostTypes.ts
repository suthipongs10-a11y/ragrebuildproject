/** Run state the Cinderfrost systems add (frostcrust board rule, burning pools); kept apart so types.ts stays small. */
/** What a frostcrust map remembers beyond the tiles themselves. */
export interface FrostcrustState {
  /** Board burn (percent of max HP) each unit has taken this lap, by uid; capped by the rule's boardBurnCapPct. */
  burned: Record<string, number>;
  /** Molten tiles left unused when this lap's gate fight began (a boss's blast grows with it). */
  moltenAtGate: number;
}

/** A burning pool on the field (monsters.json onDeath.pool): burns every unit at each round start while `rounds` > 0. */
export interface PoolState {
  maxHpPct: number;
  rounds: number;
}

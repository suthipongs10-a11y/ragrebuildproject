import type { Content } from '../data/content';
import { bountyOn, claimBounty, growBounty, placeBounty, slideBounty } from './bounty';
import type { Rng } from './rng';
import type { ClaimVia } from './roamerTypes';
import type { GameEvent, RunState } from './types';
import { actWanderers, stepOffFlood } from './wanderAct';
import { landOnWanderer, passWanderers } from './wanderMeet';
import { planWanderers, spawnWanderers } from './wanderers';
import type { Walk } from './tide';

/**
 * The board's roamers, the Gadabout Purse (bounty.ts) and the wanderers (wanderers.ts), hooked into the turn.
 * Order within a turn: the pawn's walk passes wanderers, the tile fires, the purse and the wanderer on the landing
 * tile meet the pawn, the wanderers act and the purse grows, the fight, then (after any tide) the next intents.
 * With both switched off nothing here draws from the rng or adds an event.
 */

/** A lap begins (also the run): the purse appears if there is none, or slides off a tile that froze; wanderers may appear. */
export function roamersStartLap(content: Content, state: RunState, rng: Rng, duringTurn: boolean, events: GameEvent[]): void {
  if (bountyOn(content)) {
    if (state.bounty) slideBounty(content, state, events);
    else placeBounty(content, state, rng, 'start', duringTurn, events);
  }
  spawnWanderers(content, state, rng, events);
}

/** What the turn's move did, as the roamers need it. */
export interface PawnMove {
  route: Walk;
  /** The die value moved with, and the steps the wind made of it. */
  roll: number;
  steps: number;
  via: ClaimVia;
}

/** The tiles a move passed over on the die's own steps (never the tile it stopped on, nor tiles only the wind carried it over). */
export function passedTiles(move: PawnMove): number[] {
  return move.route.path.slice(0, Math.max(0, Math.min(move.roll, move.steps) - 1));
}

/** The pawn walked: wanderers on the tiles it passed react. */
export function roamersPassed(content: Content, state: RunState, rng: Rng, move: PawnMove, events: GameEvent[]): void {
  if (state.wanderers.length > 0) passWanderers(content, state, rng, passedTiles(move), events);
}

/**
 * The landed tile has fired. If the pawn still rests where the move ended (an undertow did not drag it off),
 * the purse there is claimed first, then the wanderer there meets it. `molten`: the tile was molten before it fired.
 */
export function roamersLanded(content: Content, state: RunState, rng: Rng, move: PawnMove, molten: boolean, events: GameEvent[]): void {
  const tile = move.route.to;
  if (state.position !== tile) return;
  if (state.bounty?.tile === tile) claimBounty(content, state, rng, move.via, move.steps !== move.roll, events);
  landOnWanderer(content, state, rng, { tile, crit: state.turnState.crit, molten }, events);
}

/** After the tile and any shopping, before the fight: the wanderers act, then an unclaimed purse grows. */
export function roamersBeforeFight(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  if (state.wanderers.length > 0) actWanderers(content, state, events);
  growBounty(content, state, rng, events);
}

/** The turn is over (after the fight, a new lap and any tide): water moves the purse and wanderers off, then the next intents. */
export function roamersAfterTurn(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  slideBounty(content, state, events);
  if (state.wanderers.length === 0) return;
  stepOffFlood(content, state, events);
  planWanderers(content, state, rng, events);
}

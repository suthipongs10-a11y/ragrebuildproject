import type { Content } from '../data/content';
import type { TideRuleDef } from '../data/mapSchema';
import { mapDef } from './maps';
import type { Rng } from './rng';
import type { GameEvent, RunState, Tide, TideState } from './types';

/**
 * The Tide, a board rule (maps.json `tide`): ebb for `period` rolls, then flood for `period` rolls, and so on.
 * At flood the board's shoal tiles are under water: moves skip them and they are not counted as steps.
 * Everything here is pure reading except the functions that say they change the run. Maps without a tide
 * draw nothing and change nothing, so their rng stream and events stay as they were.
 */

/** The tide rule of the run's map, or null on a map without one. */
export function tideRule(content: Content, state: RunState): TideRuleDef | null {
  return mapDef(content, state.map).tide ?? null;
}

/** A fresh tide: ebb, at the start of its cycle. */
export function freshTide(): TideState {
  return { step: 0, frozen: 0, buoyUsed: false, shoalLanded: false, dryLaps: 0, pity: false, omen: 1 };
}

const tideAt = (rule: TideRuleDef, step: number): Tide => (step < rule.period ? 'ebb' : 'flood');

/** The tide of the coming (or pending) roll; null on a map without a tide. */
export function currentTide(content: Content, state: RunState): Tide | null {
  const rule = tideRule(content, state);
  return rule && state.tide ? tideAt(rule, state.tide.step) : null;
}

/** Whether a fight fought right now is fought at flood (a tide only changes between turns). */
export const fightAtFlood = (content: Content, state: RunState): boolean => currentTide(content, state) === 'flood';

/** The tides of the next `n` rolls, the coming one first: a Lantern Buoy's freeze holds the tide, then the cycle runs on. */
export function tideForecast(content: Content, state: RunState, n: number): Tide[] {
  const rule = tideRule(content, state);
  const tide = state.tide;
  if (!rule || !tide) return [];
  const cycle = rule.period * 2;
  const out: Tide[] = [];
  let { step, frozen } = tide;
  for (let i = 0; i < n; i++) {
    out.push(tideAt(rule, step));
    if (frozen > 0) frozen--;
    else step = (step + 1) % cycle;
  }
  return out;
}

/** Whether the tile at `index` is a shoal tile of the run's board (boards.json `shoals`). */
export function isShoal(content: Content, state: RunState, index: number): boolean {
  if (!tideRule(content, state)) return false;
  const boardId = mapDef(content, state.map).board;
  return boardId !== null && (content.boards[boardId]?.shoals ?? []).includes(index);
}

/** Whether the tile at `index` is under water right now (a shoal at flood). */
export function submergedTile(content: Content, state: RunState, index: number): boolean {
  return currentTide(content, state) === 'flood' && isShoal(content, state, index);
}

export interface Walk {
  to: number;
  passedGate: boolean;
  /** Every tile stepped on, in order, ending on `to` (submerged tiles are passed over and not listed). */
  path: number[];
}

/** `steps` steps forward from `from`, each one onto the next tile above water. On a map without a tide: plain steps. */
export function walk(content: Content, state: RunState, from: number, steps: number): Walk {
  const size = state.board.length;
  const path: number[] = [];
  let at = from;
  let passedGate = false;
  for (let taken = 0; taken < steps; ) {
    at = (at + 1) % size;
    if (at === 0) passedGate = true;
    if (submergedTile(content, state, at)) continue;
    path.push(at);
    taken++;
  }
  return { to: at, passedGate, path };
}

/** Draws the shoal omen with every natural roll, on tide maps only (other maps keep their rng stream). */
export function drawTideOmen(content: Content, state: RunState, rng: Rng): void {
  if (state.tide && tideRule(content, state)) state.tide.omen = rng.next();
}

/** What a landing on `index` gets from the tide right now: a rarity lift and a sure drop (pity), both read before landing. */
export function shoalBonus(content: Content, state: RunState, index: number): { lift: number; sure: boolean } {
  const rule = tideRule(content, state);
  const tide = state.tide;
  if (!rule || !tide || currentTide(content, state) !== 'ebb' || !isShoal(content, state, index)) return { lift: 0, sure: false };
  return { lift: tide.omen < rule.shoalRarityChance ? rule.shoalRaritySteps : 0, sure: tide.pity };
}

/** Announces the tide as it is now (run start, a turn, a freeze); `forecast`: the next `period` rolls. */
export function tideTurned(content: Content, state: RunState, events: GameEvent[]): void {
  const rule = tideRule(content, state);
  const tide = currentTide(content, state);
  if (!rule || !tide) return;
  events.push({ type: 'TideTurned', tide, forecast: tideForecast(content, state, rule.period) });
}

import type { Content } from '../data/content';
import type { WindRuleDef } from '../data/mapSchema';
import { mapDef } from './maps';
import type { Rng } from './rng';
import { walk, type Walk } from './tide';
import type { GameEvent, RunState, Wind } from './types';

/** The wind rule of the run's map, or null on a map without wind. */
export function windRule(content: Content, state: RunState): WindRuleDef | null {
  return mapDef(content, state.map).wind;
}

/** Steps the wind adds to (or takes from) every move right now; 0 without wind. */
export function windDelta(content: Content, state: RunState): number {
  const rule = windRule(content, state);
  if (!rule || !state.wind) return 0;
  return state.wind.current === 'tailwind' ? rule.tailwindSteps : rule.headwindSteps;
}

/**
 * How far a move with die value `roll` carries the pawn: the roll (after any nudge, force die or warp)
 * plus the wind, never below the rule's minimum. Without wind this is the roll itself.
 */
export function moveSteps(content: Content, state: RunState, roll: number): number {
  const rule = windRule(content, state);
  const delta = windDelta(content, state);
  return rule && delta !== 0 ? Math.max(rule.minSteps, roll + delta) : roll;
}

/** The walk a move with die value `roll` makes: the wind's steps, over the tiles above water (tide maps). */
export function moveWalk(content: Content, state: RunState, roll: number): Walk {
  return walk(content, state, state.position, moveSteps(content, state, roll));
}

/** The tile a move with die value `roll` lands on. Every "where will I land" preview goes through here. */
export function landingIndex(content: Content, state: RunState, roll: number): number {
  return moveWalk(content, state, roll).to;
}

/** Whether a move with die value `roll` walks through the gate. */
export function passesGate(content: Content, state: RunState, roll: number): boolean {
  return moveWalk(content, state, roll).passedGate;
}

function drawWind(rule: WindRuleDef, rng: Rng): Wind {
  return rng.next() < rule.tailwindChance ? 'tailwind' : 'headwind';
}

/**
 * A lap begins: the forecast wind arrives (the first lap draws its own) and the next lap's is drawn.
 * Draws nothing on a map without wind, so such runs keep their rng stream untouched.
 */
export function startLapWind(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const rule = windRule(content, state);
  if (!rule) return;
  const current = state.wind ? state.wind.forecast : drawWind(rule, rng);
  state.wind = { current, forecast: drawWind(rule, rng) };
  events.push({ type: 'WindChanged', wind: current, forecast: state.wind.forecast, source: 'lap' });
}

/** A Wind Vane (or a storm boss's skill) turns this lap's wind around; the forecast stays. */
export function flipWind(state: RunState, events: GameEvent[], source: 'vane' | 'boss' = 'vane'): void {
  if (!state.wind) return;
  state.wind.current = state.wind.current === 'tailwind' ? 'headwind' : 'tailwind';
  events.push({ type: 'WindChanged', wind: state.wind.current, forecast: state.wind.forecast, source });
}

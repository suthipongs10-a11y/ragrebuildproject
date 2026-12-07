import type { Content } from '../data/content';
import type { Rng } from './rng';
import { cwDist, isFrozen, isGate, ringDist, walkWanderer, wandererAt, type PawnRule } from './roamerBoard';
import type { WandererId, WandererIntent, WandererState } from './roamerTypes';
import { submergedTile } from './tide';
import type { GameEvent, RunState } from './types';
import { passesGate } from './wind';

/**
 * Board wanderers (wanderers.json): who turns up at a lap start, and what each means to do on its next turn.
 * The intent is decided one turn ahead and stored on the wanderer, so the board can always show it.
 */

/** A fresh wanderer's intent before its first plan; never planned otherwise, so the first plan is always announced. */
const UNPLANNED: WandererIntent = { kind: 'hidden', dir: 1, steps: 0, path: [] };

const stay = (kind: WandererIntent['kind']): WandererIntent => ({ kind, dir: 1, steps: 0, path: [] });

export const wanderersOn = (content: Content): boolean => content.wanderers.enabled;

export function maxTurnsOf(content: Content, id: WandererId): number {
  return content.wanderers[id].maxTurns;
}

/** How each one walks: which way the pawn counts for it, and whether it swims through flooded shoals. */
export function gait(id: WandererId): { pawn: PawnRule; swims: boolean } {
  if (id === 'tollgnaw') return { pawn: 'stop', swims: true };
  return { pawn: id === 'mossbell' ? 'keepAway' : 'block', swims: false };
}

/** The pawn's next move could cross the gate (its highest face, plus a nudge in hand): pedlar and pest pack up. */
export function gateNear(content: Content, state: RunState): boolean {
  return passesGate(content, state, content.rules.die.max + (state.nudges > 0 ? 1 : 0));
}

/** A move of `steps` in `dir` as it looks from here; nowhere to go reads as 'wait'. */
export function moveIntent(content: Content, state: RunState, w: WandererState, dir: 1 | -1, steps: number): WandererIntent {
  const { pawn, swims } = gait(w.id);
  const walk = walkWanderer(content, state, w, dir, steps, pawn, swims);
  return walk.path.length === 0 ? { kind: 'wait', dir, steps, path: [] } : { kind: 'move', dir, steps, path: walk.path };
}

function planMossbell(content: Content, state: RunState, w: WandererState): WandererIntent {
  const def = content.wanderers.mossbell;
  if (w.visits >= def.maxVisits || w.age >= def.maxTurns - 1 || gateNear(content, state)) return stay('leaving');
  if (w.rest > 0 || (w.age + 1) % def.restEvery === 0) return stay('rest');
  return moveIntent(content, state, w, 1, def.steps);
}

function planTollgnaw(content: Content, state: RunState, w: WandererState): WandererIntent {
  const def = content.wanderers.tollgnaw;
  if (w.age >= def.maxTurns - 1 || gateNear(content, state)) return stay('escaping');
  if (w.rest > 0) return stay('rest');
  if ((w.age + 1) % def.sniffEvery === 0) return stay('sniff');
  // The shorter arc to the pawn; a tie goes counter-clockwise.
  const ahead = cwDist(state, w.tile, state.position);
  return moveIntent(content, state, w, ahead < state.board.length - ahead ? 1 : -1, def.steps);
}

function planHare(content: Content, state: RunState, rng: Rng, w: WandererState): WandererIntent {
  const def = content.wanderers.glimmerhare;
  if (w.age >= def.maxTurns - 1) return stay('fading');
  const behind = cwDist(state, state.position, w.tile);
  if (behind < 1 || behind > def.fleeRange) return stay('wait');
  return moveIntent(content, state, w, 1, rng.int(def.fleeStepsMin, def.fleeStepsMax));
}

export function planIntent(content: Content, state: RunState, rng: Rng, w: WandererState): WandererIntent {
  if (w.id === 'mossbell') return planMossbell(content, state, w);
  if (w.id === 'tollgnaw') return planTollgnaw(content, state, w);
  return planHare(content, state, rng, w);
}

export function announceIntent(content: Content, w: WandererState, events: GameEvent[]): void {
  events.push({ type: 'WandererIntent', id: w.id, tile: w.tile, intent: structuredClone(w.intent), turnsLeft: Math.max(1, maxTurnsOf(content, w.id) - w.age) });
}

/** Decides one wanderer's next move again and announces it when it changed. */
export function replan(content: Content, state: RunState, rng: Rng, w: WandererState, events: GameEvent[]): void {
  const before = JSON.stringify(w.intent);
  w.intent = planIntent(content, state, rng, w);
  if (JSON.stringify(w.intent) !== before) announceIntent(content, w, events);
}

/** Wanderers on the board in move order. */
export function inMoveOrder(content: Content, state: RunState): WandererState[] {
  return content.wanderers.moveOrder.flatMap((id) => state.wanderers.filter((w) => w.id === id));
}

/** End of a turn: every wanderer decides its next move (announced when it changed). */
export function planWanderers(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  for (const w of inMoveOrder(content, state)) replan(content, state, rng, w, events);
}

/** Tiles a wanderer may appear on: open, far enough from the pawn both ways (the hare: in the far half of the ring). */
function spawnTiles(content: Content, state: RunState, id: WandererId): number[] {
  const near = id === 'glimmerhare' ? Math.max(content.wanderers.minSpawnDistance, Math.floor(state.board.length / 4)) : content.wanderers.minSpawnDistance;
  return state.board.flatMap((_, i) => {
    const open = !isGate(content, state, i) && !isFrozen(state, i) && !submergedTile(content, state, i) && !wandererAt(state, i);
    return open && ringDist(state, i, state.position) >= near ? [i] : [];
  });
}

function mayAppear(content: Content, state: RunState, id: WandererId): boolean {
  const def = content.wanderers[id];
  if (!def.enabled || state.lap < def.minLap || state.wanderers.some((w) => w.id === id)) return false;
  if (id === 'tollgnaw') return state.gold >= content.wanderers.tollgnaw.minPlayerGold;
  if (id === 'glimmerhare') return state.hareLap === 0 || state.lap - state.hareLap > content.wanderers.glimmerhare.cooldownLaps;
  return true;
}

/** A lap begins: each wanderer that may appear rolls its chance (draws nothing for one that may not). */
export function spawnWanderers(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  if (!wanderersOn(content)) return;
  for (const id of content.wanderers.moveOrder) {
    if (!mayAppear(content, state, id) || rng.next() * 100 >= content.wanderers[id].spawnChancePct) continue;
    const tiles = spawnTiles(content, state, id);
    const tile = tiles[rng.int(0, Math.max(0, tiles.length - 1))];
    if (tile === undefined) continue;
    state.wanderers.push({ id, tile, age: 0, intent: { ...UNPLANNED }, visits: 0, sack: 0, rest: 0, sprig: false });
    if (id === 'glimmerhare') state.hareLap = state.lap;
    events.push({ type: 'WandererSpawned', id, tile, lap: state.lap });
  }
}

/** Takes a wanderer off the board. */
export function leaveBoard(state: RunState, w: WandererState, reason: Extract<GameEvent, { type: 'WandererLeft' }>['reason'], events: GameEvent[]): void {
  state.wanderers = state.wanderers.filter((other) => other !== w);
  events.push({ type: 'WandererLeft', id: w.id, tile: w.tile, reason, goldLost: reason === 'escaped' ? w.sack : 0 });
}

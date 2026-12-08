import type { Content } from '../data/content';
import { submergedTile } from './tide';
import type { BlockReason, WandererState } from './roamerTypes';
import type { RunState } from './types';

/** Ring geometry and tile rules shared by the purse and the wanderers. */

/** One step from `at` in `dir` around the ring. */
export const stepFrom = (state: RunState, at: number, dir: 1 | -1): number => (at + dir + state.board.length) % state.board.length;

/** Steps clockwise from `from` to `to` (0 when they are the same tile). */
export const cwDist = (state: RunState, from: number, to: number): number => (to - from + state.board.length) % state.board.length;

/** Steps between two tiles the short way round. */
export const ringDist = (state: RunState, a: number, b: number): number => Math.min(cwDist(state, a, b), cwDist(state, b, a));

export function isGate(content: Content, state: RunState, index: number): boolean {
  const tile = state.board[index];
  return tile !== undefined && content.tiles[tile.tileId]?.type === 'gate';
}

export const isFrozen = (state: RunState, index: number): boolean => state.board[index]?.frost === 'frozen';

export const wandererAt = (state: RunState, index: number, except?: WandererState): WandererState | undefined =>
  state.wanderers.find((w) => w.tile === index && w !== except);

/** A tile anything may settle on: not the gate, not frozen, not under water, not the pawn's, not a wanderer's. */
export function openTile(content: Content, state: RunState, index: number): boolean {
  return !isGate(content, state, index) && !isFrozen(state, index) && !submergedTile(content, state, index) && index !== state.position && !wandererAt(state, index);
}

/** The first tile from `start` (itself included) going `dir` that passes `ok`; null when no tile on the ring does. */
export function firstFrom(state: RunState, start: number, dir: 1 | -1, ok: (index: number) => boolean): number | null {
  let at = start;
  for (let i = 0; i < state.board.length; i++) {
    if (ok(at)) return at;
    at = stepFrom(state, at, dir);
  }
  return null;
}

/** The tiles walked from `from` (exclusive) to `to` (inclusive) going `dir`. */
export function pathBetween(state: RunState, from: number, to: number, dir: 1 | -1): number[] {
  const path: number[] = [];
  for (let at = from; at !== to; ) {
    at = stepFrom(state, at, dir);
    path.push(at);
  }
  return path;
}

/** How a wanderer treats the pawn on its way: stops on it (Tollgnaw), will not go onto it, or keeps a tile away (Mossbell). */
export type PawnRule = 'stop' | 'block' | 'keepAway';

export interface WanderWalk {
  path: number[];
  to: number;
  /** What stopped it short (the last obstacle met), or null. */
  blocked: { at: number; reason: BlockReason } | null;
  /** It walked onto the pawn's tile (PawnRule 'stop'). */
  metPawn: boolean;
}

/**
 * Up to `steps` steps in `dir`. Frozen tiles are walls; submerged shoals too unless it `swims`; the pawn per `pawn`.
 * Other wanderers and the gate may be walked through but never stopped on: it then stops one step short (or more).
 */
export function walkWanderer(content: Content, state: RunState, w: WandererState, dir: 1 | -1, steps: number, pawn: PawnRule, swims: boolean): WanderWalk {
  const path: number[] = [];
  let blocked: WanderWalk['blocked'] = null;
  let at = w.tile;
  for (let i = 0; i < steps; i++) {
    const next = stepFrom(state, at, dir);
    const reason = wallAt(content, state, next, pawn, swims);
    if (reason) {
      blocked = { at: next, reason };
      break;
    }
    path.push(next);
    at = next;
    if (pawn === 'stop' && next === state.position) return { path, to: next, blocked: null, metPawn: true };
  }
  // It may cross the gate or another wanderer, but not end its walk there.
  for (let last = path[path.length - 1]; last !== undefined; last = path[path.length - 1]) {
    const reason: BlockReason | null = isGate(content, state, last) ? 'gate' : wandererAt(state, last, w) ? 'occupied' : null;
    if (!reason) break;
    blocked = { at: last, reason };
    path.pop();
  }
  return { path, to: path[path.length - 1] ?? w.tile, blocked, metPawn: false };
}

function wallAt(content: Content, state: RunState, index: number, pawn: PawnRule, swims: boolean): BlockReason | null {
  if (isFrozen(state, index)) return 'frozen';
  if (!swims && submergedTile(content, state, index)) return 'flooded';
  if (pawn === 'block' && index === state.position) return 'pawn';
  if (pawn === 'keepAway' && ringDist(state, index, state.position) <= 1) return 'pawn';
  return null;
}

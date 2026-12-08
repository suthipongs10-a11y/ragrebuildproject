import type { Content } from '../data/content';
import { changeGold } from './instant';
import { cwDist, firstFrom, openTile, pathBetween, stepFrom, walkWanderer, type WanderWalk } from './roamerBoard';
import type { LeaveReason, WandererState } from './roamerTypes';
import { submergedTile } from './tide';
import type { GameEvent, RunState } from './types';
import { gait, inMoveOrder, leaveBoard } from './wanderers';

const PERCENT = 100;

/** The wanderers' own turn, after the landed tile and before the fight: each carries out the intent it showed. */
export function actWanderers(content: Content, state: RunState, events: GameEvent[]): void {
  for (const w of inMoveOrder(content, state)) actOne(content, state, w, events);
}

/** Why a wanderer showing a going intent goes. */
function goingReason(content: Content, w: WandererState): LeaveReason {
  if (w.id === 'tollgnaw') return 'escaped';
  if (w.id === 'glimmerhare') return 'faded';
  const def = content.wanderers.mossbell;
  return w.visits >= def.maxVisits ? 'visits' : w.age >= def.maxTurns - 1 ? 'timeout' : 'gate';
}

function actOne(content: Content, state: RunState, w: WandererState, events: GameEvent[]): void {
  // The pawn crossed the gate this turn: the pedlar and the pest never stay for a gate fight; the hare lies low.
  if (state.turnState.passedGate) {
    if (w.id === 'glimmerhare') events.push({ type: 'WandererIdled', id: w.id, tile: w.tile, kind: 'hidden' });
    else leaveBoard(state, w, w.id === 'tollgnaw' ? 'escaped' : 'gate', events);
    return;
  }
  const { kind } = w.intent;
  if (kind === 'leaving' || kind === 'escaping' || kind === 'fading') return leaveBoard(state, w, goingReason(content, w), events);
  if (kind === 'move') walkIntent(content, state, w, events);
  else {
    events.push({ type: 'WandererIdled', id: w.id, tile: w.tile, kind: kind === 'hidden' ? 'wait' : kind });
    if (kind === 'rest') w.rest = Math.max(0, w.rest - 1);
  }
  w.age++;
}

function announceWalk(w: WandererState, from: number, walk: WanderWalk, cause: 'self' | 'flee', events: GameEvent[]): void {
  if (walk.path.length > 0) events.push({ type: 'WandererMoved', id: w.id, from, to: walk.to, path: walk.path, cause });
  if (walk.blocked) events.push({ type: 'WandererBlocked', id: w.id, tile: walk.to, at: walk.blocked.at, reason: walk.blocked.reason });
}

/** Walks the shown direction and steps from where it stands now; what is in the way is met as it is now. */
function walkIntent(content: Content, state: RunState, w: WandererState, events: GameEvent[]): void {
  const { pawn, swims } = gait(w.id);
  const walk = walkWanderer(content, state, w, w.intent.dir, w.intent.steps, pawn, swims);
  const from = w.tile;
  w.tile = walk.to;
  announceWalk(w, from, walk, 'self', events);
  if (walk.metPawn) steal(content, state, w, events);
}

/** Tollgnaw reached the pawn: a share of the gold goes into its sack, then it hops away and rests. */
function steal(content: Content, state: RunState, w: WandererState, events: GameEvent[]): void {
  const def = content.wanderers.tollgnaw;
  const want = Math.min(def.stealMax, Math.max(def.stealMin, Math.round((state.gold * def.stealPct) / PERCENT)));
  const gold = Math.min(state.gold, want);
  w.sack += gold;
  events.push({ type: 'TollgnawStole', tile: w.tile, gold, sackTotal: w.sack });
  changeGold(content, state, -gold, 'stolen', events);
  const from = w.tile;
  const flee = walkWanderer(content, state, w, w.intent.dir === 1 ? -1 : 1, def.fleeSteps, 'block', true);
  w.tile = flee.to;
  announceWalk(w, from, flee, 'flee', events);
  w.rest = def.restAfterSteal;
}

/**
 * The tide just turned: Mossbell and the hare do not stand in water. Mossbell steps on clockwise to the nearest
 * dry tile, the hare away from the pawn. Tollgnaw swims and stays.
 */
export function stepOffFlood(content: Content, state: RunState, events: GameEvent[]): void {
  for (const w of inMoveOrder(content, state)) {
    if (gait(w.id).swims || !submergedTile(content, state, w.tile)) continue;
    const half = state.board.length / 2;
    const dir: 1 | -1 = w.id === 'mossbell' || cwDist(state, state.position, w.tile) <= half ? 1 : -1;
    const to = firstFrom(state, stepFrom(state, w.tile, dir), dir, (i) => openTile(content, state, i));
    if (to === null) continue;
    const from = w.tile;
    w.tile = to;
    events.push({ type: 'WandererMoved', id: w.id, from, to, path: pathBetween(state, from, to, dir), cause: 'tide' });
  }
}

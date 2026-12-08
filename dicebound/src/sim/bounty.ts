import type { Content } from '../data/content';
import type { BountyLapDef } from '../data/bountySchema';
import { gainDust } from './forge';
import { shatterKind } from './frostcrust';
import { applyInstant, changeGold } from './instant';
import { nudgeOptions } from './nudge';
import type { Rng } from './rng';
import { firstFrom, isFrozen, openTile, pathBetween } from './roamerBoard';
import type { BountyReward, BountyState, ClaimVia } from './roamerTypes';
import { submergedTile } from './tide';
import type { GameEvent, RunState } from './types';
import { landingIndex } from './wind';

const PERCENT = 100;

/**
 * The Gadabout Purse (bounty.json): placed a few tiles ahead of the pawn, it grows while nobody claims it, moves on
 * when it expires, slides off a tile that freezes or floods, and pays whoever ends a move on it.
 */

export const bountyOn = (content: Content): boolean => content.bounty.enabled;

/** The byLap row for `lap`: the last one it has reached. */
function lapRow(content: Content, lap: number): BountyLapDef {
  const rows = content.bounty.byLap;
  return rows.filter((row) => row.lap <= lap).pop() ?? (rows[0] as BountyLapDef);
}

/** What claiming `bounty` pays right now (before any tarnish). */
export function bountyReward(content: Content, state: RunState, bounty: BountyState): BountyReward {
  const row = lapRow(content, state.lap);
  const tile = state.board[bounty.tile];
  return {
    gold: row.gold,
    dust: row.dust + bounty.stacks * content.bounty.growth.dustPerStack,
    rerolls: row.rerolls,
    dustKind: shatterKind(content, tile?.tileId ?? ''),
  };
}

/** Turns left before an unclaimed purse moves on, counting the coming one. */
function turnsLeft(content: Content, state: RunState, bounty: BountyState): number {
  return Math.max(1, content.bounty.expireTurns - Math.max(0, state.turn - bounty.sinceTurn));
}

/**
 * Puts the purse on a fresh tile `placeMinDist`..`placeMaxDist` ahead of the pawn (stepping on past tiles it may not
 * use), with no stacks. `duringTurn`: placed while a turn resolves, so it first grows at the end of the next one.
 */
export function placeBounty(content: Content, state: RunState, rng: Rng, reason: 'start' | 'claim' | 'expire', duringTurn: boolean, events: GameEvent[]): void {
  const { placeMinDist, placeMaxDist } = content.bounty;
  const from = state.bounty?.tile ?? null;
  const start = (state.position + rng.int(placeMinDist, placeMaxDist)) % state.board.length;
  const tile = firstFrom(state, start, 1, (i) => openTile(content, state, i));
  if (tile === null) return;
  state.bounty = { tile, stacks: 0, sinceTurn: state.turn + (duringTurn ? 1 : 0) };
  announce(content, state, from, reason, events);
}

function announce(content: Content, state: RunState, from: number | null, reason: Extract<GameEvent, { type: 'BountyPlaced' }>['reason'], events: GameEvent[]): void {
  const bounty = state.bounty;
  if (!bounty) return;
  const path = from === null || from === bounty.tile ? [] : pathBetween(state, from, bounty.tile, 1);
  events.push({ type: 'BountyPlaced', tile: bounty.tile, fromTile: from, path, reason, stacks: bounty.stacks, reward: bountyReward(content, state, bounty), turnsLeft: turnsLeft(content, state, bounty) });
}

/** Its tile froze or went under water: it slides forward to the next tile it may use, keeping its stacks. */
export function slideBounty(content: Content, state: RunState, events: GameEvent[]): void {
  const bounty = state.bounty;
  if (!bounty) return;
  const reason = isFrozen(state, bounty.tile) ? 'freeze' : submergedTile(content, state, bounty.tile) ? 'tide' : null;
  if (!reason) return;
  const tile = firstFrom(state, bounty.tile, 1, (i) => openTile(content, state, i));
  if (tile === null) return;
  const from = bounty.tile;
  bounty.tile = tile;
  announce(content, state, from, reason, events);
}

/** A turn ended unclaimed: one more stack (capped); after `expireTurns` such turns it moves on with none. */
export function growBounty(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const bounty = state.bounty;
  if (!bounty || state.turn < bounty.sinceTurn) return;
  const { growth, expireTurns } = content.bounty;
  bounty.stacks = Math.min(growth.maxStacks, bounty.stacks + 1);
  if (state.turn - bounty.sinceTurn + 1 >= expireTurns) {
    placeBounty(content, state, rng, 'expire', true, events);
    return;
  }
  events.push({ type: 'BountyGrew', tile: bounty.tile, stacks: bounty.stacks, reward: bountyReward(content, state, bounty), turnsLeft: turnsLeft(content, state, bounty) - 1 });
}

/** After a roll or reroll: which moves would end on the purse. */
export function bountyReach(content: Content, state: RunState, events: GameEvent[]): void {
  const bounty = state.bounty;
  const roll = state.turnState.roll;
  if (!bounty || roll === null) return;
  const { min, max } = content.rules.die;
  const claimFaces: number[] = [];
  for (let face = min; face <= max; face++) if (landingIndex(content, state, face) === bounty.tile) claimFaces.push(face);
  const nudgeFaces = nudgeOptions(content, state).flatMap((o) => (o.tileIndex === bounty.tile ? [o.value] : []));
  const claims = !state.turnState.warp && landingIndex(content, state, roll) === bounty.tile;
  events.push({ type: 'BountyReach', tile: bounty.tile, claimFaces, nudgeFaces, forceable: state.forceDice > 0 && claimFaces.length > 0, claims });
}

/** The move ended on the purse: pay it (a force die only in part, never doubled by a crit) and place a new one. */
export function claimBounty(content: Content, state: RunState, rng: Rng, via: ClaimVia, wind: boolean, events: GameEvent[]): void {
  const bounty = state.bounty;
  if (!bounty) return;
  if (wind && !content.bounty.windClaims) return;
  const full = bountyReward(content, state, bounty);
  const tarnished = via === 'force';
  const { goldPct, dustPct, rerolls } = content.bounty.force;
  const reward = tarnished ? { ...full, gold: Math.floor((full.gold * goldPct) / PERCENT), dust: Math.floor((full.dust * dustPct) / PERCENT), rerolls: Math.min(full.rerolls, rerolls) } : full;
  events.push({ type: 'BountyClaimed', tile: bounty.tile, lap: state.lap, via, wind, tarnished, reward });
  changeGold(content, state, reward.gold, 'bounty', events, false);
  if (reward.rerolls > 0) {
    applyInstant(content, state, { kind: 'reroll', value: reward.rerolls }, 'effect', events);
    state.turnState.bountyRerolls = (state.turnState.bountyRerolls ?? 0) + reward.rerolls;
  }
  gainDust(state, reward.dustKind, reward.dust, 'bounty', events);
  placeBounty(content, state, rng, 'claim', true, events);
}

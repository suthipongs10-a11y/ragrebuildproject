import type { Content } from '../data/content';
import type { TileEffect } from '../data/gameSchema';
import { grantLandingDrop } from './drops';
import { gainDust } from './forge';
import { changeGold } from './instant';
import { liftRarity } from './items';
import { omenLevel } from './rarity';
import type { Rng } from './rng';
import { currentTide, freshTide, isShoal, submergedTile, tideForecast, tideRule, tideTurned } from './tide';
import { formation, maxHp } from './team';
import type { GameEvent, RunState } from './types';

const PERCENT = 100;

/** The tide's run memory: created as a tide map's run starts (and announced). Nothing on other maps. */
export function startTide(content: Content, state: RunState, events: GameEvent[]): void {
  if (!tideRule(content, state)) return;
  state.tide = freshTide();
  tideTurned(content, state, events);
}

/** A new lap: the buoy can be used again, and a second lap in a row without a shoal landing arms the pity. */
export function startLapTide(content: Content, state: RunState, events: GameEvent[]): void {
  const rule = tideRule(content, state);
  const tide = state.tide;
  if (!rule || !tide) return;
  tide.dryLaps = tide.shoalLanded ? 0 : tide.dryLaps + 1;
  if (tide.dryLaps >= rule.pityLaps) {
    tide.dryLaps = 0;
    if (!tide.pity) events.push({ type: 'ShoalPity' });
    tide.pity = true;
  }
  tide.shoalLanded = false;
  tide.buoyUsed = false;
}

/** After a landing on `index` has resolved: a shoal landing at ebb is remembered and uses up the pity (read before landing). */
export function noteLanding(content: Content, state: RunState, index: number): void {
  const tide = state.tide;
  if (!tide || currentTide(content, state) !== 'ebb' || !isShoal(content, state, index)) return;
  tide.shoalLanded = true;
  tide.pity = false;
}

/**
 * A turn is over: the tide moves on one roll (unless a buoy holds it) and is announced when it turns.
 * Returns true when the flood just came in under the pawn (it stands on a shoal): the caller sweeps it.
 */
export function tideAfterTurn(content: Content, state: RunState, events: GameEvent[]): boolean {
  const rule = tideRule(content, state);
  const tide = state.tide;
  if (!rule || !tide) return false;
  const before = currentTide(content, state);
  if (tide.frozen > 0) tide.frozen--;
  else tide.step = (tide.step + 1) % (rule.period * 2);
  const after = currentTide(content, state);
  if (after === before) return false;
  tideTurned(content, state, events);
  return after === 'flood' && isShoal(content, state, state.position);
}

/**
 * Where the flood carries a pawn on a shoal: the `sweptDryTiles`-th dry tile ahead, but never onto or past the gate
 * (it stops on the last dry tile before it). Null when no dry tile lies between the pawn and the gate.
 */
export function sweepTarget(content: Content, state: RunState): number | null {
  const rule = tideRule(content, state);
  if (!rule) return null;
  let found: number | null = null;
  let count = 0;
  for (let at = state.position + 1; at < state.board.length && count < rule.sweptDryTiles; at++) {
    if (submergedTile(content, state, at)) continue;
    found = at;
    count++;
  }
  return found;
}

/** `count` dry tiles back from `from`, never onto or behind the gate (it stops on the first tile after it). */
export function dragTarget(content: Content, state: RunState, from: number, count: number): number {
  let to = from;
  let left = count;
  for (let at = from - 1; at > 0 && left > 0; at--) {
    if (submergedTile(content, state, at)) continue;
    to = at;
    left--;
  }
  return to;
}

type TideTile = Extract<TileEffect, { kind: 'pearl_bed' | 'lantern_buoy' | 'undertow_drain' }>;

/**
 * A tide tile resolves. `boost`: what the landing multiplies gifts by (a crit, a molten tile). Returns where an
 * Undertow Drain at flood drags the pawn (the caller moves it and resolves that tile), else null.
 */
export function landTideTile(content: Content, state: RunState, rng: Rng, effect: TideTile, stars: number, boost: number, events: GameEvent[]): number | null {
  const index = state.position;
  const value = effect.values[stars - 1] ?? 0;
  const tide = currentTide(content, state);
  switch (effect.kind) {
    case 'pearl_bed': {
      if (tide !== 'ebb') {
        events.push({ type: 'PearlBedResolved', index, result: { kind: 'none' } });
        return null;
      }
      const roll = rng.next();
      if (roll < effect.dustChance) {
        const amount = Math.round(value * boost);
        events.push({ type: 'PearlBedResolved', index, result: { kind: 'dust', amount } });
        gainDust(state, effect.dust, amount, 'pearl_bed', events);
      } else if (roll < effect.dustChance + effect.itemChance) {
        events.push({ type: 'PearlBedResolved', index, result: { kind: 'item' } });
        const rarity = liftRarity(omenLevel(content, state, stars), effect.itemLift);
        grantLandingDrop(content, state, rng, { rarity, source: 'tile', slot: effect.itemSlot, plain: false }, index, events);
      } else {
        const front = formation(content, state)[0];
        const damage = front ? Math.min(front.hp - 1, Math.round((maxHp(content, state, front) * effect.clamPct) / PERCENT)) : 0;
        if (front && damage > 0) front.hp -= damage;
        events.push({ type: 'PearlBedResolved', index, result: front && damage > 0 ? { kind: 'clam', uid: front.uid, damage } : { kind: 'none' } });
      }
      return null;
    }
    case 'lantern_buoy': {
      const memory = state.tide;
      if (!memory || memory.buoyUsed || value <= 0) return null;
      memory.buoyUsed = true;
      memory.frozen = value;
      // The roll being played already had its tide: the forecast starts with the next one.
      events.push({ type: 'TideFrozen', rolls: value, forecast: tideForecast(content, state, (tideRule(content, state)?.period ?? 0) + 1).slice(1) });
      return null;
    }
    case 'undertow_drain':
      if (tide === 'flood') return dragTarget(content, state, index, rng.int(effect.dragMin, effect.dragMax));
      changeGold(content, state, value * boost, 'tile', events);
      return null;
  }
}

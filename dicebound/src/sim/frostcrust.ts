import type { Content } from '../data/content';
import type { DustId } from '../data/itemSchema';
import type { FrostcrustRuleDef } from '../data/mapSchema';
import { gainDust } from './forge';
import { mapDef } from './maps';
import { tileDropSlot } from './rarity';
import type { Rng } from './rng';
import { formation, maxHp } from './team';
import type { FrostcrustState, GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;

/**
 * Frostcrust, a board rule (maps.json `frostcrust`): tiles freeze each lap, a frozen landing shatters into dust
 * and leaves the tile molten, and a molten landing pays out several times over at the price of a burn.
 */

/** The frostcrust rule of the run's map, or null on a map without one. */
export function frostRule(content: Content, state: RunState): FrostcrustRuleDef | null {
  return mapDef(content, state.map).frostcrust ?? null;
}

/** The run's frostcrust memory (created on first use, so maps without frost never carry it). */
function frostState(state: RunState): FrostcrustState {
  state.frostcrust ??= { burned: {}, moltenAtGate: 0 };
  return state.frostcrust;
}

/** Tiles that may freeze: never the gate, never a bazaar, never the tile under the pawn. */
function freezable(content: Content, state: RunState): number[] {
  return state.board.flatMap((tile, index) => {
    const def = content.tiles[tile.tileId];
    return def && def.type !== 'gate' && def.effect.kind !== 'shop' && index !== state.position ? [index] : [];
  });
}

/**
 * A lap begins: last lap's unused molten tiles fade, old frost melts, burns start over, and `frozenCount`
 * random tiles freeze. Draws nothing on a map without frostcrust, so other maps keep their rng stream.
 */
export function startLapFrost(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const rule = frostRule(content, state);
  if (!rule) return;
  const faded: number[] = [];
  state.board.forEach((tile, index) => {
    if (tile.frost === 'molten') faded.push(index);
    delete tile.frost;
  });
  const frost = frostState(state);
  frost.burned = {};
  frost.moltenAtGate = 0;
  const open = freezable(content, state);
  const indices: number[] = [];
  while (indices.length < rule.frozenCount && open.length > 0) indices.push(...open.splice(rng.int(0, open.length - 1), 1));
  indices.sort((a, b) => a - b);
  for (const index of indices) {
    const tile = state.board[index];
    if (tile) tile.frost = 'frozen';
  }
  events.push({ type: 'TilesFrozen', indices, faded });
}

/** The gate fight is about to start: count the molten tiles the player left unused (a boss's blast reads it). */
export function countMoltenAtGate(content: Content, state: RunState): void {
  if (!frostRule(content, state)) return;
  frostState(state).moltenAtGate = state.board.filter((tile) => tile.frost === 'molten').length;
}

/** Unused molten tiles counted as this lap's gate fight began (0 off frostcrust maps). */
export const moltenAtGate = (state: RunState): number => state.frostcrust?.moltenAtGate ?? 0;

/** The dust a tile shatters into: the kind of its drop slot, accessory (gem) for tiles without one. */
export function shatterKind(content: Content, tileId: string): DustId {
  return content.items.forge.dustBySlot[tileDropSlot(content, tileId) ?? 'accessory'];
}

/** A frozen tile was landed on: nothing else happens, it gives its dust and turns molten. */
export function shatterTile(content: Content, state: RunState, index: number, events: GameEvent[]): void {
  const rule = frostRule(content, state);
  const tile = state.board[index];
  if (!rule || !tile) return;
  const dust = shatterKind(content, tile.tileId);
  tile.frost = 'molten';
  events.push({ type: 'TileShattered', index, dust, amount: rule.shatterDust });
  gainDust(state, dust, rule.shatterDust, 'shatter', events);
}

/** How many times a landing on `index` pays out: the molten multiplier on a molten tile, else 1. */
export function moltenMultiplier(content: Content, state: RunState, index: number): number {
  const rule = frostRule(content, state);
  return rule && state.board[index]?.frost === 'molten' ? rule.moltenMultiplier : 1;
}

/**
 * Burns `units` for `pct`% of their max HP from the board: never below 1 HP, and never past the lap's cap
 * (boardBurnCapPct) counted per unit. Returns nothing; announces what landed.
 */
export function boardBurn(content: Content, state: RunState, units: UnitState[], pct: number, source: 'molten' | 'slag_vent', events: GameEvent[]): void {
  const rule = frostRule(content, state);
  if (!rule) return;
  const frost = frostState(state);
  const amounts: Array<{ uid: number; amount: number }> = [];
  for (const unit of units) {
    if (unit.hp <= 0) continue;
    const taken = frost.burned[unit.uid] ?? 0;
    const share = Math.min(pct, rule.boardBurnCapPct - taken);
    if (share <= 0) continue;
    frost.burned[unit.uid] = taken + share;
    const amount = Math.min(unit.hp - 1, Math.round((maxHp(content, state, unit) * share) / PERCENT));
    if (amount <= 0) continue;
    unit.hp -= amount;
    amounts.push({ uid: unit.uid, amount });
  }
  if (amounts.length > 0) events.push({ type: 'BoardBurn', source, amounts });
}

/** A molten tile has paid out: it burns the front unit and goes back to plain. */
export function spendMolten(content: Content, state: RunState, index: number, events: GameEvent[]): void {
  const rule = frostRule(content, state);
  const tile = state.board[index];
  if (!rule || !tile) return;
  delete tile.frost;
  events.push({ type: 'TileMoltenUsed', index, multiplier: rule.moltenMultiplier });
  const front = formation(content, state)[0];
  if (front) boardBurn(content, state, [front], rule.moltenBurnPct, 'molten', events);
}

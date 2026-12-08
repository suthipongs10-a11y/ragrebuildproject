import type { Content } from '../data/content';
import type { TileDef } from '../data/gameSchema';
import { applyChain, chainHops } from './chain';
import { comboTileBoost } from './combos';
import { drawFate, openShop } from './extras';
import { applyInstant, changeGold, feedJackpot } from './instant';
import { discounted, mod } from './mods';
import type { Rng } from './rng';
import { grantLandingDrop } from './drops';
import { landingDrop } from './rarity';
import { raiseSkill } from './skillLevels';
import { flashRule, hasRule, ruleValue } from './charmRules';
import { fireCharms, markVisit, visitedThisLap } from './charms';
import { gainUnitXp, keepHpShare } from './team';
import { runRule } from './difficulty';
import { lapDef } from './waves';
import { flipWind } from './wind';
import { moltenMultiplier, shatterTile, spendMolten } from './frostcrust';
import { strikeAnvil, ventSlag } from './forgeTiles';
import { landTideTile, noteLanding } from './tideBoard';
import type { Combo, GameEvent, RunState, TileState } from './types';

/** How the pawn came to a tile: a move, swept by the flood after the turn (no bazaar opens), or dragged by an undertow. */
export type Landing = 'move' | 'swept' | 'dragged';

const PERCENT = 100;

export function tileDef(content: Content, tile: TileState): TileDef {
  const def = content.tiles[tile.tileId];
  if (!def) throw new Error(`unknown tile "${tile.tileId}"`);
  return def;
}

export function currentTile(state: RunState): TileState {
  const tile = state.board[state.position];
  if (!tile) throw new Error(`pawn is off the board at ${state.position}`);
  return tile;
}

/** Gold needed to raise the tile under the pawn by one star, or null if it cannot be raised. */
export function upgradeCost(content: Content, state: RunState): number | null {
  const tile = currentTile(state);
  if (!tileDef(content, tile).upgradable || tile.stars >= content.rules.maxStars) return null;
  const base = content.rules.upgradeCosts[tile.stars - 1];
  return base === undefined ? null : discounted(content, base, mod(content, state, 'upgradeDiscountPct'));
}

/**
 * Applies the tile under the pawn, then arcs into the tiles it chains to, then hands over any item the
 * landing drops. A crit roll (and a pair) multiplies what the landed tile gives, never what it takes,
 * and never what a link gives.
 */
export function applyTile(content: Content, state: RunState, rng: Rng, events: GameEvent[], combo: Combo | null = null, landing: Landing = 'move'): void {
  const index = state.position;
  let dragTo: number | null = null;
  const revisit = visitedThisLap(state, index);
  const tile = currentTile(state);
  const type = tileDef(content, tile).type;
  // Frostcrust: a frozen tile gives nothing but its dust (no effect, arc or drop) and turns molten.
  if (tile.frost === 'frozen') {
    events.push({ type: 'TileLanded', index, tileId: tile.tileId, stars: tile.stars });
    shatterTile(content, state, index, events);
  } else {
    // Read before anything springs or changes: the arc and the drop are the ones the player was shown.
    const hops = chainHops(content, state, index);
    const drop = landingDrop(content, state, index, combo);
    const times = moltenMultiplier(content, state, index);
    dragTo = landTile(content, state, rng, events, combo, revisit, times, landing);
    applyChain(content, state, hops, events);
    for (let i = 0; drop && i < times; i++) grantLandingDrop(content, state, rng, drop, index, events);
    if (times > 1) spendMolten(content, state, index, events);
  }
  noteLanding(content, state, index);
  markVisit(state, index);
  fireCharms(content, state, rng, 'land', { tileType: type, revisit }, events);
  // An Undertow Drain at flood: the pawn is dragged back and that tile resolves too.
  if (dragTo !== null && dragTo !== index) {
    state.position = dragTo;
    events.push({ type: 'PawnDragged', from: index, to: dragTo });
    applyTile(content, state, rng, events, null, 'dragged');
  }
}

/** What a charm multiplies a landing's gifts by: revisit_boost on a tile already landed on this lap. */
function charmTileBoost(content: Content, state: RunState, revisit: boolean, events: GameEvent[]): number {
  if (!revisit || !hasRule(content, state, 'revisit_boost')) return 1;
  flashRule(content, state, 'revisit_boost', events);
  return ruleValue(content, state, 'revisit_boost');
}

/** Harm raised by the run level's riskHarmPct (risk tiles and hazards). */
function harsher(content: Content, state: RunState, value: number): number {
  const pct = runRule(content, state, 'riskHarmPct');
  return pct > 0 ? value * (1 + pct / PERCENT) : value;
}

/** A risk tile's harm, raised by the run level, after risk_ward (percent off, never past all of it). */
function wardedHarm(content: Content, state: RunState, type: TileDef['type'], base: number, events: GameEvent[]): number {
  const value = type === 'risk' ? harsher(content, state, base) : base;
  const ward = type === 'risk' ? Math.min(PERCENT, ruleValue(content, state, 'risk_ward')) : 0;
  if (ward <= 0) return value;
  flashRule(content, state, 'risk_ward', events);
  return value * (1 - ward / PERCENT);
}

/**
 * `molten`: how many times over a molten tile pays its gifts (1 = not molten); harm is never multiplied.
 * Returns where an Undertow Drain drags the pawn, else null.
 */
function landTile(content: Content, state: RunState, rng: Rng, events: GameEvent[], combo: Combo | null, revisit: boolean, molten: number, landing: Landing): number | null {
  const tile = currentTile(state);
  const def = tileDef(content, tile);
  const effect = def.effect;
  events.push({ type: 'TileLanded', index: state.position, tileId: tile.tileId, stars: tile.stars });
  // Profitable misfortune (Bone Chip tree): stepping on a risk tile or a hazard pays.
  if (tile.hazard || def.type === 'risk') changeGold(content, state, mod(content, state, 'hazardGold'), 'tile', events);
  // Hazards are sprung by whoever lands on them, then they are gone.
  const hazard = tile.hazard ? content.hazards[tile.hazard] : undefined;
  if (hazard) {
    tile.hazard = null;
    events.push({ type: 'HazardTriggered', index: state.position, kind: hazard.id });
    for (const instant of hazard.instants) applyInstant(content, state, instant.kind === 'damage_pct' ? { ...instant, value: harsher(content, state, instant.value) } : instant, 'effect', events);
    if (hazard.blocksTile) return null;
  }
  if (effect.kind === 'none') return null;
  const boost = state.turnState.tileBoost * comboTileBoost(content, combo) * charmTileBoost(content, state, revisit, events) * molten;
  const value = effect.values[tile.stars - 1] ?? 0;

  switch (effect.kind) {
    case 'recruit': {
      const unit = gainUnitXp(content, state, effect.unit, Math.round(value * boost) + mod(content, state, 'xpBonus'), events);
      // Nobody left to take it (team full, every one of the class at its top tier): the class's skill grows instead.
      if (!unit) raiseSkill(content, state, effect.unit, 'recruit_tile', events);
      break;
    }
    case 'gold':
      changeGold(content, state, value * boost + mod(content, state, 'tileGoldFlat'), 'tile', events);
      break;
    case 'wind_vane': {
      // Discrete gifts: a crit or a pair does not double them.
      flipWind(state, events);
      if (value > 0) applyInstant(content, state, { kind: 'reroll', value }, 'tile', events);
      const nudges = effect.nudges[tile.stars - 1] ?? 0;
      if (nudges > 0) {
        state.nudges += nudges;
        events.push({ type: 'NudgesChanged', delta: nudges, total: state.nudges });
      }
      break;
    }
    case 'damage_pct':
    case 'enemy_atk_pct':
      applyInstant(content, state, { kind: effect.kind, value: wardedHarm(content, state, def.type, value, events) }, 'tile', events);
      break;
    case 'heal_pct':
    case 'team_atk_pct':
    case 'team_shield':
    case 'xp_all':
    case 'force_die':
      applyInstant(content, state, { kind: effect.kind, value: value * boost }, 'tile', events);
      break;
    case 'shop':
      // A swept pawn washes up after the turn's fight: the stalls stay shut.
      if (landing !== 'swept') openShop(content, state, rng, tile.stars, events);
      break;
    case 'pearl_bed':
    case 'lantern_buoy':
      return landTideTile(content, state, rng, effect, tile.stars, boost, events);
    case 'undertow_drain': {
      const to = landTideTile(content, state, rng, effect, tile.stars, boost, events);
      // A drag never drags again.
      return landing === 'dragged' ? null : to;
    }
    case 'anvil':
      // A molten anvil is cheaper instead of striking twice.
      strikeAnvil(content, state, rng, molten > 1 ? effect.moltenCost : value, events);
      break;
    case 'slag_vent':
      ventSlag(content, state, rng, effect.winChance, value * boost, wardedHarm(content, state, def.type, effect.burnPct, events), events);
      break;
    case 'fate':
      drawFate(content, state, rng, tile.stars, events);
      break;
    case 'gamble': {
      const won = rng.next() < effect.winChance + mod(content, state, 'luckPct') / PERCENT;
      events.push({ type: 'GambleResolved', won });
      if (won) {
        changeGold(content, state, value * boost, 'gamble', events);
        // The whole pot goes with a win, untouched by gold bonuses.
        const pot = state.jackpot;
        state.jackpot = content.rules.jackpot.start;
        events.push({ type: 'JackpotWon', amount: pot });
        changeGold(content, state, pot, 'jackpot', events, false);
        events.push({ type: 'JackpotChanged', total: state.jackpot });
      } else {
        const before = state.gold;
        changeGold(content, state, -effect.loseGold, 'gamble', events);
        // What the dice take stays on the table for the next winner.
        feedJackpot(state, before - state.gold, events);
      }
      break;
    }
  }
  return null;
}

/** Star level a tile id has reached anywhere on the board (best copy counts). */
function starsOf(state: RunState, tileId: string): number {
  return Math.max(0, ...state.board.filter((t) => t.tileId === tileId).map((t) => t.stars));
}

/** Re-derives active synergies after the board changed; announces the ones that switched on or grew. */
export function refreshSynergies(content: Content, state: RunState, events: GameEvent[]): void {
  keepHpShare(content, state, () => {
    for (const synergy of content.synergies) {
      // Both tiles at 2 stars = tier 1, both at 3 stars = tier 2.
      const tier = Math.max(0, Math.min(synergy.tiers.length, Math.min(...synergy.tiles.map((id) => starsOf(state, id))) - 1));
      const before = state.synergies[synergy.id] ?? 0;
      if (tier === before) continue;
      // Replacing a tile can also switch a synergy off again.
      if (tier === 0) delete state.synergies[synergy.id];
      else state.synergies[synergy.id] = tier;
      if (tier > before) events.push({ type: 'SynergyActivated', id: synergy.id, tier });
    }
  });
}

export function upgradeTile(content: Content, state: RunState, events: GameEvent[]): void {
  const cost = upgradeCost(content, state);
  if (cost === null || state.gold < cost) throw new Error('upgrade is not available');
  changeGold(content, state, -cost, 'upgrade', events);
  raiseTile(content, state, state.position, events);
}

/** One more star on the tile at `index` (a paid upgrade or a spirit's gift), up to the top star. */
export function raiseTile(content: Content, state: RunState, index: number, events: GameEvent[]): void {
  const tile = state.board[index];
  if (!tile || tile.stars >= content.rules.maxStars) return;
  tile.stars++;
  events.push({ type: 'TileUpgraded', index, stars: tile.stars });
  refreshSynergies(content, state, events);
}

/** Clears old hazards and scatters this lap's over random tiles (never the gate, never where the pawn stands). */
export function placeHazards(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  for (const tile of state.board) tile.hazard = null;
  const hazard = lapDef(content, state).hazard;
  if (!hazard) return;
  const open = state.board.flatMap((tile, index) => (tileDef(content, tile).type !== 'gate' && index !== state.position ? [index] : []));
  const indices: number[] = [];
  const count = hazard.count + mod(content, state, 'hazardCount');
  while (indices.length < count && open.length > 0) indices.push(...open.splice(rng.int(0, open.length - 1), 1));
  for (const index of indices) {
    const tile = state.board[index];
    if (tile) tile.hazard = hazard.kind;
  }
  events.push({ type: 'HazardsPlaced', kind: hazard.kind, indices: indices.sort((a, b) => a - b) });
}

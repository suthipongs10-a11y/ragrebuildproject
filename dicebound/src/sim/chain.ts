import type { Content } from '../data/content';
import type { TileDef } from '../data/gameSchema';
import { applyInstant, changeGold } from './instant';
import { hasRule } from './charmRules';
import { mod } from './mods';
import { addXp } from './team';

const PERCENT = 100;
import type { GameEvent, RunState, TileState } from './types';

export interface ChainLink {
  index: number;
  /** Share of the linked tile's own value it gives. */
  share: number;
}

/** A link plus the tile its lightning jumps from: the landed tile, or the link before it on that side. */
export interface ChainHop extends ChainLink {
  from: number;
}

/** The sides of the ring an arc runs along. */
const DIRECTIONS = [1, -1] as const;

/** A tile's def if it can take part in an arc: a chainable kind, not a risk, not under a blocking hazard. */
function chainableDef(content: Content, tile: TileState | undefined): TileDef | null {
  if (!tile) return null;
  const def = content.tiles[tile.tileId];
  if (!def || def.type === 'risk') return null;
  if (tile.hazard && content.hazards[tile.hazard]?.blocksTile) return null;
  const kinds: readonly string[] = content.rules.chain.kinds;
  return kinds.includes(def.effect.kind) ? def : null;
}

/** What a link gives before bonuses: its own value at its own stars, times the share, rounded. */
function linkAmount(def: TileDef, tile: TileState, share: number): number {
  const values = 'values' in def.effect ? def.effect.values : [];
  return Math.round((values[tile.stars - 1] ?? 0) * share);
}

/**
 * The nearest tile within reach of `from`, going `direction`, that the arc can link at `share`.
 * Anything in between is jumped over except the gate: lightning never crosses it.
 */
function nextTarget(content: Content, state: RunState, type: TileDef['type'], from: number, direction: number, share: number, linked: ReadonlySet<number>): number | null {
  const size = state.board.length;
  const reach = content.rules.chain.reach + mod(content, state, 'chainReach');
  const crossGate = hasRule(content, state, 'cross_gate');
  for (let step = 1; step <= reach; step++) {
    const at = (((from + direction * step) % size) + size) % size;
    const tile = state.board[at];
    if (!tile) return null;
    if (content.tiles[tile.tileId]?.type === 'gate') {
      // A charm can let the lightning jump the gate; it still never links it.
      if (crossGate) continue;
      return null;
    }
    // A small ring can bring the two arcs together: a tile is only ever linked once.
    if (linked.has(at)) continue;
    const def = chainableDef(content, tile);
    if (def?.type === type && linkAmount(def, tile, share) > 0) return at;
  }
  return null;
}

/**
 * The hops a landing on `index` arcs through: on each side the lightning jumps to the nearest tile
 * of the landed tile's type within reach, then on from there, up to maxLinksPerSide. Hops are listed
 * by hop number, the + side before the - side. A target under a blocking hazard, or whose share
 * rounds to nothing, is passed over. The landing itself uses this, so the preview never lies.
 */
export function chainHops(content: Content, state: RunState, index: number): ChainHop[] {
  const origin = chainableDef(content, state.board[index]);
  if (!origin) return [];
  const { maxLinksPerSide, shares } = content.rules.chain;
  const linked = new Set([index]);
  const heads = new Map<number, number | null>(DIRECTIONS.map((direction) => [direction, index]));
  const hops: ChainHop[] = [];
  const sharePct = mod(content, state, 'chainSharePct');
  for (let hop = 0; hop < maxLinksPerSide; hop++) {
    const share = Math.min(1, (shares[hop] ?? 0) * (1 + sharePct / PERCENT));
    for (const direction of DIRECTIONS) {
      const from = heads.get(direction) ?? null;
      if (from === null) continue;
      const to = nextTarget(content, state, origin.type, from, direction, share, linked);
      heads.set(direction, to);
      if (to === null) continue;
      linked.add(to);
      hops.push({ from, index: to, share });
    }
  }
  return hops;
}

/** The tiles a landing on `index` arcs into, in hop order (see chainHops). */
export function chainTargets(content: Content, state: RunState, index: number): ChainLink[] {
  return chainHops(content, state, index).map(({ index: at, share }) => ({ index: at, share }));
}

/** Fires one link: the tile's own effect at its share. No combo, crit or flat bonus, and a recruit link only feeds XP. */
function applyLink(content: Content, state: RunState, link: ChainHop, events: GameEvent[]): void {
  const tile = state.board[link.index];
  const def = chainableDef(content, tile);
  if (!tile || !def) return;
  events.push({ type: 'TileChained', from: link.from, to: link.index, share: link.share });
  const amount = linkAmount(def, tile, link.share);
  const effect = def.effect;
  switch (effect.kind) {
    case 'recruit': {
      // Never a new recruit and never a revive: those belong to the tile the pawn stands on.
      const maxTier = content.rules.unitXpForTier.length;
      const unit = state.team.filter((u) => u.unitId === effect.unit && u.hp > 0 && u.tier < maxTier).sort((a, b) => a.xp - b.xp || a.uid - b.uid)[0];
      if (unit) addXp(content, state, unit, amount, events);
      break;
    }
    case 'gold':
      changeGold(content, state, amount, 'tile', events);
      break;
    case 'xp_all':
    case 'heal_pct':
    case 'team_atk_pct':
    case 'team_shield':
      applyInstant(content, state, { kind: effect.kind, value: amount }, 'tile', events);
      break;
    default:
      // chainableDef already turned every other kind away.
      break;
  }
}

/** Fires every hop of a landing, worked out before the landing changed anything. */
export function applyChain(content: Content, state: RunState, hops: readonly ChainHop[], events: GameEvent[]): void {
  for (const hop of hops) applyLink(content, state, hop, events);
}

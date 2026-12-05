import type { Content } from '../data/content';
import type { TileDef } from '../data/gameSchema';
import { applyInstant, changeGold } from './instant';
import { addXp } from './team';
import type { GameEvent, RunState, TileState } from './types';

export interface ChainLink {
  index: number;
  /** Share of the linked tile's own value it gives. */
  share: number;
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
 * The tiles a landing on `index` arcs into, nearest first, alternating sides of the ring.
 * An arc runs over contiguous tiles of the landed tile's type and stops at anything that does
 * not chain; a link whose share rounds to nothing is skipped without breaking the arc.
 * The landing itself uses this, so the preview never lies.
 */
export function chainTargets(content: Content, state: RunState, index: number): ChainLink[] {
  const origin = chainableDef(content, state.board[index]);
  if (!origin) return [];
  const { maxLinksPerSide, shares } = content.rules.chain;
  const size = state.board.length;
  const seen = new Set([index]);
  const open = new Set<number>(DIRECTIONS);
  const links: ChainLink[] = [];
  for (let distance = 1; distance <= maxLinksPerSide; distance++) {
    const share = shares[distance - 1] ?? 0;
    for (const direction of DIRECTIONS) {
      if (!open.has(direction)) continue;
      const at = (((index + direction * distance) % size) + size) % size;
      const tile = state.board[at];
      const def = chainableDef(content, tile);
      // A small ring can bring the two arcs together: a tile is only ever linked once.
      if (seen.has(at) || !tile || def?.type !== origin.type) {
        open.delete(direction);
        continue;
      }
      seen.add(at);
      if (linkAmount(def, tile, share) > 0) links.push({ index: at, share });
    }
  }
  return links;
}

/** Fires one link: the tile's own effect at its share. No combo, crit or flat bonus, and a recruit link only feeds XP. */
function applyLink(content: Content, state: RunState, from: number, link: ChainLink, events: GameEvent[]): void {
  const tile = state.board[link.index];
  const def = chainableDef(content, tile);
  if (!tile || !def) return;
  events.push({ type: 'TileChained', from, to: link.index, share: link.share });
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

/** Fires every link of a landing on `from`, worked out before the landing changed anything. */
export function applyChain(content: Content, state: RunState, from: number, links: ChainLink[], events: GameEvent[]): void {
  for (const link of links) applyLink(content, state, from, link, events);
}

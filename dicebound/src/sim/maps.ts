import type { Content } from '../data/content';
import type { DifficultyId } from '../data/difficultySchema';
import type { LapDef } from '../data/gameSchema';
import type { MapDef } from '../data/mapSchema';

/** The original map: the first one in maps.json. */
export function defaultMapId(content: Content): string {
  const id = content.maps.order[0];
  if (id === undefined) throw new Error('maps.json has no map');
  return id;
}

export function mapDef(content: Content, id: string): MapDef {
  const map = content.maps.byId[id];
  if (!map) throw new Error(`unknown map "${id}"`);
  return map;
}

/** Maps a player may pick (and be told about), in maps.json order: hidden ones (art not made yet) stay off. */
export function listedMaps(content: Content): string[] {
  return content.maps.order.filter((id) => mapDef(content, id).hidden !== true);
}

/** The lap list a map brings, or null when it plays its difficulty level's laps. */
export function mapLaps(content: Content, id: string): LapDef[] | null {
  const set = mapDef(content, id).laps;
  return set === null ? null : (content.maps.laps[set] ?? null);
}

/** What the profile needs to remember for map unlocks: wins per map and level. */
export interface MapProgress {
  mapWins: Record<string, Partial<Record<DifficultyId, number>>>;
}

/** Whether a map may be picked: it needs no unlock, or its opening map has been won at the named level. */
export function mapUnlocked(content: Content, progress: MapProgress, id: string): boolean {
  const opener = mapDef(content, id).unlockedBy;
  return opener === null || (progress.mapWins[opener.map]?.[opener.difficulty] ?? 0) > 0;
}

/** Whether a map can be played at a difficulty level (a map with its own laps is Normal only for now). */
export function mapAllows(content: Content, id: string, difficulty: DifficultyId): boolean {
  return mapDef(content, id).difficulties.includes(difficulty);
}

/** Boards a map fixes for itself: they are not offered in the board picker of the other maps. */
export function mapOwnedBoards(content: Content): Set<string> {
  return new Set(Object.values(content.maps.byId).flatMap((map) => (map.board === null ? [] : [map.board])));
}

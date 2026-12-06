import type { GameAssets } from './assets';

/**
 * Tiles whose pack 09 art replaces the icon id in src/data/game/tiles.json. Lives here because the data files are not
 * part of the display layer's remit; once tiles.json names `tile_wind_vane` this map can go.
 */
const OVERRIDES: Record<string, string> = { wind_vane: 'tile_wind_vane' };

/** The frame id to draw for a tile: the override when its art exists, else the data file's icon. */
export function tileFrameId(tileId: string, icon: string, assets: GameAssets): string {
  const over = OVERRIDES[tileId];
  return over && assets.has(over) ? over : icon;
}

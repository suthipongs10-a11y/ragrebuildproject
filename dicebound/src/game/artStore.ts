import type { GameAssets } from './assets';

/** Set once by the game scene so small views and cues can reach the art without threading the asset store through every constructor. */
let store: GameAssets | null = null;

export function setArtStore(assets: GameAssets | null): void {
  store = assets;
}

export function artStore(): GameAssets | null {
  return store;
}

/** Real art for `id`, or null (a flat stand-in or a missing frame counts as absent so callers keep their drawn fallback). */
export function realFrame(id: string): import('pixi.js').Texture | null {
  return store?.has(id) ? store.frame(id) : null;
}

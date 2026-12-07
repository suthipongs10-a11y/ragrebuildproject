import type { Texture } from 'pixi.js';
import type { SpiritId } from '../../sim/spiritTypes';
import { artStore } from '../artStore';
import type { GameAssets } from '../assets';
import { type ArtChoice, firstArt, type PickedArt } from './livingBoardArt';
import { SPIRIT_TUNING } from './spiritTuning';

/**
 * Every picture the fortune spirits use (pack 15, `raw/15_fortune/`), best first, then the existing art that stands
 * in until it is drawn. The first id present in the atlas wins, so the new art drops in with `npm run assets`.
 * Fallback sheets are tinted toward the spirit's colour by the caller where it helps.
 */
export const SPIRIT_FX = {
  /** The column of light a spirit steps out of. */
  summon: [
    { id: 'fx_spirit_summon', size: 360, lift: 60 },
    { id: 'fx_summon_portal', size: 340, lift: 70 },
  ],
  /** The 6-6-6 burst behind the slam word. */
  jackpot: [
    { id: 'fx_combo_jackpot', size: 720 },
    { id: 'fx_combo_triple', size: 640, lift: 20 },
  ],
  /** The gold fountain under the jackpot burst (always the existing coin art). */
  jackpotCoins: [{ id: 'fx_land_gold', size: 420, lift: 30 }],
  /** The blessing falling when a spirit grants its gift. */
  shower: [
    { id: 'fx_blessing_shower', size: 460, lift: 40 },
    { id: 'fx_level_up_wings', size: 420, lift: 20 },
  ],
  /** Sparkles as the spirit leaves. */
  leave: [{ id: 'fx_item_burst', size: 300 }],
} as const satisfies Record<string, readonly ArtChoice[]>;

export type SpiritFxSlot = keyof typeof SPIRIT_FX;

/** Single images the spirits use: the cut-in portraits and the slam word's plate (loaded at boot like other images). */
export const SPIRIT_IMAGES = ['portrait_spirit_triple', 'portrait_spirit_straight', 'portrait_spirit_jackpot', 'ui_combo_plate'];

/** The plate under the slam word. */
export const COMBO_PLATE = 'ui_combo_plate';

export const portraitOf = (spiritId: SpiritId): string => `portrait_${spiritId}`;

const picked = new Map<SpiritFxSlot, PickedArt | null>();
let pickedFrom: GameAssets | null = null;

/** The first art of `slot` present, or null (the caller draws without it). */
export function pickSpiritFx(slot: SpiritFxSlot): PickedArt | null {
  const store = artStore();
  if (store !== pickedFrom) {
    picked.clear();
    pickedFrom = store;
  }
  if (!store) return null;
  if (!picked.has(slot)) picked.set(slot, firstArt(store, SPIRIT_FX[slot]));
  return picked.get(slot) ?? null;
}

/** A real frame or a loaded image for `id`, else null. */
export function pictureOf(id: string): Texture | null {
  const store = artStore();
  if (store?.has(id)) return store.frame(id);
  return store?.hasImage(id) ? store.image(id) : null;
}

/** The hovering spirit's frames: two idle frames (the second may be missing), the cast and the bless; null when undrawn. */
export interface SpiritFrames {
  idle: Texture[];
  cast: Texture;
  bless: Texture;
}

/** Pack 15 cuts each spirit sheet into idle / cast / bless (an `_idle_a` / `_idle_b` pair is taken too). */
export function spiritFrames(spiritId: SpiritId): SpiritFrames | null {
  const idle = [pictureOf(`${spiritId}_idle_a`) ?? pictureOf(`${spiritId}_idle`), pictureOf(`${spiritId}_idle_b`)].filter((t): t is Texture => t !== null);
  const first = idle[0];
  if (!first) return null;
  return { idle, cast: pictureOf(`${spiritId}_cast`) ?? first, bless: pictureOf(`${spiritId}_bless`) ?? first };
}

/** Light tints that pull the gold fallback sheets toward a spirit's colour without darkening them. */
export function spiritTint(spiritId: SpiritId, art: PickedArt | null): number {
  const drawn = art ? !SPIRIT_FALLBACK_IDS.has(art.choice.id) : true;
  return drawn ? WHITE : SPIRIT_TUNING.looks[spiritId].glow;
}

const WHITE = 0xffffff;
const SPIRIT_FALLBACK_IDS = new Set<string>(['fx_summon_portal', 'fx_level_up_wings', 'fx_combo_triple', 'fx_item_burst']);

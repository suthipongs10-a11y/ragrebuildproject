import type { Texture } from 'pixi.js';
import { artStore } from '../artStore';
import type { GameAssets } from '../assets';

/**
 * Every picture the living-board pack uses, in one table. Each slot lists the art it wants most first (the
 * `raw/14_living_board` sheets the owner will draw, cut like every 6-frame sheet into `id_0..id_5`), then existing art
 * that stands in until then. At runtime the first id present in the atlas wins; a slot with nothing present is drawn
 * procedurally by its view. New art therefore drops in with `npm run assets`, no code change.
 */
export interface ArtChoice {
  /** A sequence prefix (`id_0`, `id_1`...) or, for a single picture, the frame or image id itself. */
  id: string;
  /** Width on screen in px of the layer that plays it (design px for the die, board px for the board). */
  size: number;
  /** How far above the anchor point the picture's centre sits. */
  lift?: number;
  tint?: number;
  /** Frame time for one-shots; loops use their own view's clock. */
  frameMs?: number;
  /** Only these frames of a one-shot fallback sheet are used (for a loop made from a one-shot). */
  frames?: readonly number[];
}

export const LIVING_ART = {
  /** Sparkle motes orbiting the idle die (6-frame loop). Procedural motes until drawn. */
  dieIdleMotes: [{ id: 'fx_die_idle_motes', size: 300 }],
  /** The rune circle under the idle die (single image). Procedural circle until drawn. */
  runeCircle: [{ id: 'ui_board_rune_circle', size: 346 }],
  /** The streak as the die launches. */
  dieLaunch: [
    { id: 'fx_die_launch', size: 300, lift: 40 },
    { id: 'fx_dice_trail', size: 330, lift: 30 },
  ],
  /** The dust and light as the die slams down. */
  dieSlam: [
    { id: 'fx_die_slam', size: 360, lift: -30 },
    { id: 'fx_dice_land_dust', size: 380, lift: -78 },
  ],
  /** The comic grey puff off a rolled 1. */
  dieLowFizzle: [
    { id: 'fx_die_low_fizzle', size: 210, lift: 10 },
    { id: 'fx_death_poof', size: 150, tint: 0xd2d2dc },
  ],
  /** Gold flames behind a rolled 6 while it waits to be walked (looped). */
  dieSixFlame: [{ id: 'fx_burn_tick', size: 280 }],
  /** The puff kicked up by each hop. Procedural puff until drawn. */
  stepPuff: [{ id: 'fx_step_puff', size: 120 }],
  /** Light rising from the destination tile (6-frame loop). Procedural beacon until drawn. */
  targetBeacon: [{ id: 'fx_target_beacon', size: 170, lift: 44 }],
  landGold: [
    { id: 'fx_land_gold', size: 230, lift: 20 },
    { id: 'fx_coin_burst', size: 230, lift: 24 },
  ],
  landRecruit: [
    { id: 'fx_land_recruit', size: 230, lift: 40 },
    { id: 'fx_item_drop_beam', size: 250, lift: 70, tint: 0xbfe6ff },
  ],
  landPower: [
    { id: 'fx_land_power', size: 260, lift: 46 },
    { id: 'fx_burn_tick', size: 200, lift: 40, frameMs: 80 },
  ],
  landShield: [
    { id: 'fx_land_shield', size: 230, lift: 10 },
    { id: 'fx_dragon_moon_shield', size: 210, lift: 12, tint: 0xbfe6ff },
  ],
  landHeal: [
    { id: 'fx_land_heal', size: 230, lift: 30 },
    { id: 'fx_heal_bloom', size: 210, lift: 34 },
  ],
  landTrap: [
    { id: 'fx_land_trap', size: 240 },
    { id: 'fx_mythic_reveal', size: 260 },
  ],
  landFate: [
    { id: 'fx_land_fate', size: 240 },
    { id: 'fx_magic_burst', size: 250 },
  ],
  /** Confetti off the Gate. Procedural paper confetti until drawn. */
  lapConfetti: [{ id: 'fx_lap_confetti', size: 340, lift: 30 }],
} as const satisfies Record<string, readonly ArtChoice[]>;

export type LivingSlot = keyof typeof LIVING_ART;

export interface PickedArt {
  choice: ArtChoice;
  textures: Texture[];
  /** Black-backed sheets are added; magenta-keyed ones (the trap, the confetti) are drawn normally. */
  blend: 'normal' | 'add';
}

/** Single images the table uses; they must be loaded at boot like every other image. */
export const LIVING_IMAGES = ['ui_board_rune_circle'];

const picked = new Map<LivingSlot, PickedArt | null>();
let pickedFrom: GameAssets | null = null;

/** The textures for one choice: a real sequence, else a single real frame or image; empty when the art is absent. */
function texturesOf(store: GameAssets, choice: ArtChoice): Texture[] {
  if (store.has(`${choice.id}_0`)) {
    const all = store.sequence(choice.id);
    return choice.frames ? choice.frames.flatMap((i) => (all[i] ? [all[i]] : [])) : all;
  }
  if (store.has(choice.id)) return [store.frame(choice.id)];
  return store.hasImage(choice.id) ? [store.image(choice.id)] : [];
}

/** The first art of `slot` present in the atlas, or null (the caller draws its procedural fallback). */
export function pickArt(slot: LivingSlot): PickedArt | null {
  const store = artStore();
  if (store !== pickedFrom) {
    picked.clear();
    pickedFrom = store;
  }
  if (!store) return null;
  if (picked.has(slot)) return picked.get(slot) ?? null;
  const found = firstArt(store, LIVING_ART[slot]);
  picked.set(slot, found);
  return found;
}

/** The first of `choices` present in `store`, or null; other art tables (the fortune spirits') share this rule. */
export function firstArt(store: GameAssets, choices: readonly ArtChoice[]): PickedArt | null {
  for (const choice of choices) {
    const textures = texturesOf(store, choice);
    if (textures.length > 0) return { choice, textures, blend: store.blendOf(store.has(`${choice.id}_0`) ? `${choice.id}_0` : choice.id) };
  }
  return null;
}

/** Frame `step` of a loop played forth and back (0..n-1..1), so a sheet drawn as a swell does not jump on the wrap. */
export function pingPong(step: number, n: number): number {
  if (n < 2) return 0;
  const i = step % (2 * n - 2);
  return i < n ? i : 2 * n - 2 - i;
}

/** The sprite burst for each tile effect kind on landing, keyed like `landingStyles`; kinds not listed get none. */
export const LAND_ART: Readonly<Record<string, LivingSlot>> = {
  gold: 'landGold',
  shop: 'landGold',
  recruit: 'landRecruit',
  xp_all: 'landRecruit',
  team_atk_pct: 'landPower',
  team_shield: 'landShield',
  heal_pct: 'landHeal',
  damage_pct: 'landTrap',
  enemy_atk_pct: 'landTrap',
  fate: 'landFate',
  gamble: 'landFate',
};

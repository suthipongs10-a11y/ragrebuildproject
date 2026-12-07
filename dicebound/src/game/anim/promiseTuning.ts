import type { Rarity } from '../../data/gameSchema';

/** How one rarity's roll announcement looks. Sizes in design px (die is LAYOUT.die.size wide), times in ms. */
interface PromiseProfile {
  /** Glow radius past the die centre, and the width of the bright ring at its edge. */
  radius: number;
  ring: number;
  /** Alpha of the halo and the depth of its pulse. */
  halo: number;
  pulse: number;
  /** The burst when the die settles: ring grows from `burstFrom` to `burstTo` (x radius) and fades over `burst`. */
  burst: number;
  burstFrom: number;
  burstTo: number;
  /** Caption size in px. */
  caption: number;
}

/** The die's announcement of a rare or better drop in reach: stronger the rarer it is, mythic strongest. */
export const PROMISE_TUNING = {
  pulsePeriod: 800,
  /** Layers of the soft halo (drawn once). */
  bands: 9,
  /** Caption sits this far below the die centre. */
  captionDrop: 118,
  captionStroke: 8,
  /** The caption's plate, and the gap it keeps above the roll strip's chips (it rises to keep it). */
  caption: { chipGap: 6, platePadX: 14, platePadY: 2, plateAlpha: 0.6 },
  /** The painted aura: its width as a share of the glow's diameter, frame time (ms), the still frame for reduced motion, and how much of the drawn halo stays under it. */
  aura: { size: 1.1, frameMs: 120, calmFrame: 2, haloShare: 0.55 },
  /** Steady (reduced motion) glow keeps this share of the pulse's brightest alpha. */
  calmAlpha: 0.85,
  profiles: {
    rare: { radius: 125, ring: 6, halo: 0.4, pulse: 0.25, burst: 420, burstFrom: 0.7, burstTo: 1.4, caption: 32 },
    legendary: { radius: 150, ring: 8, halo: 0.5, pulse: 0.3, burst: 560, burstFrom: 0.6, burstTo: 1.6, caption: 38 },
    mythic: { radius: 175, ring: 10, halo: 0.6, pulse: 0.35, burst: 720, burstFrom: 0.5, burstTo: 1.8, caption: 44 },
  } satisfies Partial<Record<Rarity, PromiseProfile>>,
} as const;

export type PromiseRarity = keyof typeof PROMISE_TUNING.profiles;

export function isPromiseRarity(rarity: Rarity | null): rarity is PromiseRarity {
  return rarity !== null && rarity in PROMISE_TUNING.profiles;
}

const MIN_TIER = 1;
const MAX_TIER = 3;

/** Sprite-set prefix (`char_knight_t2`) a unit of this tier is drawn with: tier 1, 2 or 3 art. */
export function unitPrefix(sprite: string, tier: number): string {
  return `${sprite}_t${Math.min(MAX_TIER, Math.max(MIN_TIER, tier))}`;
}

/** Frame geometry shared by every pixel character (art pixels). */
export const FRAME = {
  /** Square frame side. */
  size: 48,
  /** Row the feet stand on (bottom pixel of the boots/paws, before the outline): the same in every grounded frame. */
  baseline: 45,
  /** Display scale in the game: integer at 1280x720/800 (x2 after the fit), 1080p (x3), 1440p (x4) and 4K (x6). */
  scale: 3,
} as const;

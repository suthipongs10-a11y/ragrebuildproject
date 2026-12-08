/** Frame geometry shared by every pixel character (art pixels). */
export const FRAME = {
  /** Square frame side. */
  size: 48,
  /** Row the feet stand on (bottom pixel of the boots/paws, before the outline): the same in every grounded frame. */
  baseline: 45,
  /**
   * Display scale on the 1920x1080 design canvas. x4, not x3: the battle backdrops and the current sprites are drawn
   * with ~4 px "pixels", and at x3 the pixel cast looked finer-grained than its own world and too small (knight ~114 px
   * vs 196 px painted). x4 is integer at 1080p and 4K; at 1280x720/800 the whole game is already scaled by 2/3.
   */
  scale: 4,
} as const;

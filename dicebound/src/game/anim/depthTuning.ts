/**
 * Depth for the battle panel: shadows under and behind every fighter, and the diagonal echelon the lines stand in.
 * Every piece has its own `enabled` flag (the master flag turns the whole block off). The art is lit from the top
 * left, so cast shadows fall to the right. Lengths are battle-panel pixels, shares are of the frame width.
 */
export const SHADOW_TUNING = {
  enabled: true,
  /** Soft dark ellipse on the ground under a ground fighter's feet (one shared radial texture, tinted black). */
  contact: {
    enabled: true,
    /** Width as a share of the frame width (times the body scale). */
    widthShare: 0.85,
    /** Height / width of the ellipse. */
    aspect: 0.3,
    alpha: 0.8,
    /** Centre sits this share of its own height below the feet line, and this share of its width right of the feet (light from the left). */
    dropShare: 0.12,
    shiftShare: 0.04,
    /** Extra width for elites and bosses on top of their bigger frames. */
    bossGrow: 1.2,
    /** Radial falloff of the shared texture: [position 0..1 from the centre, alpha]. */
    stops: [[0, 1], [0.6, 0.85], [0.85, 0.4], [1, 0]],
    /** Side of the shared texture (px); the sprite is scaled from it. */
    texture: 128,
  },
  /** Flat black silhouette of the current frame lying on the floor, falling behind and to the right of the feet. */
  cast: {
    enabled: true,
    alpha: 0.34,
    /** Vertical squash of the silhouette (1 = as tall as the body). */
    flatten: 0.55,
    /** Lean of the far end to the right, radians. */
    lean: 1,
    /** True: it lies up the screen (behind the fighter); false: it is mirrored down toward the viewer. */
    behind: true,
  },
  /** Fainter, smaller ellipse on the ground line under flyers; it thins out as they rise. */
  flyer: {
    enabled: true,
    widthShare: 0.45,
    aspect: 0.24,
    alpha: 0.3,
    /** Ground line under a flying helper: panel y offset from `LAYOUT.battle.ground`. */
    groundOffset: 16,
    /** Height above the ground (px) at which the shrink and fade are complete. */
    riseRef: 420,
    shrink: 0.3,
    fade: 0.35,
  },
} as const;

export const DEPTH_TUNING = {
  enabled: true,
  /** Y of the front rank below LAYOUT.battle.ground. */
  frontDrop: 28,
  /** Team echelon: each rank further back stands this much higher (px), capped at maxRise in total, and the rear is smaller. */
  team: { rise: 16, maxRise: 80, backScale: 0.92 },
  /** Enemy echelon (only a few ranks, so a bigger step). */
  enemy: { rise: 20, maxRise: 80, backScale: 0.93 },
  /** Atmosphere: a silhouette of this colour over the rear units, alpha at the back rank (scaled by depth). */
  haze: { color: 0x3a4a6a, alpha: 0.16 },
} as const;

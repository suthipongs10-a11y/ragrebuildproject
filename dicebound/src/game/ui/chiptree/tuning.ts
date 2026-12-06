import { DESIGN_WIDTH } from '../../../app/viewport';

/** Layout and timing of the Bone Chip tree screen (scene units on the 1920x1080 canvas). */
export const CHIP_TREE = {
  backdropDim: 0.3,
  fallbackDim: 0.94,
  title: { y: 48 },
  back: { x: 40, y: 24, width: 230, height: 72 },
  chips: { right: DESIGN_WIDTH - 48, y: 60, icon: 64, gap: 12 },
  /** Branch columns: centre of the first, spacing between them. */
  columns: { firstX: 390, pitch: 380, labelY: 94 },
  /** Nodes climb from `bottomY` upward by `pitch`; `hit` is the touch target, `art` the drawn size. */
  nodes: { bottomY: 724, pitch: 110, hit: 110, art: 80, costOffsetY: 42, pillWidth: 76, pillHeight: 34, pillAlpha: 0.85 },
  line: { width: 6, bright: 0xf2b134, dim: 0x4a3560, dimAlpha: 0.7 },
  ring: { pad: 10, width: 4, radius: 16 },
  dimNodeAlpha: 0.55,
  lockedAlpha: 0.9,
  /** Tint for a node whose art is missing, per status. */
  fallbackTint: { owned: 0xf2b134, available: 0x8cf0a0, too_poor: 0x6b4a86, locked: 0x3a2a48 },
  panel: { x: 160, y: 806, width: 1600, height: 238, pad: 40, textWidth: 1020, buy: { width: 400, height: 104 } },
  panelText: { nameY: 22, descY: 84, statusY: 178 },
  /** The bought node swells by `pop`, then settles; a flash ring fades out over `flash`. */
  anim: { popMs: 320, pop: 0.35, flashMs: 420, flashRadius: 62 },
} as const;

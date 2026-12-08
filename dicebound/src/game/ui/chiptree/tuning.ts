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
  /** Nodes climb from `bottomY` upward by `pitch`; `hit` is the touch target, `art` the drawn size, `icon` the picture on it. */
  nodes: { bottomY: 724, pitch: 110, hit: 110, art: 80, icon: 46, costOffsetY: 42, pillWidth: 76, pillHeight: 34, pillAlpha: 0.85 },
  line: { width: 6, bright: 0xf2b134, dim: 0x4a3560, dimAlpha: 0.7 },
  ring: { pad: 10, width: 4, radius: 16 },
  dimNodeAlpha: 0.55,
  lockedAlpha: 0.9,
  /** A node's own picture is dimmed until it is owned. */
  iconUnownedAlpha: 0.75,
  /** Tint for a node whose art is missing, per status. */
  fallbackTint: { owned: 0xf2b134, available: 0x8cf0a0, too_poor: 0x6b4a86, locked: 0x3a2a48 },
  /** The detail panel: a text column on the left, the node's own content in the middle, the action button on the right. */
  panel: { x: 160, y: 806, width: 1600, height: 262, pad: 32, textWidth: 470, gap: 30, buy: { width: 300, height: 104 } },
  panelText: { nameY: 16, kindY: 68, descY: 102, statusY: 214 },
  /** A fork's two side cards. */
  side: { gap: 20, pad: 16, icon: 60, radius: 14, line: 3, lineActive: 6, nameX: 90, tagY: 52, descY: 92, back: 0x1d1428, backActive: 0x3a2a18, idleLine: 0x6b4a86 },
  /** Icons of what an unlock or loadout node offers. */
  offer: { icon: 64, gap: 12, textY: 84 },
  /** The bought node swells by `pop`, then settles; a flash ring fades out over `flash`. */
  anim: { popMs: 320, pop: 0.35, flashMs: 420, flashRadius: 62 },
} as const;

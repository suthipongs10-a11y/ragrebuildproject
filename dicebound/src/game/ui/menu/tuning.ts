import { UI_COLOR } from '../../theme';

/**
 * Sizes and timings of the pre-run screens (menus, setup, leader picker), in 1920x1080 scene pixels.
 * On a phone in landscape the scene is drawn at about 0.36 scale, so every touch target is at least
 * `minHit` tall (about 35 css px there); primary actions are bigger still.
 */
export const MENU = {
  /** No tappable thing on these screens is shorter than this. */
  minHit: 104,
  button: { slice: 24, height: 112, tall: 136, padX: 30, text: 40, textSeg: 36, textMin: 22, textBig: 48, textLift: 4, icon: 56, iconGap: 12 },
  /** Press feedback: the face shrinks and darkens; hover and focus lift it a little. */
  feel: { pressScale: 0.96, hoverScale: 1.025, focusScale: 1.03, pressTint: 0xb8b0c8, hoverTint: 0xfff4dc, easeMs: 90 },
  focus: { pad: 8, line: 5, color: 0xfff1c9, glowAlpha: 0.22 },
  disabledAlpha: 0.5,
  /** A stepper's round arrow buttons. */
  arrow: { size: 104, gap: 12 },
  screen: { dim: 0.88, setupDim: 0.96, titleY: 92, titleSize: 64, sideMargin: 50, setupTitleY: 62 },
  /** The grid of a list menu. */
  list: { top: 190, gap: 18, widthOne: 820, widthTwo: 800, colGap: 40, hintGap: 28, bodyWidth: 1200, hintWidth: 1400, bottomLimit: 960 },
  /** Map picture cards. */
  card: {
    y: 130, height: 500, maxWidth: 430, gap: 32, radius: 18, line: 6, pad: 20, pictureH: 190, nameSize: 40, descSize: 26, tagSize: 26,
    lock: { size: 84 }, selectedLift: 10, dimAlpha: 0.55,
  },
  /** The 9-slice panel art behind pick cards: frame id, slice inset in texture pixels, and the draw scale that keeps the wood frame about card-padding wide. */
  plate: { id: 'ui_panel_plate', slice: 60, scale: 0.45 },
  /** Segmented choices (difficulty, board) and steppers. */
  choice: { height: 120, gap: 18, labelSize: 28, emblem: 72, segMin: 150, segMax: 260, groupGap: 40, labelY: 646, ascValue: 170 },
  hint: { y: 814, size: 30, width: 1500 },
  bottom: { y: 892, back: 380, start: 760, gap: 40 },
  /** Leader portrait cards. */
  leader: { width: 480, height: 600, gap: 44, y: 190, portrait: 280, pad: 26, bottomY: 880 },
  color: {
    selected: UI_COLOR.gold,
    idle: UI_COLOR.panelLine,
    cardBack: 0x241530,
    cardBackSelected: 0x3a2347,
    won: 0x8cf0a0,
    lockShade: 0x0c0612,
  },
} as const;

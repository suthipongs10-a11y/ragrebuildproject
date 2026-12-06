/**
 * Every size, colour and timing of the character & equipment screen (scene pixels on the 1920x1080 canvas, times in ms).
 * The scene is shown at about a third of its size on a phone: tap targets stay at 120 or more, body text at 36 or more.
 */
export const INV = {
  dimAlpha: 0.88,
  panel: { x: 20, y: 16, w: 1880, h: 1048, radius: 26, line: 5, back: 0x24142e, backAlpha: 0.98 },
  text: { title: 46, body: 40, label: 36, small: 32 },
  open: { fade: 150, scaleFrom: 0.96 },
  /** Unit tabs along the top. */
  tabs: { x: 44, y: 30, w: 152, h: 128, gap: 10, portrait: 78, radius: 16, fallenAlpha: 0.45 },
  close: { x: 1750, y: 30, w: 130, h: 120 },
  note: { x: 1010, y: 36, w: 720, size: 34 },
  /** Left column: portrait, three slots, stats. */
  portrait: { x: 44, y: 176, w: 340, spriteBox: 300, nameY: 486, starsY: 538, hpY: 586 },
  slots: { x: 408, y: 176, size: 170, gap: 20, textX: 196, textW: 300, nameLines: 2 },
  stats: { x: 44, y: 756, colW: 420, colGap: 20, rowH: 78, row0: 0, iconSize: 64, labelSize: 38, valueSize: 40 },
  swipe: { min: 150, maxDrift: 120 },
  /** Right column: bag grid, then skills. */
  bag: { x: 930, y: 176, w: 946, headH: 56, tile: 164, gap: 14, cols: 5, gridY: 240 },
  skills: { headY: 590, cardY: 660, cardH: 382, gap: 26, pad: 18, title: 38, line: 32, body: 36, activeBorder: 7 },
  /** Item tile: rarity frame, corner gems, lock mark, "better" arrow. */
  tile: { radius: 18, lineByRarity: [4, 5, 6, 8, 10], iconShare: 0.82, gem: 12, gemStep: 26, gemInset: 14, lockSize: 22, upSize: 17, dimAlpha: 0.38, selectLine: 6, back: 0x1b1024, emptyLine: 0x5a4670, ghost: 0x6a5880 },
  /** Pack 09 item art: share of the frame the sprite fills, aura size relative to the frame, aura frame time (ms). */
  art: { inFrameShare: 0.8, bareShare: 1, auraScale: 1.3, auraFrameMs: 110, ghostAlpha: 0.6 },
  flash: { duration: 620, scale: 0.12, alpha: 0.95 },
  /** Card over the portrait listing what an equip or unequip changed; position is relative to the stats panel. */
  statToast: { x: 0, y: -560, w: 340, pad: 18, size: 44, lineH: 56, radius: 18, hold: 1500, fade: 480, back: 0x1b1024, backAlpha: 0.92, fx: { stagger: 110, slide: 260, from: 150, flash: 520, flashAlpha: 0.75, pool: 36, perLine: 7, spark: 16, travel: 130, sway: 26, life: 620, drift: 34, gold: 0xffd75e } },
  statAnim: { duration: 520, deltaHold: 1500, up: 0x7dff92, down: 0xff6b5e },
  /** Item detail card; `x` keeps it clear of the dust counters at the right of the bag header. */
  card: { x: 280, w: 1120, pad: 34, radius: 22, line: 5, iconSize: 190, rowH: 56, buttonH: 124, buttonGap: 22, maxH: 1000, closeSize: 110, dimAlpha: 0.7 },
  /** Forge dust counters (right end of the bag header) and the smelt / upgrade effects. */
  dust: {
    x: 1426, y: 182, step: 150, gem: 26, count: 44, flashMs: 520, flashScale: 0.35,
    color: { iron: 0x8fa6c4, hide: 0xc9a06a, gem: 0xa66bff },
    fx: { dissolveMs: 380, flyMs: 640, stagger: 70, perDust: 1, maxParticles: 8, size: 15, arc: 90 },
  },
  /** The two forge buttons under Equip / Sell on the item card, and the dust badge drawn in them. */
  forge: { gap: 22, equipW: 420, gemSize: 22, gemInset: 44, captionShift: 30, reasonGap: 8 },
  /**
   * Summoning Altar: the entry button in the sheet's top row (right of the unit tabs, above the dust counters) and the
   * full-screen panel of helper cards. Cards and buttons keep phone sizes: buttons 110+ tall, text 32+.
   */
  altar: {
    entry: { x: 1290, y: 30, w: 440, h: 120 },
    title: { x: 64, y: 40, size: 50 },
    hint: { x: 64, y: 108, w: 1180, size: 32 },
    dust: { x: 1290, y: 52 },
    card: { y: 200, w: 352, h: 840, gap: 14, pad: 18, radius: 20, line: 5, ownedLine: 8, back: 0x2e1a3c, art: 208, name: 40, body: 32, stars: 40, gem: 22, costStep: 120, craftH: 124, dismissH: 112, buttonGap: 14 },
  },
  /** The BAG button on the main screen. */
  bagButton: { x: 1758, y: 44, size: 124, badge: 31, pulse: 1100, pulseScale: 0.14, radius: 22 },
  button: { radius: 20, line: 4, disabledAlpha: 0.4, slice: 24, padX: 36, minText: 22, textLift: 4 },
  color: { equip: 0x2f8f4f, equipEdge: 0x8cf0a0, sell: 0x8a5a1c, sellEdge: 0xffd36a, danger: 0xa8322c, dangerEdge: 0xff9a90, neutral: 0x4a2f63, neutralEdge: 0x9a78bb, forge: 0x6a3fa8, forgeEdge: 0xcaa6ff, edge: 0x1a0e22 },
} as const;

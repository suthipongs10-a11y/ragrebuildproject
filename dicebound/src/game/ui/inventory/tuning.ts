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
  tabs: { x: 44, y: 30, w: 152, h: 128, gap: 10, portrait: 78, slice: 40, radius: 16, fallenAlpha: 0.45 },
  close: { x: 1750, y: 30, w: 130, h: 120 },
  note: { x: 1010, y: 36, w: 720, size: 34 },
  /** Left column: portrait, three slots, stats. */
  portrait: { x: 44, y: 176, w: 340, spriteBox: 300, nameY: 486, starsY: 538, hpY: 586 },
  slots: { x: 408, y: 176, size: 170, gap: 20, textX: 196, textW: 300, nameLines: 2 },
  stats: { x: 44, y: 756, colW: 420, colGap: 20, rowH: 78, row0: 0, iconSize: 64, labelSize: 38, valueSize: 40 },
  swipe: { min: 150, maxDrift: 120 },
  /** Right column: bag grid, then skills. */
  bag: { x: 930, y: 176, w: 946, headH: 56, tile: 164, gap: 14, cols: 5, gridY: 240 },
  skills: {
    headY: 590, rowY: 646, chipH: 200, gap: 20, pad: 14, iconSize: 92, name: 36, nameGap: 4, line: 32, pill: 28, descSizes: [32, 30, 28], descLines: 2, activeBorder: 6, idleAlpha: 0.7, secondPathLevel: 5,
    glow: [{ w: 16, alpha: 0.16 }, { w: 9, alpha: 0.28 }],
    classColor: { knight: 0x4f86c9, warrior: 0xcf5a3c, cleric: 0xd9b84a, mage: 0x8a5fe0, archer: 0x4fae62 } as Record<string, number>,
    /** Drawn stand-in icons: corner radius share, rim width, bevel inset, glyph radius share, art share inside a tier frame, "+" size, padlock share, lock dim, "Lv" size. */
    icon: { radius: 0.2, rim: 3, inset: 6, glyph: 0.36, inside: 0.62, plus: 36, lock: 0.34, lockDim: 0.7, lvSize: 28 },
    /** Path strip: height, slim placeholder height, emblem, name box, tier icons (size, x of the first, step), extra tap room, wash. */
    strip: { gap: 10, h: 92, slimH: 70, radius: 18, pad: 14, emblem: 60, name: 34, levelSize: 30, levelPull: 4, nameW: 236, icon: 76, tierX: 340, tierStep: 116, hitPad: 6, wash: 0.16, line: 4, slotLock: 30 },
    tip: { w: 760, pad: 22, tag: 30, title: 38, body: 34, radius: 18, line: 4, gap: 8, back: 0x1b1024, backAlpha: 0.97, gapAbove: 8 },
  },
  /** Item tile: rarity frame, corner gems, lock mark, "better" arrow. */
  tile: { radius: 18, lineByRarity: [4, 5, 6, 8, 10], iconShare: 0.82, gem: 12, gemStep: 26, gemInset: 14, lockSize: 22, upSize: 17, dimAlpha: 0.38, selectLine: 6, back: 0x1b1024, emptyLine: 0x5a4670, ghost: 0x6a5880 },
  /** Pack 09 item art: share of the frame the sprite fills, aura size relative to the frame, aura frame time (ms). */
  art: { inFrameShare: 0.8, bareShare: 1, auraScale: 1.3, auraFrameMs: 110, ghostAlpha: 0.6 },
  flash: { duration: 620, scale: 0.12, alpha: 0.95 },
  /** Card over the portrait listing what an equip or unequip changed; position is relative to the stats panel. */
  statToast: { x: 0, y: -600, w: 340, plate: { x: 15, w: 481, left: 62, right: 62, top: 100, bottom: 52, scale: 0.72, gap: 4 }, pad: 18, size: 44, lineH: 56, radius: 18, hold: 1500, fade: 480, back: 0x1b1024, backAlpha: 0.92, fx: { stagger: 110, slide: 260, from: 150, flash: 520, flashAlpha: 0.75, pool: 36, perLine: 7, spark: 16, travel: 130, sway: 26, life: 620, drift: 34, gold: 0xffd75e } },
  statAnim: { duration: 520, deltaHold: 1500, up: 0x7dff92, down: 0xff6b5e },
  /** Item detail card; `x` keeps it clear of the dust counters at the right of the bag header. */
  card: { x: 262, w: 1160, pad: 34, framePad: 60, closeInset: 58, frameTop: 10, radius: 22, line: 5, iconSize: 190, rowH: 56, buttonH: 124, buttonGap: 22, maxH: 1000, closeSize: 110, dimAlpha: 0.7 },
  /** Forge dust counters (right end of the bag header) and the smelt / upgrade effects. */
  dust: {
    x: 1454, y: 165, step: 150, gem: 26, count: 44, icon: 50, gap: 8, spacing: 30,
    /** `ui_dust_counter` (768x132) shown `plateW` wide: socket centres, ring radius and the right ornament, in texture pixels. */
    plate: { w: 422, tex: { w: 768, h: 132 }, sockets: [97, 327, 557], ring: 42, rightEdge: 735, textGap: 6 }, flashMs: 520, flashScale: 0.35,
    color: { iron: 0x8fa6c4, hide: 0xc9a06a, gem: 0xa66bff },
    fx: { bursts: 3, burst: { scale: 1.9, frameMs: 100, alpha: 0.95, calmFrame: 2, calmMs: 450 }, dissolveMs: 380, flyMs: 640, stagger: 70, perDust: 1, maxParticles: 8, size: 15, arc: 90 },
  },
  /** The two forge buttons under Equip / Sell on the item card, and the dust badge drawn in them. */
  forge: { gap: 16, equipW: 280, sellW: 330, gemSize: 22, gemInset: 44, captionShift: 30, reasonGap: 8 },
  /**
   * Summoning Altar: the entry button in the sheet's top row (right of the unit tabs, above the dust counters) and the
   * full-screen panel of helper cards. Cards and buttons keep phone sizes: buttons 110+ tall, text 32+.
   */
  altar: {
    entry: { x: 1290, y: 30, w: 440, h: 120 },
    title: { x: 64, y: 40, size: 50 },
    hint: { x: 64, y: 148, w: 1790, size: 28 },
    dust: { x: 1290, y: 52 },
    /** Helpers / Familiars / Dragons tabs between the title and the dust counters (touch targets 110+ tall). */
    tabs: { x: 500, y: 28, w: 248, h: 112, gap: 14 },
    /** The "Choose a hero" step over the altar: one large card per hero (portrait, name, what it holds). */
    picker: {
      w: 1600, h: 760, pad: 44, radius: 26, line: 6, dim: 0.72, title: 50, hint: 32,
      card: { y: 190, w: 300, h: 400, gap: 20, pad: 20, radius: 20, line: 6, back: 0x2e1a3c, portrait: 220, portraitY: 10, nameY: 244, name: 36, note: 30, badge: 56, closedAlpha: 0.45 },
      cancel: { w: 360, h: 110 },
    },
    card: { y: 196, w: 352, h: 860, gap: 14, pad: 38, bottom: 46, tag: 28, radius: 20, line: 5, ownedLine: 8, back: 0x2e1a3c, art: 172, artY: 140, name: 38, body: 32, stars: 40, gem: 22, costStep: 120, craftH: 110, dismissH: 100, buttonGap: 10, textY: 262, starsY: 218, starSize: 32, starStep: 34, kindRight: 70, starsLeft: 48, kind: 30 },
    /** Helper card art cut (texture pixels of the 360x560 frames): rows above `top` and below `bottomFrom` are kept, `midFrom`..`bottomFrom` stretches. */
    frame: { top: 322, cut: [140, 200], midFrom: 400, bottomFrom: 490 },
    /** The backdrop picture behind the cards and how much black is laid over it. */
    backdropDim: 0.62,
    cost: { icon: 46, gap: 8 },
    /**
     * Dragon cards (about two helper cards wide): portrait window on top (the locked line sits over it), stars and kind,
     * name, stats, the two-line ability, cost, then Craft / Star up beside Dismiss.
     */
    dragon: {
      w: 780, gap: 60, pad: 34, radius: 24, back: 0x2a1636, line: 5, ownedLine: 9, lockedAlpha: 0.45,
      portrait: { h: 290, radius: 18, back: 0x140a1c, focus: 0.2, lockDim: 0.6 },
      lockLine: { size: 36, padY: 18, back: 0x000000, backAlpha: 0.72 },
      starsGap: 30, name: 46, tag: 28, body: 30, lineGap: 6, costGap: 14, buttonH: 112, buttonGap: 16,
    },
  },
  /** The BAG button on the main screen. */
  bagButton: { x: 1758, y: 44, size: 124, badge: 31, pulse: 1100, pulseScale: 0.14, radius: 22 },
  /**
   * Button plates `btn_item_*` (384x112 with 40 px of empty margin each side): the texture is trimmed to `texW`, scaled to the
   * button's height, and only the flat middle stretches (`left` keeps the round emblem socket, `right` the end cap).
   */
  plate: { trim: 40, texW: 304, texH: 112, left: 120, right: 54, socket: 114, capStart: 256, gap: 6, icon: 46, edge: 8, pressDrop: 3 },
  /** Item card frames `ui_item_card_*` (trimmed to their art, corners fixed, edge ornaments kept at natural size). */
  cardFrame: {
    common: { x: 33, y: 24, w: 445, h: 351, cx: 90, cy: 90, hx: 36, hy: 0, sy: 0 },
    advanced: { x: 30, y: 20, w: 452, h: 360, cx: 100, cy: 100, hx: 58, hy: 32, sy: 14 },
    rare: { x: 31, y: 22, w: 449, h: 355, cx: 100, cy: 100, hx: 34, hy: 32, sy: 4 },
    legendary: { x: 28, y: 14, w: 455, h: 371, cx: 100, cy: 110, hx: 118, hy: 32, sy: 14 },
    mythic: { x: 25, y: 14, w: 461, h: 371, cx: 105, cy: 105, hx: 52, hy: 0, sy: 0 },
    plain: { x: 34, y: 36, w: 443, h: 327, cx: 50, cy: 50, hx: 22, hy: 22, sy: 0 },
  },
  button: { radius: 20, line: 4, disabledAlpha: 0.4, slice: 24, padX: 36, minText: 22, textLift: 4 },
  color: { equip: 0x2f8f4f, equipEdge: 0x8cf0a0, sell: 0x8a5a1c, sellEdge: 0xffd36a, danger: 0xa8322c, dangerEdge: 0xff9a90, neutral: 0x4a2f63, neutralEdge: 0x9a78bb, forge: 0x6a3fa8, forgeEdge: 0xcaa6ff, edge: 0x1a0e22 },
} as const;

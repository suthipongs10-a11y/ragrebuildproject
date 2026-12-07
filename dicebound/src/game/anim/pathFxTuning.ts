/**
 * The drawn stand-ins for the five ultimates' effects (used until `fx_ult_<class>_<key>` is drawn). Battle-panel pixels
 * (1096 x 660), ms. Each effect calls `impact` once, at its own landing moment; the cut-in shakes and flashes there.
 */
export const PATH_FX = {
  /** The side an ultimate falls over. */
  area: {
    enemy: { x0: 380, x1: 1090, y0: 80, y1: 620 },
    team: { x0: 30, x1: 640, y0: 80, y1: 620 },
  },
  ground: 560,
  /**
   * The drawn sheets `fx_ult_<class>_<key>` (6 frames of 384 px, drawn on black, played additive). `size` is the width
   * of the untrimmed frame on screen, about the panel's height so one sheet covers its side; `groundAt` is how far down
   * the frame the drawn ground ring sits (0..1), so the ring lands on `ground`. One frame is `frameMs`, the `peak` frame
   * holds `peakHold` more and calls impact; `edge` keeps the sheet's centre where most of it stays in the panel; the last frame fades out. `halo` is a second, wider copy in the path colour.
   */
  art: { size: 760, groundAt: 0.72, frameMs: 200, peak: 3, peakHold: 160, edge: 0.85, halo: { scale: 1.18, alpha: 0.45 } },
  /** The dark veil over the battle panel while an ultimate plays (fades in as the cut-in leaves, out after the effect). */
  veil: { alpha: 0.58, fadeIn: 200, fadeOut: 320, calm: { alpha: 0.35, fadeIn: 120, fadeOut: 200 } },
  fire: { comets: 5, stagger: 95, fall: 420, dx: 300, dy: 520, r: 20, tail: 7, big: { r: 62, fall: 520, dx: 380, dy: 560, tail: 6 }, ring: { rx: 70, ry: 20, line: 8, time: 420, to: 2.4 }, bigRing: { rx: 150, ry: 42, line: 14, time: 700, to: 3.2 }, burst: 10, burstSpeed: 380, scorch: { time: 600, rx: 260, ry: 60 }, core: 0xfff3d6, hot: 0xffc15e },
  frost: { icicles: 15, stagger: 55, fall: 380, len: 130, width: 26, startY: -160, ring: { rx: 56, ry: 16, line: 6, time: 380, to: 2.2 }, burst: 6, burstSpeed: 300, wave: { rx: 150, ry: 40, line: 12, time: 700, to: 3.4 }, ice: 0xdff6ff, deep: 0x4aa3d8, glow: { size: 560, time: 800, alpha: 0.4 } },
  storm: { bolts: 7, stagger: 70, segments: 9, jitter: 46, glow: 22, core: 6, life: 260, forkChance: 0.5, forkLen: 4, flicker: 0.4, ring: { rx: 50, ry: 14, line: 6, time: 320, to: 2 }, sparks: 5, sparkSpeed: 340, bright: 0xfff6c0, startY: -40 },
  lantern: { count: 18, riseFrom: 650, riseTo: 90, time: 1100, stagger: 45, sway: 26, size: 40, glowSize: 420, glowAlpha: 0.5, glowTime: 900, ring: { rx: 70, ry: 20, line: 6, time: 520, to: 1.8 }, impactAt: 380, warm: 0xffe9a8, deep: 0xc9731a },
  sun: { seal: { radius: 190, startScale: 2.8, stamp: 260, hold: 420, fade: 340, spin: 0.35, rays: 16, pips: 6, pipR: 17, ring: 14 }, ring: { rx: 200, ry: 56, line: 14, time: 760, to: 3 }, beams: 7, beamLen: 520, beamW: 22, beamTime: 520, y: 330, gold: 0xffd24a, white: 0xfff8d8, deep: 0xb86b00 },
} as const;

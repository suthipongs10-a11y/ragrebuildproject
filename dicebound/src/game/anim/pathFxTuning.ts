import type { PathKey } from './pathTuning';

/** How one drawn ultimate sheet is placed and timed (`PATH_FX.art`, with the look's `artLook` over it). */
export interface UltArtLook {
  size: number;
  groundAt: number;
  frameMs: number;
  peak: number;
  peakHold: number;
  edge: number;
  halo: { scale: number; alpha: number };
}

/**
 * The drawn stand-ins for the eleven ultimates' effects (used until `fx_ult_<class>_<key>` is drawn). Battle-panel pixels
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
  /**
   * Per-look changes to `art` for sheets drawn on a different footing. Pack 26 (knight, warrior, archer) keeps each
   * whole grid cell (cell-anchored), so the drawn ground sits lower in the frame than pack 16's: `groundAt` puts the
   * gate's, the thorns' and the vines' roots and the gale's ground swirl on `ground` (measured from the sheets). The
   * slash, the die and the gust read best in the air where the shared value leaves them. The gate's dome and the
   * bloom's flowers already fill their side edge to edge: a fainter halo keeps them from washing the panel out.
   */
  artLook: {
    gate: { groundAt: 0.78, halo: { scale: 1.18, alpha: 0.28 } },
    thorn: { groundAt: 0.76 },
    bramble: { groundAt: 0.8, halo: { scale: 1.18, alpha: 0.28 } },
    gale: { groundAt: 0.79 },
  } as Partial<Record<PathKey, Partial<UltArtLook>>>,
  /** The dark veil over the battle panel while an ultimate plays (fades in as the cut-in leaves, out after the effect). */
  veil: { alpha: 0.58, fadeIn: 200, fadeOut: 320, calm: { alpha: 0.35, fadeIn: 120, fadeOut: 200 } },
  fire: { comets: 5, stagger: 95, fall: 420, dx: 300, dy: 520, r: 20, tail: 7, big: { r: 62, fall: 520, dx: 380, dy: 560, tail: 6 }, ring: { rx: 70, ry: 20, line: 8, time: 420, to: 2.4 }, bigRing: { rx: 150, ry: 42, line: 14, time: 700, to: 3.2 }, burst: 10, burstSpeed: 380, scorch: { time: 600, rx: 260, ry: 60 }, core: 0xfff3d6, hot: 0xffc15e },
  frost: { icicles: 15, stagger: 55, fall: 380, len: 130, width: 26, startY: -160, ring: { rx: 56, ry: 16, line: 6, time: 380, to: 2.2 }, burst: 6, burstSpeed: 300, wave: { rx: 150, ry: 40, line: 12, time: 700, to: 3.4 }, ice: 0xdff6ff, deep: 0x4aa3d8, glow: { size: 560, time: 800, alpha: 0.4 } },
  storm: { bolts: 7, stagger: 70, segments: 9, jitter: 46, glow: 22, core: 6, life: 260, forkChance: 0.5, forkLen: 4, flicker: 0.4, ring: { rx: 50, ry: 14, line: 6, time: 320, to: 2 }, sparks: 5, sparkSpeed: 340, bright: 0xfff6c0, startY: -40 },
  lantern: { count: 18, riseFrom: 650, riseTo: 90, time: 1100, stagger: 45, sway: 26, size: 40, glowSize: 420, glowAlpha: 0.5, glowTime: 900, ring: { rx: 70, ry: 20, line: 6, time: 520, to: 1.8 }, impactAt: 380, warm: 0xffe9a8, deep: 0xc9731a },
  sun: { seal: { radius: 190, startScale: 2.8, stamp: 260, hold: 420, fade: 340, spin: 0.35, rays: 16, pips: 6, pipR: 17, ring: 14 }, ring: { rx: 200, ry: 56, line: 14, time: 760, to: 3 }, beams: 7, beamLen: 520, beamW: 22, beamTime: 520, y: 330, gold: 0xffd24a, white: 0xfff8d8, deep: 0xb86b00 },
  /**
   * The knight, warrior and archer ultimates' stand-ins (until `fx_ult_<class>_<key>` is drawn): shapes in the path
   * colour on the shared kit. `white` is the hot core, `dark` the outline each one shares.
   */
  gate: { white: 0xfff3d6, arch: { w: 260, h: 380, pillar: 30, startScale: 0.5, rise: 320, hold: 520, fade: 360 }, ring: { rx: 190, ry: 52, line: 12, time: 640, to: 2.6 }, shards: 14, shardSpeed: 420 },
  thorn: { white: 0xffd9a8, dark: 0x2a0a10, spikes: 9, stagger: 70, len: 300, width: 46, rise: 200, hold: 260, fade: 360, ring: { rx: 60, ry: 18, line: 8, time: 420, to: 2.2 }, shards: 5, shardSpeed: 320 },
  blood: { white: 0xffe0d8, slashes: 3, stagger: 150, len: 760, width: 26, time: 260, drop: 460, sink: 20, moon: { r: 150, line: 34, time: 700, y: 300 }, drops: 6, dropSpeed: 360 },
  fate: { white: 0xfff8d8, dark: 0x2a2208, thread: { len: 640, width: 6, time: 260 }, slash: { len: 900, width: 28, time: 280 }, pips: 6, pipR: 17, ring: 150, squash: 0.7, burst: 520, beam: 10, hold: 380, y: 330 },
  bramble: { white: 0xe6ffb0, dark: 0x14260c, vines: 8, stagger: 80, rise: 360, segments: 7, jitter: 26, width: 12, time: 420, hold: 260, spores: 5, sporeSpeed: 220, ring: { rx: 220, ry: 60, line: 12, time: 680, to: 2.8 } },
  gale: { white: 0xe6fbff, dark: 0x0c2a33, arrows: 12, stagger: 50, len: 150, width: 7, head: 22, spread: 120, land: 60, fall: 340, dx: 260, dy: 460, ring: { rx: 60, ry: 17, line: 6, time: 380, to: 2.2 }, wind: { rx: 240, ry: 70, line: 10, time: 720, to: 3 }, windLift: 40 },
} as const;

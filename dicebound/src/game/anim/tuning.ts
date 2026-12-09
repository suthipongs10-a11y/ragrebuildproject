import { DROP_TUNING } from './dropTuning';
import { HELPER_TUNING } from './helperTuning';
import { DRAGON_TUNING } from './dragonTuning';
import { DIFFICULTY_TUNING } from './difficultyTuning';
import { SKILL_TUNING } from './skillTuning';
import { WIND_TUNING } from './windTuning';
import { CINDER_TUNING } from './cinderTuning';
import { REACH_TUNING } from './reachTuning';
import { LIVING_TUNING } from './livingTuning';
import { DEPTH_TUNING, SHADOW_TUNING } from './depthTuning';
import { DUEL_TUNING } from './duelTuning';

/** Every animation timing and feel value lives here (CLAUDE.md §4). Times are milliseconds. */
export const TUNING = {
  idle: { breathScale: 0.02, breathPeriod: 1200 },
  attack: { crouch: 70, lunge: 90, hold: 70, recover: 130, lungeDistance: 46, stagger: 150, areaStagger: 70 },
  hurt: { knockback: 14, duration: 180, flashTint: 0xff7a7a, hitStop: 50 },
  death: { duration: 320 },
  spawn: { duration: 280, stagger: 90 },
  pawn: { hop: 150, hopHeight: 26 },
  dice: { tumble: 620, tumbleFrame: 70, settle: 220, critHold: 500 },
  tile: { pulse: 260, pulseScale: 1.14 },
  fx: { frame: 55, loopFrame: 120, bloomLift: 60, bloomScale: 0.9 },
  /** Pack 09 dice vfx: scales are relative to the 256 px source frames; drops are board px (launch and slam art: see livingBoardArt). */
  diceFx: { swirlScale: 1.4, glowScale: 1.4, dustDrop: 80, critScale: 1.8, arrowScale: 1.3, sixBurstScale: 2 },
  floatText: { duration: 800, rise: 56 },
  banner: { in: 180, hold: 720, out: 220 },
  /** The tier-up lettering (pack 09): width in scene px, slam-in start scale, ms. */
  levelBanner: { wingsScale: 1.6, width: 720, startScale: 1.5, in: 200, out: 260, lift: 250 },
  shake: { light: 6, heavy: 14, duration: 240 },
  hpBar: { tween: 160 },
  round: { gap: 120 },
  bossWindup: { hold: 620 },
  gold: { tick: 260 },
  splash: { fade: 260, hold: 1100 },
  poison: { tint: 0xb3f58a },
  spire: { walk: 260, strike: 120, back: 220, reach: 120, hop: 28, cast: 280, castHop: 34, enter: 340, enterFrom: 260, cheer: 650, comboHold: 320, hurry: 5, fallenAlpha: 0.35, deathFade: 480, dropToss: 520, dropHeight: 130, dropDrift: 40, dropBounce: 240, dropBounceHeight: 28, dropHold: 1000, dropFade: 380, walkStep: 110, hudPulse: 900, eventIn: 220, eventHold: 800, eventFade: 320 },
  rarity: {
    pulsePeriod: 900,
    /**
     * The glow on the tile the die points at, drawn once per target change. The scene is shown at about a third of its
     * size on a phone, so every width here is meant to survive that: reach = how far the halo spreads past the tile,
     * border = the bright frame, wash = the colour laid over the tile, pulse = alpha depth, breath = scale pulse.
     */
    glow: {
      common: { reach: 36, bands: 6, halo: 0.6, wash: 0.22, border: 10, pulse: 0.2, breath: 0.012, rays: 0, sparks: 0 },
      advanced: { reach: 52, bands: 7, halo: 0.75, wash: 0.3, border: 12, pulse: 0.28, breath: 0.022, rays: 0, sparks: 0 },
      rare: { reach: 72, bands: 8, halo: 0.9, wash: 0.36, border: 14, pulse: 0.36, breath: 0.035, rays: 0, sparks: 0 },
      legendary: { reach: 98, bands: 9, halo: 1, wash: 0.34, border: 17, pulse: 0.4, breath: 0.05, rays: 8, sparks: 6 },
      mythic: { reach: 124, bands: 10, halo: 1, wash: 0.4, border: 20, pulse: 0.45, breath: 0.065, rays: 12, sparks: 8 },
    },
    /** The bright inner line on the frame, as a share of the frame width, and the dark line outside it that keeps the frame crisp on light art. */
    rim: { share: 0.4, alpha: 0.95, color: 0xffffff, shadow: 0x1c1024, shadowAlpha: 0.55 },
    /** Rotating light rays behind legendary and mythic: reach past the tile as a share of the halo reach, wedge width in radians, turns per second. */
    rays: { inner: 0.55, outer: 1.1, wedge: 0.11, alpha: 0.6, spin: 0.09 },
    /** Twinkling four-point stars orbiting the tile. */
    sparkle: { size: 28, orbit: 0.55, period: 760, alpha: 0.95 },
    tagSize: 48,
    tagGap: 6,
    tagPadX: 14,
    tagPadY: 4,
    tagBackAlpha: 0.82,
    sting: { hold: 480, holdCalm: 120, burstScale: 1.5 },
    /** Presence behind a legendary or mythic body: soft layered ellipses drawn once, then only alpha moves. */
    aura: {
      centerY: -86,
      layers: 6,
      rx: 62,
      ry: 86,
      layerStep: 0.16,
      legendary: { alpha: 0.5, pulse: 0.25 },
      mythic: { alpha: 0.65, pulse: 0.3 },
      /** The ring of light on the ground under a unit that holds a legendary or mythic weapon. */
      feet: { rx: 74, ry: 21, line: 5, alpha: 0.9, fillAlpha: 0.3 },
      rim: 3,
      rimAlpha: 0.7,
      calmShare: 0.8,
    },
    /** Mythic embers: a fixed pool, each one looping rise-and-fade at its own phase. */
    embers: { count: 16, size: 6.5, rise: 190, life: 2400, spreadX: 64, startY: -20, wobble: 9, wobbleSpeed: 0.004, alpha: 0.95, color: 0xd8101e, core: 0xfff0b0 },
    /** Tier shown as stars under the HP bar. */
    stars: { size: 7, inner: 3, gap: 3, offsetY: 3, color: 0xffd34a, edge: 0x3a1f10, edgeWidth: 1.5 },
  },
  /** The curved bond drawn between two tiles of an active synergy. */
  synergyLink: { width: 5, glow: 16, glowAlpha: 0.25, alpha: 0.8, dot: 9, bulge: 0.3, bulgeMax: 90, inset: 30 },
  wings: {
    shoulderX: 10,
    shoulderY: 100,
    /** The wing's "arm": feathers are rooted along it, from the shoulder up and out to the wrist (length px, degrees). */
    arm: { length: 40, angle: -50 },
    /** Feather rows, back to front: count, length at the wrist end, width share, and the angles once spread (degrees, 0 = outward, negative = up) from the wrist end to the shoulder end. */
    rows: [
      { count: 9, length: 250, from: -88, to: 20, width: 0.15, fill: 0xffe9a0 },
      { count: 8, length: 196, from: -80, to: 32, width: 0.18, fill: 0xfff6d6 },
      { count: 6, length: 130, from: -68, to: 44, width: 0.24, fill: 0xffffff },
    ],
    /** Feather length at the shoulder end as a share of its wrist-end length. */
    shortEnd: 0.5,
    foldAngle: 78,
    foldScale: 0.28,
    edge: 0xffb81c,
    edgeWidth: 4,
    /** Soft golden halo stroke under each feather (0 = none); no dark rim, it read as a brown blob. */
    outline: 0xfff2b0,
    outlineWidth: 9,
    glowColor: 0xfff0a0,
    glowAlpha: 0.55,
    unfold: 300,
    hold: 520,
    fade: 560,
    calmUnfold: 160,
    calmHold: 260,
    calmFade: 260,
    drift: { count: 6, size: 30, fall: 120, sway: 22, startSpread: 90 },
  },
  /** The pillar and rings reused by the mythic item drop (AwakeningFx). */
  awaken: {
    pillar: { width: 130, height: 528, slices: 22, layers: [1, 0.62, 0.3], layerAlpha: [0.28, 0.4, 0.8], startScaleY: 0.15 },
    shock: { rx: 70, ry: 20, line: 7, scale: 3.6, duration: 700, second: 220 },
  },
  /** Roll combos and tile chains: the recent-rolls strip, the combo banner, the chain preview and the lightning. */
  combo: {
    /** Strip centre in board-local pixels: chips sit between the die and the bottom row, the combo name above the die. */
    strip: { centerX: 340, chipY: 486, labelY: 195, chip: 66, gap: 10, pendingGap: 28, radius: 14, digit: 48, line: 4, fill: 0x2a1a35, fillAlpha: 0.9, label: 45, tripleLabel: 51, pulsePeriod: 560, pulseDepth: 0.35 },
    flourishScale: 3,
    sparkArtScale: 1,
    banner: { in: 170, hold: 700, holdCalm: 380, out: 220, title: 76, tripleTitle: 96, sub: 34, gap: 14, plateAlpha: 0.62, platePadX: 44, platePadY: 18, startScale: 1.45, shake: 0.5 },
    /** Chain preview: outlines, a wash, the arc (glow, body, core) and the pulses that travel along it. */
    preview: { outline: 9, outlineAlpha: 0.95, wash: 0.22, pad: 6, radius: 14, arc: 6, arcGlow: 24, arcGlowAlpha: 0.3, arcAlpha: 0.9, core: 0xffffff, coreWidth: 2.5, bulge: 0.3, bulgeMax: 90, inset: 22, pulsePeriod: 900, pulseDepth: 0.22, travel: 1000, travelStagger: 0.17, dot: 10, dotGlow: 24, dotGlowAlpha: 0.4 },
    bolt: {
      segment: 22,
      jitter: 17,
      grow: 140,
      flicker: 70,
      redraws: 4,
      fade: 220,
      under: 26,
      underAlpha: 0.5,
      glowWidth: 38,
      glowAlpha: 0.3,
      bodyWidth: 17,
      coreWidth: 7,
      branches: 3,
      branchLength: 62,
      branchWidth: 0.55,
      bulge: 0.3,
      bulgeMax: 90,
      inset: 16,
      calmHold: 240,
      sparks: 12,
      sparkLength: 58,
      sparkSpread: 1.4,
      sparkWidth: 5,
      sparkTime: 320,
      sparkScale: 1,
    },
    /** The burst on a tile at either end of a bolt, and how far the tile that was hit pops. */
    hit: { flash: 300, flashAlpha: 0.85, flashGrow: 0.4, flashPad: 8, pop: 1.28 },
    shield: { lift: 40, hold: 220 },
    chainHold: 90,
  },
  /** Board-wide light: the running light over the path the pawn will walk, and the idle shimmer round the frame. */
  boardFx: {
    path: { step: 85, popTime: 130, pop: 1.18, trailAlpha: 0.68, fill: 0.6, line: 8, pad: 2, radius: 14, settle: 160, head: { bands: 5, reach: 34, alpha: 0.5 }, neutral: 0xfff0c4 },
    /** Comets crawl round the ring: `count` evenly spaced, each a head plus a fading tail. */
    shimmer: { count: 2, tail: 3.5, msPerTile: 420, alpha: 0.8, line: 7, fill: 0.16, color: 0xfff0c4, pad: 2, radius: 14, fade: 300 },
  },
  /**
   * Board feedback on a landing. The scene is drawn at about a third of its size on a phone, so sizes are large:
   * a 32px coin ends up around 12 CSS pixels. Shake is in design pixels, shared by every board shake.
   */
  landing: {
    pop: 1.36,
    popTime: 320,
    flash: { time: 420, alpha: 1, pad: 10, radius: 14 },
    ring: { time: 560, from: 0.3, to: 3.6, alpha: 1, radius: 54, line: 13, gap: 120, secondTo: 2.4 },
    crack: { time: 420, rays: 8, inner: 16, outer: 150, width: 10, jitter: 0.3 },
    /** Pawn passing over a tile: it dips and lights up for a beat. */
    step: { dip: 0.86, time: 160, flash: 0.5, flashTime: 220 },
    /** Particles: `cap` live at once across every burst, `launch` = ballistic time before they fly to a counter. */
    particles: { cap: 60, perBurst: 18, grow: 90, shrinkShare: 0.3, launch: 380, travel: 560, stagger: 200, spin: 5, size: 1.35, travelEnd: 0.45, drag: 2.2 },
    /** The "+N" that pops out of the tile. */
    float: { size: 84, rowGap: 80, rise: 120, duration: 1100, pop: 0.22, startScale: 0.3, overshoot: 1.35, lift: 18 },
    /** Ring of light from the die when it settles, and the halo behind the face while a combo is pending. */
    die: { ring: 520, from: 1, to: 3.1, alpha: 1, line: 15, halo: 260, haloAlpha: 1, comboBoost: 1.25, radius: 130 },
    shake: { light: 6, medium: 11, heavy: 18, huge: 26, duration: 300, cycles: 5, vertical: 0.55 },
  },
  /** Crits and speed-won extra actions. */
  strike: {
    crit: { number: 62, label: 40, labelLift: 56, numberColor: 0xffd23a, labelColor: 0xff5a3a, flashScale: 1.5, slashScale: 1.1 },
    extra: { lines: 3, speed: 1300, length: 150, spread: 42, label: 36, lift: 190, lean: 22, time: 200 },
  },
  speeds: [1, 2],
  /** Skill gauge, cast moment and skill effects (see skillTuning.ts). */
  skill: SKILL_TUNING,
  /** The item drop moment, card, flight and equip feedback (see dropTuning.ts). */
  drop: DROP_TUNING,
  /** Run modifiers, elites, shields and boss phases (see difficultyTuning.ts). */
  difficulty: DIFFICULTY_TUNING,
  /** Wind indicator and banner on wind maps (see windTuning.ts). */
  wind: WIND_TUNING,
  /** Summoned helpers in battle (see helperTuning.ts). */
  helpers: HELPER_TUNING,
  /** The altar dragons in battle and their awakening cut-in (see dragonTuning.ts). */
  dragons: DRAGON_TUNING,
  /** Cinderfrost Deeps: frostcrust board, its monsters and bosses. */
  cinder: CINDER_TUNING,
  /** The Ebbing Reach: tide board, its monsters and bosses. */
  reach: REACH_TUNING,
  /** The living board: idle die, roll launch and slam, destination beacon, walk and landing art. */
  living: LIVING_TUNING,
  /** Contact, cast and flyer shadows under the fighters (see depthTuning.ts). */
  shadow: SHADOW_TUNING,
  /** Diagonal echelon, perspective scale and haze of the battle lines (see depthTuning.ts). */
  depth: DEPTH_TUNING,
  /** The duel battle style: run-in, strike, knockback (see duelTuning.ts). */
  duel: DUEL_TUNING,
} as const;

let reduceMotionSetting = false;

/** Settings toggle: less shake and flashing. */
export function setReduceMotion(on: boolean): void {
  reduceMotionSetting = on;
}

/** True when the player asked for less motion, in the game's settings or in their OS. */
export function prefersReducedMotion(): boolean {
  return reduceMotionSetting || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
}

import { UI_COLOR } from '../theme';

/** One realm stop on the title tour. */
export type RealmId = 'classic' | 'gale_road' | 'cinderfrost' | 'ebbing_reach' | 'ashen_abyss';

/** The tour, in order. Ashen Abyss is always last: it is the teaser. */
export const REALM_ORDER: readonly RealmId[] = ['classic', 'gale_road', 'cinderfrost', 'ebbing_reach', 'ashen_abyss'];

/**
 * Everything the animated title scene measures: sizes in 1920x1080 scene pixels, times in ms.
 * Map coordinates are normalised (0..1 of the painted map).
 */
export const TITLE = {
  /** Camera zoom on top of "cover the screen". */
  zoom: 1.6,
  /** Extra zoom gained slowly during a hold, and the pull-back at the middle of a glide. */
  holdZoom: 0.05,
  glideDip: 0.07,
  /** How long the camera rests on a realm, and how long a glide to the next one takes. */
  holdMs: 5600,
  moveMs: 2500,
  /** Where on screen the realm centre lands (right of the menu column), when the map allows it. */
  focus: { x: 1300, y: 500 },
  realms: {
    classic: { x: 0.24, y: 0.64 },
    gale_road: { x: 0.2, y: 0.2 },
    cinderfrost: { x: 0.6, y: 0.15 },
    ebbing_reach: { x: 0.78, y: 0.3 },
    ashen_abyss: { x: 0.72, y: 0.86 },
  } satisfies Record<RealmId, { x: number; y: number }>,
  mapSize: { w: 1536, h: 1024 },
  /** The painted pins on the world map, in screen pixels. */
  worldPin: 64,
  /** Fallback: slow zoom and drift of a backdrop over its whole life; drifts are unit directions per realm. */
  kenBurns: { from: 1.1, to: 1.26, drift: 120, drifts: [[1, -0.5], [-1, -0.35], [0.7, 0.6], [-0.8, 0.5], [0.5, -0.7]] as ReadonlyArray<readonly [number, number]> },
  /** Fallback tint per realm (white leaves the picture alone); Ashen Abyss is the dark ember version of a cinder backdrop. */
  tint: { classic: 0xffffff, gale_road: 0xffffff, cinderfrost: 0xffffff, ebbing_reach: 0xffffff, ashen_abyss: 0x8a4a3a } satisfies Record<RealmId, number>,
  /** The full-screen darkening at the edges and the dark ember wash over Ashen Abyss. */
  vignette: { alpha: 0.55, ashenWash: 0x2a0a06, ashenAlpha: 0.38 },
  /** Boss reveal: when it starts after the camera arrives, how it comes in and leaves. */
  reveal: { delayMs: 700, inMs: 620, outMs: 560, slide: 200, startScale: 0.84, slideOut: -90, idleBob: 7, idleBobMs: 2600 },
  /** Boss portrait box and where it stands. */
  portrait: { x: 1300, y: 470, height: 580, maxWidth: 760, sceneW: 760, sceneH: 480, sceneRadius: 26, frame: 6, silhouetteGap: 10 },
  /** The flash that announces a boss: expanding ring, spark burst, a white blink, and the art sequence when it exists. */
  flash: { ringMs: 560, ringRadius: 560, ringWidth: 16, sparks: 20, sparkMs: 680, sparkDist: 420, sparkLen: 46, whiteAlpha: 0.3, whiteMs: 170, frameMs: 84, fxSize: 1000 },
  /** Screen shake at the reveal: a short decaying jitter (off with reduce motion). */
  shake: { ms: 300, amp: 12 },
  /** Realm and boss name under the portrait. */
  caption: { x: 1300, y: 826, bandW: 1160, bandH: 180, realmSize: 62, bossSize: 40, markerSize: 76, markerGap: 18, lineGap: 10, riseY: 26, ruleW: 520 },
  /** Rim light of a silhouette per realm. */
  rim: { classic: 0xffd36a, gale_road: 0x9be7ff, cinderfrost: 0xff9a4a, ebbing_reach: 0x6fe0d0, ashen_abyss: 0xff6a2a } satisfies Record<RealmId, number>,
  silhouetteFill: 0x050208,
  /** The overview map in the corner: always shows all five realms and where the tour is. */
  mini: { x: 1614, y: 32, w: 266, h: 172, pad: 26, pin: 30, pinCurrent: 44, ringMs: 1400 },
  /** Cloud lanes: count, speed (px per s), scale, alpha, vertical band (0..1 of the screen height) and how much the camera moves them. */
  clouds: { count: 6, speed: [14, 24, 36], scale: [1.5, 1.1, 0.8], alpha: [0.34, 0.3, 0.26], bandY: [0.05, 0.95], parallax: 0.35, fallbackW: 520, fallbackH: 150, fallbackAlpha: 0.05, fallbackColor: 0xdfe6ff },
  /** Floating dice: normalised start, drift (px per s), spin, size and alpha. */
  dice: [
    { x: 0.62, y: 0.82, vx: 6, vy: -9, spin: 0.55, size: 104, alpha: 0.9, phase: 0 },
    { x: 0.86, y: 0.3, vx: -5, vy: 7, spin: -0.4, size: 82, alpha: 0.8, phase: 1.7 },
    { x: 0.42, y: 0.18, vx: 8, vy: 6, spin: 0.7, size: 66, alpha: 0.7, phase: 3.1 },
    { x: 0.95, y: 0.74, vx: -7, vy: -6, spin: -0.6, size: 90, alpha: 0.82, phase: 4.6 },
  ],
  /** A die's flip: how fast it tumbles about its horizontal axis. */
  dieFlipHz: 0.22,
  dieBob: 14,
  /** 3D dice (art pack 22): how long a die rests on a number, how fast the turn frames play, how much it swells mid-turn, its in-plane sway, and the share of the art cell the cube fills. */
  die3d: { restS: 2.4, tumbleFps: 12, hop: 0.1, sway: 0.22, cubeFill: 0.61 },
  /** Motes: counts and look. */
  motes: { dust: 26, ember: 18, dustSize: 4, emberSize: 6, dustAlpha: 0.32, emberAlpha: 0.8, dustColor: 0xfff1d6, emberColor: 0xff9a3a, rise: [10, 34], sway: 26 },
  /** The menu column, its gradient, the logo and the corner info. */
  column: { x: 60, width: 640, gradientW: 1020, gradientAlpha: 0.9, logoY: 30, logoWidth: 600, logoBobPx: 6, logoBobMs: 3200, shineMs: 4200, shineAlpha: 0.26, top: 224, bottom: 1056, primaryH: 120, gap: 14, gapMin: 4, infoRight: 1880, infoY: 1046, hintY: 1000, infoSize: 26 },
  colors: { gold: UI_COLOR.gold, text: UI_COLOR.text, dim: UI_COLOR.dim, ink: 0x0a0410, ember: 0xff7a30 },
} as const;

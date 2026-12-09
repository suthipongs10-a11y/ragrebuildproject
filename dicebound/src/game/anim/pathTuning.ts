/**
 * Skill paths (paths.json) on screen: the choice cards, hero emblems and ultimate gauge, status marks, the ultimate's
 * cut-in and the small cues. Times in ms (game clock: the speed button scales them), sizes in design px.
 * The procedural ultimate effects have their own table in pathFxTuning.ts.
 */

/** The eleven looks a path can have; art ids and procedural drawings are keyed by it. */
export type PathKey = 'fire' | 'frost' | 'storm' | 'lantern' | 'sun' | 'gate' | 'thorn' | 'blood' | 'fate' | 'bramble' | 'gale';

/**
 * Statuses a path lays that wear an icon (`vigil` is a cleric's brief ready mark, not a lasting status). The knight,
 * warrior and archer marks are read off path counters: `guard` Intercept pips, `grudge` Thornoath's rally stacks,
 * `bloodied` Bloodroar's rally stacks, `fate` the Fate Die, `crosswind` the archer's brief counter-shot mark.
 */
export type MarkName = 'scorch' | 'chill' | 'frozen' | 'brand' | 'mark' | 'surge' | 'thorns' | 'guard' | 'vigil' | 'grudge' | 'bloodied' | 'fate' | 'crosswind';

export const PATH_TUNING = {
  /** Path id -> look key (paths.json has no such field); it names the art `path_emblem_<key>` and `fx_ult_<class>_<key>`. */
  keys: { cinderseer: 'fire', rimeweaver: 'frost', thunderwright: 'storm', lanternkeeper: 'lantern', sunbrand: 'sun',
    gatewarden: 'gate', thornoath: 'thorn', bloodroar: 'blood', fateblade: 'fate', bramble: 'bramble', gale: 'gale',
  } as Record<string, PathKey>,
  /** The path colour of each look (the `color` of its path in paths.json; a test keeps them equal). */
  keyColor: { fire: 0xe8572a, frost: 0x7fd3f0, storm: 0xf2c230, lantern: 0xffc857, sun: 0xffb31a, gate: 0xe8b64c, thorn: 0xb8323f, blood: 0xc8102e, fate: 0xe8c547, bramble: 0x4e8a3a, gale: 0x7fd4e8 } as Record<PathKey, number>,
  /** Colours of the status icons (the status colours the art will be drawn in). */
  statusColor: { scorch: 0xff7a2a, chill: 0x9ee6ff, frozen: 0x7fd3f0, brand: 0xffb31a, mark: 0xff5577, surge: 0xffe066, thorns: 0xb8323f, guard: 0xe8b64c, vigil: 0xffd36b, grudge: 0xc8452f, bloodied: 0xff3b3b, fate: 0xe8c547, crosswind: 0x7fd4e8 } as Record<MarkName, number>,
  /** Role chip colours of the choice card: strong against (green) and weak against (red). */
  chip: { strong: 0x56d26a, weak: 0xff6b5e },

  /** The path choice screen. */
  choice: {
    dim: 0.88,
    titleY: 50,
    titleSize: 52,
    subY: 104,
    subSize: 26,
    nextSize: 24,
    cardsY: 138,
    cardW: 580,
    cardH: 900,
    gap: 24,
    pad: 22,
    radius: 18,
    line: 5,
    headerH: 96,
    emblem: 76,
    nameSize: 42,
    tagSize: 22,
    tierChip: 20,
    tierName: 25,
    descSize: 22,
    descMin: 17,
    descStep: 1,
    lineGap: 1.2,
    rowGap: 12,
    lockedAlpha: 0.55,
    synergySize: 22,
    chipSize: 21,
    chipPadX: 12,
    chipH: 32,
    chipGap: 8,
    labelSize: 21,
    washAlpha: 0.14,
    headerAlpha: 0.55,
    focusPad: 8,
    focusLine: 6,
    hoverLift: 6,
    padlock: 20,
  },

  /** Emblem and ultimate pips under a hero's skill gauge (rowY keeps the back row's pips inside the panel). */
  mark: {
    emblem: 34,
    /** The emblem sits left of the HP bar; the pips are one row under the skill gauge, as wide as the HP bar. */
    emblemX: -62,
    emblemY: 30,
    rowY: 46,
    barW: 84,
    pipH: 9,
    pipGap: 3,
    edge: 2,
    empty: 0x2a1a35,
    full: 0xfff2a0,
    glow: 0xffe066,
    pop: 240,
    popScale: 1.7,
    glowPeriod: 640,
    glowLow: 0.25,
    glowHigh: 0.95,
    readySize: 70,
    /** The emblem spins while the gauge is full (turns per second). */
    spin: 0.6,
  },

  /**
   * Status icons over a fighter's head: `headGap` is the space between the drawn head and the icons, in the fighter's
   * own px (it is scaled with the fighter, like the icons).
   */
  status: { icon: 44, gap: 4, headGap: 10, pop: 200, popScale: 1.8, floatLift: 40, maxRounds: 9 },

  /** The ultimate's cut-in: dim, band slides in, hold, band out (framework_ux §3), then the effect. */
  cutIn: {
    dim: 0.5,
    dimIn: 120,
    slide: 180,
    hold: 600,
    out: 150,
    bandY: 520,
    bandH: 300,
    bandSkew: 44,
    bandAlpha: 0.9,
    edge: 6,
    lines: 16,
    lineAlpha: 0.22,
    portraitH: 560,
    portraitX: 310,
    portraitBottom: 40,
    rim: 0.55,
    textX: 650,
    kicker: 30,
    name: 76,
    sub: 34,
    textW: 1160,
    gap: 8,
    /** From the 3rd ultimate of a fight on, only a name banner. */
    shortAfter: 2,
    short: { in: 110, hold: 300, out: 150, size: 60, plateH: 110, plateAlpha: 0.85, y: 380 },
    calm: { fade: 150, hold: 500 },
    shake: 6,
    shakeMs: 200,
    flash: 0.35,
    flashMs: 60,
  },

  /** Small callouts and pops (all through the battle's float helper). */
  cue: {
    size: 30,
    bigSize: 38,
    lift: 30,
    traitCooldown: 700,
    awaken: { ring: 420, scale: 3, flash: 320, beamScale: 1.3 },
    ready: { size: 36 },
    tick: 28,
    banner: { hold: 650, holdNext: 420 },
    /**
     * The small cues of the knight, warrior and archer paths: `fx` is the drawn 4-frame sheet (pack 26), `fallback` an
     * existing effect played tinted in the path colour while it is not drawn (`scale` / `fallbackScale` are theirs); `onTarget`: plays on the foe, else on the hero.
     */
    knack: {
      intercept: { fx: 'fx_path_intercept', fallback: 'fx_enemy_shield', key: 'gate', scale: 0.72, fallbackScale: 1, lift: 80, onTarget: false },
      thorns: { fx: 'fx_path_thorns', fallback: 'fx_crit_slash', key: 'thorn', scale: 0.72, fallbackScale: 0.9, lift: 80, onTarget: true },
      bloom: { fx: 'fx_path_bloom', fallback: 'fx_poison_cloud', key: 'bramble', scale: 0.8, fallbackScale: 0.7, lift: 70, onTarget: true },
      fated: { fx: 'fx_path_fated', fallback: 'fx_six_burst', key: 'fate', scale: 0.78, fallbackScale: 0.8, lift: 80, onTarget: true },
      crosswind: { fx: 'fx_path_crosswind', fallback: 'fx_arrow_hit', key: 'gale', scale: 0.72, fallbackScale: 0.9, lift: 80, onTarget: true },
    },
    /**
     * One frame of a drawn pack-26 cue: each is a 4-frame story (build, peak, fade), too quick to read at the shared
     * `TUNING.fx.frame`. The tinted stand-ins keep that shared speed.
     */
    knackFrameMs: 100,
    /** The brief Crosswind mark on the archer that shot back (ms). */
    crosswindHold: 700,
  },
} as const;

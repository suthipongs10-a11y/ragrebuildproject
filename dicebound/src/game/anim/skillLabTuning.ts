/**
 * Skill Lab (skilllab.html): a dev page that plays the skill paths on the real battle screen. Only the lab reads this.
 * Times in ms of game clock, sizes in design px unless noted.
 */

/** A small cue the lab can play: one of the drawn path cues, a Vigil, or a status icon (its MarkName). */
export type LabCue = 'intercept' | 'thorns_reflect' | 'bloom' | 'fated' | 'crosswind' | 'vigil' | 'scorch' | 'chill' | 'frozen' | 'brand' | 'mark' | 'surge' | 'thorns' | 'guard' | 'grudge' | 'bloodied' | 'fate';

export const SKILL_LAB = {
  /** Every lab fight starts from this seed, so a button press always plays the same thing. */
  seed: 2612,
  /** Run difficulty the lab arena is built on. */
  difficulty: 'normal',
  /** The hero line (one of each class, front to back) and their tier (art and stats). */
  team: ['knight', 'warrior', 'archer', 'mage', 'cleric'],
  heroTier: 2,
  /** The wave every lab fight faces: a flyer for Intercept, a tough one so a fight lasts a few rounds. */
  enemies: ['skeleton_knight', 'gargoyle', 'bog_zombie', 'imp'],
  /** Skill level of the class under test: `skill` plays the path skill (with its trait and ultimate), `empowered` its upgrade. */
  level: { skill: 3, empowered: 4 },
  /** "Real fight": at most this many rounds; the tested hero starts this many ultimate pips short of full (0 = full). */
  fight: { rounds: 6, gaugeShort: 0, pause: 350 },
  /** Damage shown on a scripted Thorns reflect / Bloom (the cue buttons; a real fight works its own out). */
  cueDamage: 12,
  /** Paths in the picker: the six pack-26 paths first. */
  order: ['gatewarden', 'thornoath', 'bloodroar', 'fateblade', 'bramble', 'gale', 'cinderseer', 'rimeweaver', 'thunderwright', 'lanternkeeper', 'sunbrand'],
  /** The cue buttons of each path (the drawn cues first, then the status icons it lays). */
  cues: {
    gatewarden: ['intercept', 'guard'],
    thornoath: ['thorns_reflect', 'thorns', 'grudge', 'mark'],
    bloodroar: ['bloodied', 'surge'],
    fateblade: ['fated', 'fate', 'mark'],
    bramble: ['bloom', 'chill', 'mark'],
    gale: ['crosswind', 'surge'],
    cinderseer: ['scorch'],
    rimeweaver: ['chill', 'frozen'],
    thunderwright: [],
    lanternkeeper: ['vigil', 'surge'],
    sunbrand: ['brand', 'mark'],
  } as Record<string, readonly LabCue[]>,
  /** Sound: the starting effects volume (0..1, the slider moves it) and how many of the last sounds the log line shows. */
  sound: { volume: 0.7, logShown: 10 },
  /** Game speeds offered (the tweener's speed; below 1 is slow motion for looking at frames). */
  speeds: [0.25, 0.5, 1, 2],
  /** After a fresh field the monsters walk in: wait this long before playing anything (TUNING.spawn plus margin). */
  enterWait: 700,
  /** An action that runs longer than this (ms of wall clock at speed x1; scaled by the game speed) is cut off and reported. */
  watchdogMs: 20000,
  /** The same for "Real fight" (several rounds). */
  fightWatchdogMs: 60000,
  /** The page's own clock steps in when the browser's frame callback has been silent this long (ms), and ticks this often. */
  stallMs: 250,
  stallTickMs: 50,
  /** A stalled clock still moves the lab by at most this much per step (ms), like the ticker's own cap. */
  stallStepMax: 100,
  /** Desktop: space kept under the canvas for the status line, besides its own height (CSS px). */
  statusGap: 8,
  /** Portrait screens: the canvas takes at most this share of the window height. */
  portraitMaxH: 0.5,
  /** "Battle" view: the canvas shows only the battle panel, this many design px of margin around it. */
  cropPad: 8,
  /** Frame of each drawn cue shown on its button (frame 0 is a small spark; this is the cue at its fullest). */
  cueIconFrame: { intercept: 1, thorns: 2, bloom: 2, fated: 1, crosswind: 1 } as Record<string, number>,
  /** A screen narrower than this (CSS px; its height counts times `smallAspect`) opens on the battle panel alone. */
  smallWidth: 1000,
  smallAspect: 16 / 9,
  /** Size of the art previews under the canvas (CSS px). */
  thumb: 72,
  /** Hand-gear section: the items each grade button equips, the close-up view and the run-in's pause at the target. */
  handGear: {
    rarity: { plain: 'common', fine: 'rare', legend: 'legendary' },
    weaponBase: { knight: 'sword', warrior: 'sword', archer: 'bow', mage: 'staff', cleric: 'staff' } as Record<string, string>,
    daggerBase: 'dagger',
    armourBase: 'plate',
    tiers: [1, 2, 3],
    /** "Close-up" view: this many design px around the chosen hero, drawn this many times larger. */
    zoomBox: { width: 360, height: 300 },
    zoom: 3,
    zoomLift: 90,
    /** Run-in: how long the hero stays at the target after its swing before running back. */
    runHold: 450,
  },
} as const;

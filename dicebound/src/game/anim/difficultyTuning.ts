/** Difficulty presentation: run-start curse banner, elite badge, shield number, boss phase banner. Times in ms, sizes in design px. */
export const DIFFICULTY_TUNING = {
  /** Run-start banner (reuses ComboBanner): title, one curse per line, longer hold so a phone player can read it. */
  modifiers: { sub: 44, hold: 2400, holdCalm: 1600, color: 0xff6b5e },
  /** Boss second-phase banner. */
  phase: { sub: 44, hold: 1300, color: 0xff6b5e, shake: 16, fx: 'fx_boss_phase_shift', fxScale: 1.8, fxLift: 80 },
  /** Elite flash when the badge appears. */
  /** Pack 09 loops on a fighter: the elite ring at its feet (share of body width, lift of the ring centre) and the shield bubble (share of body height). */
  loops: { eliteWidth: 1.5, eliteLift: 18, shieldSize: 1.25, shieldMin: 150, shieldFrames: 2 },
  elite: { fx: 'fx_boss_aura', fxScale: 1.1, fxLift: 60, wait: 260 },
  /** Badge over an elite's head: bold gold plate with the trait name. */
  badge: { font: 40, color: 0xffd23a, plate: 0x2a1a35, plateAlpha: 0.9, padX: 14, padY: 4, radius: 10, line: 4, gap: 10, pop: 220, startScale: 1.6 },
  /** Shield number beside the HP bar. */
  shieldNumber: { font: 38, stroke: 7, gap: 8, lift: 18, pop: 200 },
  /** Shield bar: a bold strip above the HP bar, full width when the shield equals max HP. */
  shieldBar: { height: 8, gap: 3 },
  /** Floating "+N" when a shield goes up. */
  shieldFloat: { lift: 30 },
} as const;

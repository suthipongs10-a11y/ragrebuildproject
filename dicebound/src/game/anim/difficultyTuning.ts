/** Difficulty presentation: run-start curse banner, elite badge, shield number, boss phase banner. Times in ms, sizes in design px. */
export const DIFFICULTY_TUNING = {
  /** Run-start banner (reuses ComboBanner): title, one curse per line, longer hold so a phone player can read it. */
  modifiers: { sub: 44, hold: 2400, holdCalm: 1600, color: 0xff6b5e },
  /** Boss second-phase banner. */
  phase: { sub: 44, hold: 1300, color: 0xff6b5e, shake: 16, fx: 'fx_boss_phase_shift', fxScale: 1.8, fxLift: 80 },
  /** Pack 09 loops on a fighter: the elite ring at its feet (share of body width, lift of the ring centre) and the shield bubble (share of body height). */
  loops: { eliteWidth: 1.5, eliteLift: 18, shieldSize: 1.25, shieldMin: 150, shieldFrames: 2 },
  /**
   * An elite on the field: flash as it appears, a body `scale` times the plain monster, a glow copy of its sprite in
   * the affix colour (`glowScale` of the body, alpha pulsing between `glowAlpha` ± `glowPulse` over `glowPeriod` ms),
   * and the pop when an affix goes off (`popCooldown`: the same pop on the same elite waits this long; `warnHold`: the
   * summoner's warning stays on screen this long).
   */
  elite: { fx: 'fx_boss_aura', fxScale: 1.1, fxLift: 60, wait: 260, scale: 1.15, glowScale: 1.1, glowAlpha: 0.55, glowPulse: 0.2, glowPeriod: 1400, ringAlpha: 0.9, popCooldown: 900, popLift: 40, popSize: 30, warnHold: 420, slainWait: 200 },
  /** Badge over an elite's head: affix icons and names on a dark plate edged in the affix colour. */
  badge: { font: 26, plate: 0x1c1226, plateAlpha: 0.9, padX: 10, padY: 3, radius: 9, line: 3, gap: 8, icon: 30, iconGap: 4, pop: 220, startScale: 1.6, edge: 10 },
  /** NEXT WAVE panel: a ring in the affix colour behind an elite's icon, and its affix icons in the top corner. */
  wave: { ring: 5, ringPad: 2, ringAlpha: 0.95, fill: 0.22, icon: 34, iconInset: 6 },
  /** Shield number beside the HP bar. */
  shieldNumber: { font: 38, stroke: 7, gap: 8, lift: 18, pop: 200 },
  /** Shield bar: a bold strip above the HP bar, full width when the shield equals max HP. */
  shieldBar: { height: 8, gap: 3 },
  /** Floating "+N" when a shield goes up. */
  shieldFloat: { lift: 30 },
} as const;

/** Battle skill presentation: gauge, cast moment, callout, taunt mark, banner and effect pacing. Times in ms, sizes in design px. */
export const SKILL_TUNING = {
  /** Live particles across every skill effect at once. */
  particleCap: 56,
  /** Pips under the HP bar. Big on purpose: the scene is shown at about a third of its size on a phone. */
  gauge: { height: 14, gap: 3, offsetY: 6, edge: 2, empty: 0x2a1a35, team: 0x4cc4ff, enemy: 0xff9a3c, full: 0xfff2a0, glow: 0xffe066, pulsePeriod: 560, pulseLow: 0.35, pulseHigh: 0.95, pop: 200, flash: 280, extra: 10, readySize: 110 },
  taunt: { ringRx: 78, ringRy: 22, line: 7, color: 0xff7a3a, badgeX: 50, badgeY: -142, badgeRadius: 30, font: 38, pulsePeriod: 700, pop: 300 },
  cast: {
    step: 30,
    stepIn: 90,
    stepOut: 170,
    flash: 240,
    levelScale: 0.12,
    tierScale: { normal: 1, legendary: 1.15, mythic: 1.3 },
    dim: { alpha: 0.4, in: 120, hold: 520, out: 280 },
    /** Callout text above the caster; `edge`: a long name is pushed in until it is this far inside the battle panel. */
    callout: { team: 64, enemy: 48, legendary: 74, mythic: 88, in: 150, hold: 640, out: 280, rise: 46, stroke: 10, lift: 46, stack: 100, overlapX: 340, startScale: 0.55, overshoot: 1.18, margin: 190, underline: 6, edge: 12 },
    /** Sparks around a legendary or mythic callout. */
    tierSparks: { legendary: 6, mythic: 10, radius: 120 },
    hitGap: 130,
    healGap: 90,
    shieldHold: 200,
  },
  shake: { medium: 10, heavy: 16 },
  levelUp: { banner: { y: 330, width: 640, height: 220, in: 200, hold: 1100, out: 320, title: 54, level: 70, startScale: 1.3 }, flash: 320, wait: 480, beamScale: 1.2 },
  info: { x: 18, y: 18, width: 600, pad: 18, title: 36, skill: 38, body: 30, small: 26, line: 4, radius: 12, back: 0.94 },
  fx: {
    sweep: { time: 340, ghosts: 3, ghostGap: 46, radius: 150, tipAngle: 1.15, inset: 120, arc: 0.4, reach: 150 },
    slam: { lift: 52, up: 150, down: 80, ring: 520, crack: 420, rays: 9, rayLength: 190, wave: 460 },
    rain: { count: 22, spread: 300, flight: 280, dx: 300, startY: -80, size: 120, jitterX: 80, jitterY: 36 },
    meteor: { fall: 440, startX: 440, startY: -150, radius: 56, rune: 220, shards: 3, shardFall: 220, tail: 260 },
    holy: { rise: 260, hold: 300, fade: 360, width: 130, height: 440, slices: 18, motes: 5 },
    sting: { time: 110, fade: 170, width: 16, drips: 5 },
    heavy: { rear: 300, smash: 90, hold: 120, back: 34, lift: 20, squash: 0.12, starOuter: 150, starInner: 62, starTime: 320, points: 12 },
    cry: { rings: 3, ringGap: 110, ring: 520, radius: 280, lines: 12, pulse: 300 },
    dive: { time: 440, apex: 230, hold: 240, back: 260 },
    spit: { windup: 130, flight: 400, apex: 120, radius: 26, drops: 10 },
    mend: { spores: 5, flight: 460, swirl: 620, swirlRadius: 46 },
    regen: { rings: 3, ringGap: 100, ring: 480, plus: 3 },
    venom: { blobs: 8, life: 1000, size: 170, bubbles: 8, squat: 160 },
    shock: { speed: 1250, lift: 40, rocks: 10, crest: 80 },
    /** Class B skills: shield wall, execute, piercing shot, chain lightning, blessing. */
    wall: { rise: 240, hold: 560, fade: 320, width: 130, height: 210, offsetX: 76, stagger: 55, ring: 540, dust: 6, glint: 380 },
    cleave: { rear: 260, drop: 120, length: 480, width: 86, tilt: 0.22, hold: 140, fade: 280, flash: 260, flashAlpha: 0.5, ring: 600, lunge: 60, charge: 280 },
    pierce: { charge: 220, speed: 3600, glow: 30, core: 12, trail: 420, extend: 200, star: 120, arrow: 150, spark: 7 },
    chain: { charge: 200, jitter: 26, step: 40, under: 28, glow: 18, core: 8, time: 340, sparks: 5, hop: 90 },
    bless: { rise: 280, hold: 440, fade: 360, width: 150, height: 500, slices: 18, motes: 7, halo: 640, shimmer: 8, lift: 230 },
    frenzy: { flare: 360, jitter: 6, slashes: 5, slashGap: 48, length: 150 },
  },
  skillBannerSparks: 8,
} as const;

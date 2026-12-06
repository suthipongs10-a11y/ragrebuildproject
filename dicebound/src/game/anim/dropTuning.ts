import type { Rarity } from '../../data/gameSchema';

/** How big each rarity's drop moment is. Times in ms (scaled by game speed), sizes in design px. */
interface DropProfile {
  /** The orb flies from the source to the card spot. */
  pop: number;
  /** The card scales in. */
  open: number;
  /** The card stays on screen. */
  hold: number;
  /** The card flies to its owner. */
  fly: number;
  /** Card size as a share of the full-size card. */
  scale: number;
  /** Burst at the source: ring size (x ring radius) and how many particles. */
  ring: number;
  burst: number;
  /** Column of light at the source: width and height shares of the awakening pillar, or null for none. */
  beam: { width: number; height: number; grow: number; hold: number; fade: number } | null;
  /** Rays turning behind the card (0 = none, 8 = one set, 16 = both). */
  rays: 0 | 8 | 16;
  shake: 'light' | 'medium' | 'heavy' | 'huge' | null;
  /** Dark wash over the whole scene while the card is held. */
  dim: number;
  /** Full-screen flash at the card's reveal. */
  flash: number;
  /** Size of the rarity word shown big above the card (0 = not shown). */
  title: number;
  wings: boolean;
  /** Existing audio ids played at the pop and at the reveal. */
  popSound: string | null;
  revealSound: string | null;
}

export const DROP_TUNING = {
  card: { width: 520, height: 230, pad: 22, disc: 84, icon: 118, name: 54, rarity: 40, stat: 40, radius: 26, border: 9, back: 0.94, plateShade: 0.35 },
  /** Pack 09 chest and light: sizes in scene px, times in ms, `quick` shortens the chest beat for common and advanced drops. */
  art: { chestSize: 150, chestIn: 110, chestShut: 130, chestOpen: 220, chestFade: 110, openPop: 1.18, beamLift: 70, beamScale: 1.6, burstLift: 60, burstScale: 1.3, revealScale: 3.2, quick: 0.55, equipFlashLift: 90, equipFlashScale: 1.2 },
  orb: { radius: 44, icon: 78, arc: 150, pulse: 0.1 },
  /** Where the card is shown, in scene px: the middle of the board. */
  stage: { x: 384, y: 432, titleLift: 196 },
  /** Particles come from the shared capped pool; these shape one burst. */
  particles: { speed: 520, gravity: 900, life: 620, size: 30, endSize: 8, arriveSpeed: 260, arriveLife: 380 },
  /** The light rings at the source and where the card lands. */
  ring: { radius: 90, line: 12, time: 520, from: 0.3, arriveTo: 1.3 },
  rays: { length: 760, wedge: 0.085, alpha: 0.5, spin: 0.07 },
  fly: { arc: 120, endScale: 0.24, fadeFrom: 0.8, arrive: 8 },
  /** The slow drift of a held card (a stand-in for slow motion). */
  drift: { grow: 0.07, wobble: 0.012 },
  flash: { in: 70, out: 360, red: 0xff2a3a, warm: 0xfff0b0 },
  wings: { scale: 1.1, lift: 20 },
  title: { in: 200, out: 220, stroke: 12, startScale: 1.7 },
  calm: { hold: 800, flash: 0.28, flashTime: 240, fly: 160 },
  tiers: {
    common: { pop: 100, open: 70, hold: 1000, fly: 170, scale: 0.62, ring: 0.7, burst: 6, beam: null, rays: 0, shake: null, dim: 0, flash: 0, title: 0, wings: false, popSound: 'coin', revealSound: null },
    advanced: { pop: 130, open: 90, hold: 1100, fly: 220, scale: 0.8, ring: 1, burst: 10, beam: { width: 0.4, height: 0.55, grow: 110, hold: 60, fade: 160 }, rays: 0, shake: null, dim: 0, flash: 0, title: 0, wings: false, popSound: 'coin', revealSound: null },
    rare: { pop: 170, open: 130, hold: 1300, fly: 260, scale: 1, ring: 1.5, burst: 16, beam: { width: 0.75, height: 0.8, grow: 160, hold: 120, fade: 240 }, rays: 0, shake: 'light', dim: 0, flash: 0, title: 0, wings: false, popSound: 'upgrade', revealSound: 'level_up' },
    legendary: { pop: 240, open: 200, hold: 1700, fly: 320, scale: 1.05, ring: 2.2, burst: 28, beam: { width: 1.3, height: 1.05, grow: 220, hold: 300, fade: 380 }, rays: 8, shake: 'heavy', dim: 0.4, flash: 0.45, title: 80, wings: false, popSound: 'upgrade', revealSound: 'jackpot' },
    mythic: { pop: 300, open: 260, hold: 2000, fly: 380, scale: 1.15, ring: 3, burst: 40, beam: { width: 2.1, height: 1.3, grow: 300, hold: 520, fade: 520 }, rays: 16, shake: 'huge', dim: 0.6, flash: 0.9, title: 100, wings: true, popSound: 'jackpot', revealSound: 'six' },
  } satisfies Record<Rarity, DropProfile>,
  /** Auto-equip feedback on the unit that got the item. */
  equip: { glint: 360, ringTime: 520, ring: { rx: 70, ry: 20, line: 8 }, iconSize: 70, iconRise: 70, iconTime: 760, statRise: 38, lift: 190, sparks: 7, sparkLift: 40 },
  /** "Sold +N" at the bag when the inventory was full. */
  sold: { size: 44, hold: 900, rise: 60 },
} as const;

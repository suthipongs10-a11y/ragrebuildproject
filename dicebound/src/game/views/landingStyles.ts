/** How each tile kind looks when the pawn lands on it. One table, keyed by the tile's effect kind, so a new kind only adds a row. */
export type ShapeId = 'coin' | 'star' | 'cross' | 'spark' | 'shard' | 'card' | 'die' | 'mote';
/** Where the particles fly after the burst: the gold counter in the top bar, or the battle panel. */
export type TravelTo = 'gold' | 'battle';
export type ShakeWeight = 'light' | 'medium' | 'heavy' | 'huge';

export interface LandingStyle {
  color: number;
  /** Second tint for the ring and every other particle, so a burst is never one flat colour. */
  accent: number;
  shape: ShapeId;
  alt: ShapeId;
  count: number;
  /** Launch speed in design px per second, size in design px. */
  speed: number;
  size: number;
  /** Positive pulls particles down, negative lifts them. */
  gravity: number;
  /** Half-width of the launch cone in radians around straight up; PI = all round. */
  cone: number;
  life: number;
  travel?: TravelTo;
  additive: boolean;
  weight: ShakeWeight;
  /** Dark flash plus a jagged crack across the tile. */
  crack?: boolean;
  flash: number;
}

const UP = 1.15;
const ALL = Math.PI;

export const DEFAULT_STYLE: LandingStyle = { color: 0xfff0c4, accent: 0xffffff, shape: 'mote', alt: 'star', count: 10, speed: 450, size: 24, gravity: 500, cone: ALL, life: 700, additive: true, weight: 'light', flash: 0xfff0c4 };

export const LANDING_STYLES: Record<string, LandingStyle> = {
  gold: { color: 0xffc928, accent: 0xfff2a6, shape: 'coin', alt: 'coin', count: 14, speed: 700, size: 34, gravity: 1500, cone: UP, life: 760, travel: 'gold', additive: false, weight: 'medium', flash: 0xffd34a },
  shop: { color: 0xffc928, accent: 0xfff2a6, shape: 'coin', alt: 'star', count: 10, speed: 575, size: 30, gravity: 1100, cone: UP, life: 700, additive: false, weight: 'light', flash: 0xffd34a },
  recruit: { color: 0x8fd0ff, accent: 0xffffff, shape: 'star', alt: 'star', count: 14, speed: 650, size: 38, gravity: 200, cone: ALL, life: 760, travel: 'battle', additive: true, weight: 'medium', flash: 0xbfe6ff },
  xp_all: { color: 0x8fd0ff, accent: 0xffffff, shape: 'star', alt: 'mote', count: 14, speed: 625, size: 36, gravity: 200, cone: ALL, life: 760, travel: 'battle', additive: true, weight: 'medium', flash: 0xbfe6ff },
  heal_pct: { color: 0x58e07c, accent: 0xd6ffe0, shape: 'cross', alt: 'cross', count: 12, speed: 420, size: 32, gravity: -300, cone: 1.3, life: 1000, additive: false, weight: 'light', flash: 0x7cf0a0 },
  team_atk_pct: { color: 0xff6a1f, accent: 0xffd36a, shape: 'spark', alt: 'mote', count: 18, speed: 900, size: 38, gravity: 380, cone: ALL, life: 700, additive: true, weight: 'medium', flash: 0xff8a3a },
  team_shield: { color: 0x4cb8ff, accent: 0xe0f6ff, shape: 'shard', alt: 'shard', count: 14, speed: 650, size: 38, gravity: 520, cone: ALL, life: 760, additive: false, weight: 'medium', flash: 0x7fd4ff },
  damage_pct: { color: 0xc4162e, accent: 0x3a0612, shape: 'mote', alt: 'shard', count: 16, speed: 800, size: 36, gravity: 420, cone: ALL, life: 760, additive: false, weight: 'heavy', crack: true, flash: 0xff2a3a },
  enemy_atk_pct: { color: 0xc4162e, accent: 0x3a0612, shape: 'shard', alt: 'mote', count: 16, speed: 775, size: 36, gravity: 420, cone: ALL, life: 760, additive: false, weight: 'heavy', crack: true, flash: 0xff2a3a },
  gamble: { color: 0xb36bff, accent: 0xf0dcff, shape: 'die', alt: 'card', count: 12, speed: 550, size: 38, gravity: 680, cone: UP, life: 860, additive: false, weight: 'heavy', flash: 0xc58bff },
  fate: { color: 0xb36bff, accent: 0xf0dcff, shape: 'card', alt: 'mote', count: 12, speed: 500, size: 38, gravity: 120, cone: ALL, life: 900, additive: false, weight: 'heavy', flash: 0xc58bff },
  force_die: { color: 0xffe08a, accent: 0xffffff, shape: 'die', alt: 'star', count: 10, speed: 575, size: 36, gravity: 600, cone: UP, life: 800, additive: false, weight: 'medium', flash: 0xffe08a },
  reroll: { color: 0xffe08a, accent: 0xffffff, shape: 'die', alt: 'star', count: 10, speed: 575, size: 36, gravity: 600, cone: UP, life: 800, additive: false, weight: 'medium', flash: 0xffe08a },
};

export function landingStyle(kind: string | undefined): LandingStyle {
  return (kind !== undefined ? LANDING_STYLES[kind] : undefined) ?? DEFAULT_STYLE;
}

/** One step up the shake scale; a crit double or a combo makes any landing hit harder. */
export function heavier(weight: ShakeWeight): ShakeWeight {
  const order: ShakeWeight[] = ['light', 'medium', 'heavy', 'huge'];
  return order[Math.min(order.length - 1, order.indexOf(weight) + 1)] ?? weight;
}

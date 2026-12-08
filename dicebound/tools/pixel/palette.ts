/**
 * The one shared palette of the pixel prototype (32 entries, index 0 = transparent) and the materials the art is
 * authored in. Parts never name a colour: they name a material and a shade (0 = darkest). A tier is a map from
 * materials to ramps of this palette, so tier 2 is the same pixels read through a richer map (a palette swap).
 *
 * Ramps hue-shift: shadows lean to plum/blue, lights lean to warm yellow (storybook light from the top left).
 */
export const PALETTE: readonly string[] = [
  '#00000000', // 0 transparent
  '#2b1530', // 1 plum outline (matches the logo's dark plum)
  '#4a2541', // 2 deep plum
  '#4f4a6e', // 3 steel shadow (violet)
  '#7d7c9e', // 4 steel
  '#b3b6cc', // 5 steel light
  '#eef0f5', // 6 steel shine
  '#5e1a33', // 7 crimson shadow
  '#9c2a3a', // 8 crimson
  '#d64a3f', // 9 crimson light
  '#f2875a', // 10 crimson glow (warm)
  '#7a4419', // 11 gold shadow
  '#c27c22', // 12 gold
  '#f2b134', // 13 gold light (UI gold)
  '#ffe79a', // 14 gold shine
  '#5c3326', // 15 leather shadow
  '#8c5434', // 16 leather
  '#bf8452', // 17 leather light
  '#c47258', // 18 skin shadow
  '#f0b48a', // 19 skin
  '#7a5040', // 20 fur shadow (warm umber)
  '#b98d66', // 21 fur
  '#e2c290', // 22 fur light (sand)
  '#f7e6bd', // 23 fur cream
  '#ff4a3d', // 24 eye red
  '#ffffff', // 25 white
  '#1f3d5c', // 26 royal shadow
  '#2f6f8f', // 27 royal
  '#47a6b0', // 28 royal light (teal)
  '#97e3cf', // 29 royal glow
  '#fff6d6', // 30 smear pale
  '#ffd27a', // 31 smear warm
];

/** What a pixel is made of. Each material has a fixed number of shades (dark -> light). */
export const MATERIALS = {
  outline: 1,
  steel: 4,
  /** Edging on armour: plain steel on tier 1, gold on tier 2. */
  trim: 3,
  /** Cape and tabard. */
  cloth: 4,
  plume: 4,
  shield: 3,
  emblem: 3,
  gold: 4,
  leather: 3,
  skin: 2,
  fur: 4,
  furDark: 2,
  eye: 1,
  white: 1,
  smear: 2,
} as const;

export type Material = keyof typeof MATERIALS;
export type TierId = 't1' | 't2';

/** Pixel codes: 0 = empty, then every (material, shade) pair in declaration order. */
const BASE: Record<Material, number> = (() => {
  const out = {} as Record<Material, number>;
  let next = 1;
  for (const [mat, shades] of Object.entries(MATERIALS) as Array<[Material, number]>) {
    out[mat] = next;
    next += shades;
  }
  return out;
})();
export const CODE_COUNT = Object.values(MATERIALS).reduce<number>((sum, n) => sum + n, 1);

/** Code of `shade` (clamped) of `mat`. */
export function code(mat: Material, shade: number): number {
  const n = MATERIALS[mat];
  return BASE[mat] + Math.max(0, Math.min(n - 1, Math.round(shade)));
}

export function materialOf(c: number): { mat: Material; shade: number } | null {
  if (c <= 0) return null;
  for (const [mat, shades] of Object.entries(MATERIALS) as Array<[Material, number]>) {
    const base = BASE[mat];
    if (c >= base && c < base + shades) return { mat, shade: c - base };
  }
  return null;
}

export const OUTLINE = code('outline', 0);

type Ramps = Record<Material, readonly number[]>;

const T1: Ramps = {
  outline: [1],
  steel: [3, 4, 5, 6],
  trim: [3, 4, 5],
  cloth: [7, 8, 9, 10],
  plume: [7, 8, 9, 10],
  shield: [7, 8, 9],
  emblem: [11, 13, 14],
  gold: [11, 12, 13, 14],
  leather: [15, 16, 17],
  skin: [18, 19],
  fur: [20, 21, 22, 23],
  furDark: [15, 20],
  eye: [24],
  white: [25],
  smear: [31, 30],
};

/** Tier 2: gold edging, royal-blue cloth and shield face, a white-gold plume. Same pixels, richer map. */
const T2: Ramps = {
  ...T1,
  trim: [11, 13, 14],
  cloth: [26, 27, 28, 29],
  plume: [12, 13, 14, 25],
  shield: [26, 27, 28],
  emblem: [12, 14, 25],
};

export const TIERS: Record<TierId, Ramps> = { t1: T1, t2: T2 };

/** Palette index of a pixel code under a tier. */
export function paletteIndex(c: number, tier: TierId): number {
  const m = materialOf(c);
  if (!m) return 0;
  return TIERS[tier][m.mat][m.shade] ?? 0;
}

/** [r, g, b, a] of a palette index. */
export function rgba(index: number): [number, number, number, number] {
  const hex = PALETTE[index] ?? '#00000000';
  const v = (i: number): number => parseInt(hex.slice(i, i + 2), 16);
  return [v(1), v(3), v(5), hex.length > 7 ? v(7) : 255];
}

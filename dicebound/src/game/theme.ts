/** Shared colours, sampled from raw/00_style_anchor.png. */
export const COLOR = {
  background: 0x1c1024,
  gold: 0xf2b134,
  cream: 0xf4e3c1,
  muted: 0xa38d7d,
} as const;

/** Rarity colours: one place, used by the omen glow, the unit rings and the log. */
export const RARITY_COLOR = {
  common: 0xd9d6dd,
  advanced: 0x56d26a,
  rare: 0x4aa3ff,
  legendary: 0xffc83a,
  mythic: 0xff3344,
} as const;

export const FONT_FAMILY = 'system-ui, "Segoe UI", "Noto Sans Thai", sans-serif';

export const UI_COLOR = {
  panel: 0x2a1a35,
  panelLine: 0x6b4a86,
  hpBack: 0x24101c,
  hpTeam: 0x56c26a,
  hpEnemy: 0xd9534f,
  shield: 0x7fd4ff,
  damage: 0xffe08a,
  heal: 0x8cf0a0,
  gold: 0xf2b134,
  warn: 0xff6b5e,
  text: 0xf4e3c1,
  dim: 0xa892b8,
  black: 0x000000,
} as const;

/** Roll-combo colours: triple is the jackpot gold, straight a cool blue, pair a friendly green. */
export const COMBO_COLOR = {
  pair: 0x56d26a,
  straight: 0x4aa3ff,
  triple: 0xffc83a,
} as const;

/** The electric look shared by the chain preview and the lightning bolts. */
export const CHAIN_COLOR = {
  glow: 0x6fd8ff,
  core: 0xf2fdff,
  /** A deep blue laid under the bolt so it stays crisp on pale art. */
  under: 0x14409a,
} as const;

/** Every tunable of the asset pipeline lives here (no magic numbers in the steps). */
export type ResizeKernel = 'nearest' | 'lanczos';

export const CONFIG = {
  packs: ['01_characters', '02_monsters', '03_icons', '04_ui', '05_effects', '06_spire', '07_spire_extra', '09_gear_fx', '10_summons_arts', '11_ui_polish', '12_cinderfrost', '13_ebbing_reach', '14_living_board', '15_fortune', '16_paths', '17_ashen_abyss', '18_skill_icons', '19_title', '20_menu', '21_dragon_motion', '22_title_dice', '24_knight_rig', '25_boss_skills', '26_paths_b', '27_hand_gear'] as const,
  rawDir: 'raw',
  outDir: 'assets',
  reportPath: 'docs/ASSET_REPORT.md',

  /** Decided 2026-11-28 (owner delegated the choice): the art is not on a true pixel grid, so nearest drops outline pixels. */
  resizeKernel: 'lanczos' as ResizeKernel,
  sharpenSigma: 0.5,

  /** Raw alpha is noisy (bodies ~252, background up to ~7); snap it to clean 0/255 edges. */
  alphaOpaqueMin: 128,
  /** Effects sit on black: a pixel counts as "lit" above this max(r,g,b). */
  blackLitMin: 20,

  /**
   * Multi-row creature sheets are cut as grids (a row cut only handles one row), and grids centre their pieces.
   * Creatures must stand on a common ground line, so these sheets are bottom-anchored like the one-row ones.
   */
  bottomAnchorGridFiles: [
    'boss_kaldrith_frozen.png', 'boss_kaldrith_sun.png', 'boss_kaldrith_pillars.png', 'boss_brannoch.png', 'boss_brannoch_molten.png',
    'monsters_cinderfrost_a.png', 'monsters_cinderfrost_b.png', 'monsters_cinderfrost_extra.png',
    'boss_hollow_bell.png', 'boss_hollow_bell_dive.png', 'boss_brinegrave.png',
    'monster_barnacle_gunner.png', 'monsters_ebbing_a.png', 'monsters_ebbing_b.png',
    'bounty_purse.png', 'wanderer_mossbell.png', 'wanderer_tollgnaw.png', 'wanderer_glimmerhare.png',
    'spirit_triple.png', 'spirit_straight.png', 'spirit_jackpot.png',
    'monsters_ashen_a.png', 'monsters_ashen_b.png', 'monsters_ashen_c.png',
    'boss_hex_cauldron.png',
  ] as string[],

  /**
   * Animation-in-place sheets: each piece keeps its position inside its grid cell (the whole cell is scaled to final_size)
   * instead of being trimmed and re-anchored. Flapping wings or a fire jet change the trimmed box, which would make the body jump.
   */
  cellAnchoredFiles: [
    'summon_dragon_ashmaw_fly.png', 'summon_dragon_ashmaw_strike.png', 'summon_dragon_moonscale_fly.png', 'summon_dragon_moonscale_cast.png',
    'title_die_tumble.png', 'title_die_poses.png',
    'fx_rockfall_dust.png', 'fx_hex_skulls.png', 'fx_inferno_stream.png', 'fx_grinder_sparks.png', 'fx_lightning_column.png',
    'fx_ult_knight_gate.png', 'fx_ult_knight_thorn.png', 'fx_ult_warrior_blood.png', 'fx_ult_warrior_fate.png', 'fx_ult_archer_bramble.png', 'fx_ult_archer_gale.png',
    'fx_path_intercept.png', 'fx_path_thorns.png', 'fx_path_bloom.png', 'fx_path_fated.png', 'fx_path_crosswind.png',
  ] as string[],

  /** A component is a "body" (its own pose) if it is at least this share of the largest one. */
  bodyAreaShare: 0.2,
  /** Magenta sheets (#FF00FF): pixels this close (RGB distance) to pure magenta are background. */
  magentaKeyDist: 70,
  /** Edge pixels this far from the keyed background are checked for pink bleed. */
  magentaFringePx: 3,
  /** A pixel bleeds pink when min(r,b) - g reaches this (pure magenta = 255, warm browns stay far below). */
  magentaPinkMin: 45,
  /** Sheets whose artwork was drawn with a soft pink glow around it: the glow is keyed out too. */
  magentaHaloFiles: ['ui_chip_tree_nodes.png'] as string[],
  /** In those sheets, pink this strong and connected to the background counts as glow. */
  magentaHaloPinkMin: 30,
  /** After keying, an opaque pixel this pink AND this close to magenta is reported as residue. */
  magentaResidueDist: 130,

  /** Specks smaller than this many pixels are dropped as noise. */
  speckArea: 6,
  /** Erosion radii tried, in order, to break thin bridges between touching poses. */
  erosionRadii: [0, 2, 4, 7],

  /** Tile sheets are full-bleed: look this far around the expected seam for the real one. */
  tileSeamSearch: 48,
  tileSeamInset: 4,

  atlasSize: 2048,
  atlasPadding: 2,
  sceneWebpQuality: 92,
  /** Atlases of resized art ship as lossy WebP (lossless alpha): ~5x smaller, no visible change. */
  atlasWebpQuality: 92,
  /** Never-resized pixel art stays lossless so its hard edges survive. */
  losslessAtlases: ['ui', 'effects'] as readonly string[],

  sampleFiles: [
    ['01_characters', 'char_warrior_t1_sheet.png'],
    ['03_icons', 'icons_relics1.png'],
    ['05_effects', 'fx_explosion.png'],
  ] as const,
  samplesDir: 'docs/asset-samples',
} as const;

/**
 * Art ids of the title scene, in one place. Everything here is optional: a missing id falls back to a drawn stand-in,
 * so the scene looks right today and picks the real picture up the day it lands (art request 19).
 */
export const TITLE_ART = {
  logo: 'logo_dicebound',
  /** 1536x1024 painted map of the five realms. Without it the realm stops are a Ken Burns pan over each realm's battle backdrop. */
  worldMap: 'title_world_map',
  clouds: ['title_cloud_a', 'title_cloud_b', 'title_cloud_c'],
  markers: { open: 'title_marker_open', locked: 'title_marker_locked', abyss: 'title_marker_abyss' },
  /** Numbered sequence `fx_title_boss_reveal_0..5`, drawn additively. */
  revealFx: 'fx_title_boss_reveal',
  /** The teaser boss of the Ashen Abyss; until it exists a drawn silhouette stands in. */
  orrund: 'boss_orrund_portrait',
  dice: ['die_1', 'die_2', 'die_3', 'die_4', 'die_5', 'die_6'],
  /** Art pack 22: a solid 3D die resting with each number on top, and a six-frame turn played between rests. Both are needed; otherwise the flat faces above flip. */
  dice3d: {
    poses: ['title_die_pose_1', 'title_die_pose_2', 'title_die_pose_3', 'title_die_pose_4', 'title_die_pose_5', 'title_die_pose_6'],
    tumble: ['title_die_tumble_0', 'title_die_tumble_1', 'title_die_tumble_2', 'title_die_tumble_3', 'title_die_tumble_4', 'title_die_tumble_5'],
  },
} as const;

/** Standalone images the title scene wants loaded up front (the loader skips ids the manifest does not list). */
export const TITLE_IMAGES: readonly string[] = [
  TITLE_ART.logo,
  TITLE_ART.worldMap,
  TITLE_ART.orrund,
  ...TITLE_ART.clouds,
  ...Object.values(TITLE_ART.markers),
];

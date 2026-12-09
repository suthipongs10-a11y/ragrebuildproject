/**
 * Cut-out knight (art pack 24): parts, pivots, scale corrections and the skeleton, measured on `knight_rig_ref.png`.
 *
 * Units: "ref px" = pixels of the 1024 px reference image (the parts sheets were drawn at about the same scale).
 * The rig's origin is the point on the ground between the feet; x right, y down. Angles are degrees, clockwise.
 * A limb at angle 0 hangs straight down (the parts are drawn upright with the joint at the top).
 *
 * Pivots are fractions of the part's trimmed image (0,0 top-left, 1,1 bottom-right), measured on the raw sheets:
 * e.g. the torso pivot is the belt buckle at raw (590, 290) inside its box x 468..683, y 98..413.
 */

/** The pipeline shrinks every part by this factor (manifest `native x0.25`): texture px -> ref px is 1 / this. */
export const RIG_ART_SCALE = 0.25;

/**
 * Ref px -> actor-frame px. The old painterly knight stands 196 px tall in its 256 px frame; the reference knight
 * is 790 px tall (y 117..906), so this keeps the same on-screen height, feet line and HP bar place.
 */
export const RIG_REF_TO_FRAME = 196 / 790;

export type PartId =
  | 'head_helmet' | 'head_gold' | 'torso' | 'cape' | 'fist' | 'upper_arm' | 'forearm' | 'thigh' | 'shin_boot'
  | 'shield' | 'shield_fine' | 'shield_legend' | 'sword_plain' | 'sword_fine' | 'sword_legend' | 'dagger';

export interface PartDef {
  pivot: readonly [number, number];
  /**
   * Correction to the reference's proportions (the generator did not keep one scale): measured part size on the
   * reference / size on the parts sheet. [x, y] when the two differ.
   */
  scale: number | readonly [number, number];
  /** Weapons: where the blade's middle is (fraction of the height), for the rarity light. */
  bladeMid?: number;
}

export const KNIGHT_PARTS: Record<PartId, PartDef> = {
  // Shell 240 px wide on both: no correction. Pivot = chin of the helmet, where the gorget takes it.
  head_helmet: { pivot: [0.662, 0.94], scale: 1 },
  // Same helmet size as the red one: pivot puts its dome and visor where the red helmet's are (overlay-checked), the neck guard hangs a bit lower.
  head_gold: { pivot: [0.658, 0.92], scale: 1 },
  // Belt 165 px vs 160, gorget-to-tasset 335 px vs 315 on the sheet.
  torso: { pivot: [0.567, 0.61], scale: [1.14, 1.08] },
  // Hangs from between the shoulder bows; the reference cape flares wider (hem ~465 px from x 225 to 690) than the sheet's 348.
  cape: { pivot: [0.5, 0.12], scale: [1.3, 1.02] },
  // Reference gauntlet with its cuff ~90 px across vs 70 on the sheet (the sheet's fist is the most undersized part).
  fist: { pivot: [0.5, 0.5], scale: 1.32 },
  // Reference pauldrons ~120 px wide vs 132 on the sheet; the arm tube itself is a little short, hence the taller y.
  upper_arm: { pivot: [0.5, 0.18], scale: [0.95, 1] },
  forearm: { pivot: [0.5, 0.12], scale: [1.05, 1.05] },
  // The reference legs are chunkier: knee guards ~95 px vs 80, boots ~130 px vs 131 but taller.
  thigh: { pivot: [0.5, 0.15], scale: [1.12, 1.05] },
  // Knee guard to sole: 165 px on the reference vs 162 on the sheet.
  shin_boot: { pivot: [0.397, 0.186], scale: [1.08, 1.03] },
  // Held at its strap, behind the cross; the reference shield is 230 x 290 vs 236 x 304.
  shield: { pivot: [0.55, 0.42], scale: 0.96 },
  // Pack 27 armour grades: drawn on the plain shield's canvas (same 59 x 76 trim), so the same strap pivot and scale.
  shield_fine: { pivot: [0.55, 0.42], scale: 0.96 },
  shield_legend: { pivot: [0.55, 0.42], scale: 0.96 },
  // Pivots are the middle of the grip; the reference sword is 430 px long vs 443 (cross-guard 145 px on both).
  sword_plain: { pivot: [0.497, 0.74], scale: 0.98, bladeMid: 0.35 },
  sword_fine: { pivot: [0.5, 0.74], scale: 0.98, bladeMid: 0.35 },
  sword_legend: { pivot: [0.498, 0.76], scale: 0.98, bladeMid: 0.35 },
  dagger: { pivot: [0.5, 0.67], scale: 1, bladeMid: 0.3 },
};

export type BoneId =
  | 'pelvis' | 'torso' | 'head' | 'cape'
  | 'armB_up' | 'armB_lo' | 'fistB' | 'shield'
  | 'armF_up' | 'armF_lo' | 'fistF' | 'weapon'
  | 'legF_th' | 'legF_sh' | 'legB_th' | 'legB_sh';

/** What a bone draws: a fixed part, or the slot the current look fills (head, weapon). */
export type BoneSkin = PartId | 'slot:head' | 'slot:weapon' | 'slot:shield' | null;

export interface BoneDef {
  id: BoneId;
  parent: BoneId | null;
  /** Joint position in the parent's frame (ref px, before the parent turns); the root's is from the feet origin. */
  at: readonly [number, number];
  skin: BoneSkin;
  /** The angle channel is a screen angle, not added to the parent's (the sword and shield keep their own heading). */
  world?: boolean;
  /** Far-side limbs are drawn a little darker. */
  back?: boolean;
}

/** Parents come before children (forward kinematics walks this list once per frame). */
export const KNIGHT_BONES: readonly BoneDef[] = [
  // Belt buckle on the reference: (550, 555); feet origin (515, 905).
  { id: 'pelvis', parent: null, at: [35, -350], skin: null },
  { id: 'torso', parent: 'pelvis', at: [0, 0], skin: 'torso' },
  { id: 'head', parent: 'torso', at: [-33, -178], skin: 'slot:head' },
  { id: 'cape', parent: 'torso', at: [-75, -165], skin: 'cape' },
  // Back pauldron centre (418, 410); front pauldron centre (628, 420).
  { id: 'armB_up', parent: 'torso', at: [-138, -142], skin: 'upper_arm', back: true },
  { id: 'armB_lo', parent: 'armB_up', at: [0, 86], skin: 'forearm', back: true },
  { id: 'fistB', parent: 'armB_lo', at: [0, 92], skin: 'fist', back: true },
  { id: 'shield', parent: 'fistB', at: [0, 0], skin: 'slot:shield', world: true },
  { id: 'armF_up', parent: 'torso', at: [86, -135], skin: 'upper_arm' },
  { id: 'armF_lo', parent: 'armF_up', at: [0, 86], skin: 'forearm' },
  { id: 'fistF', parent: 'armF_lo', at: [0, 92], skin: 'fist' },
  { id: 'weapon', parent: 'fistF', at: [0, 0], skin: 'slot:weapon', world: true },
  // Hips under the tassets; knees at (597, 740) and (445, 742).
  { id: 'legF_th', parent: 'pelvis', at: [47, 92], skin: 'thigh' },
  { id: 'legF_sh', parent: 'legF_th', at: [0, 92], skin: 'shin_boot' },
  { id: 'legB_th', parent: 'pelvis', at: [-103, 92], skin: 'thigh', back: true },
  { id: 'legB_sh', parent: 'legB_th', at: [0, 92], skin: 'shin_boot', back: true },
];

/** Back to front, as on the reference: cape, far leg and arm, shield, near leg, body, head, sword arm. */
export const KNIGHT_DRAW_ORDER: readonly BoneId[] = [
  'cape', 'legB_th', 'legB_sh', 'armB_up', 'armB_lo', 'fistB', 'legF_th', 'legF_sh', 'torso', 'shield', 'head',
  'armF_up', 'armF_lo', 'weapon', 'fistF',
];

/** Parts a look can do without: a missing graded shield falls back to the plain one. */
export const OPTIONAL_PARTS: readonly PartId[] = ['shield_fine', 'shield_legend'];

/** Texture id of a part in the asset manifest. */
export function partFrame(part: PartId): string {
  return `knight_rig_${part}`;
}

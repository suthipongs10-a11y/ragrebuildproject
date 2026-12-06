/** Pack 09 emblems by position in the difficulty order (easiest first); a longer list reuses the hardest. */
const DIFFICULTY_EMBLEMS = ['ui_difficulty_emblems_bronze', 'ui_difficulty_emblems_steel', 'ui_difficulty_emblems_crimson'] as const;

export function difficultyEmblem(order: number): string {
  return DIFFICULTY_EMBLEMS[Math.min(order, DIFFICULTY_EMBLEMS.length - 1)] ?? DIFFICULTY_EMBLEMS[0];
}

/** Bone Chip art grows with the pile: the frame names say how many chips it shows. */
const CHIP_STEPS = [
  { from: 0, frame: 'ui_bone_chip_1' },
  { from: 5, frame: 'ui_bone_chip_5' },
  { from: 15, frame: 'ui_bone_chip_15' },
] as const;

export function boneChipFrame(amount: number): string {
  let pick: string = CHIP_STEPS[0].frame;
  for (const step of CHIP_STEPS) if (amount >= step.from) pick = step.frame;
  return pick;
}

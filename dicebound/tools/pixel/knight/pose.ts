export type P = readonly [number, number];

/** The sweep of a blade between two angles (degrees, 0 = up, clockwise) around the weapon shoulder. */
export interface Smear {
  from: number;
  to: number;
  inner: number;
  outer: number;
}

/**
 * One key pose of the knight, facing right, in frame pixels. Elbows and knees come from IK, so a pose is just where
 * the hips, feet and hands are, plus angles and the secondary-motion inputs (cape, plume, flutter phase).
 */
export interface KnightPose {
  hip: P;
  /** Torso lean, degrees clockwise (forward). */
  lean: number;
  /** Extra head tilt on top of the lean. */
  tilt?: number;
  footN: P;
  footF: P;
  /** Boot angle, degrees clockwise: a pushing-off foot tips its toe down. */
  toeN?: number;
  toeF?: number;
  handW: P;
  handS: P;
  /** Weapon angle: 0 = pointing up, 90 = forward, 180 = down. */
  weapon: number;
  weaponFront?: boolean;
  shieldDeg?: number;
  /** 0 hangs, 1 streams straight back. */
  cape: number;
  /** Flutter phase (radians) of cape hem, tabard and plume. */
  wave: number;
  /** 0 rest, 1 swept back. */
  plume: number;
  /** Extra turn of the plume (degrees), so it can flop over when the knight lies down. */
  plumeDroop?: number;
  smear?: Smear;
  elbowW?: 1 | -1;
  elbowS?: 1 | -1;
  kneeN?: 1 | -1;
  kneeF?: 1 | -1;
}

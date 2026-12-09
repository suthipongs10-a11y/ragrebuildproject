/**
 * Hand gear (art pack 27): heroes drawn bare with the equipped weapon (and the warrior's shield) placed in the hand.
 * Anchors per frame live in src/data/game/handGear.json; this is the look logic's tuning. Fractions are of a piece's
 * texture height (0 top .. 1 bottom).
 */
import type { Rarity } from '../../data/gameSchema';

export type GearGrade = 'plain' | 'fine' | 'legend';
export type HandClass = 'warrior' | 'archer' | 'mage' | 'cleric';
export type WeaponKind = 'sword' | 'bow' | 'staff';

/** Where the rarity light sits on a piece (`at`) and how long it runs (`length`), both shares of the piece's height. */
export interface LightSpan {
  at: number;
  length: number;
}

export const HAND_GEAR_TUNING = {
  gradeByRarity: { common: 'plain', advanced: 'plain', rare: 'fine', legendary: 'legend', mythic: 'legend' } satisfies Record<Rarity, GearGrade>,
  weaponByClass: { warrior: 'sword', archer: 'bow', mage: 'staff', cleric: 'staff' } satisfies Record<HandClass, WeaponKind>,
  /** Item bases drawn with the class's dagger piece whatever the rarity. */
  daggerBases: ['dagger'] as readonly string[],
  /** Classes that hold a shield graded by their armour. */
  shieldClasses: ['warrior'] as readonly string[],
  /** Poses that draw the bow (the archer's shot): the drawn piece plus the arrow. */
  drawnPoses: { bow: ['attack'] } as Partial<Record<WeaponKind, readonly string[]>>,
  arrow: 'gear_archer_arrow',
  /** The weapon light along each kind: the blade of a sword or dagger, the whole bow, the head of a staff. */
  light: {
    sword: { at: 0.34, length: 0.62 },
    dagger: { at: 0.3, length: 0.52 },
    bow: { at: 0.5, length: 0.85 },
    staff: { at: 0.1, length: 0.22 },
  } satisfies Record<WeaponKind | 'dagger', LightSpan>,
  /** Grip share for a piece the data does not list (its middle). */
  defaultGrip: 0.5,
  /** Classes drawn with hand gear: in both battle styles, whenever their bare art is installed. */
  enabled: true,
} as const;

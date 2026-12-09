import type { Rarity } from '../../data/gameSchema';
import { HAND_GEAR_TUNING, type GearGrade, type HandClass, type WeaponKind } from '../anim/handGearTuning';

/** What a hero holds in the hand-gear view: picked from the unit's class, weapon and armour (view only). */
export interface HandLook {
  cls: HandClass;
  /** `dagger` for a dagger base, else the class's own weapon. */
  kind: WeaponKind | 'dagger';
  grade: GearGrade;
  /** The shield's grade (from the armour), null for classes without one. */
  shield: GearGrade | null;
  /** The weapon item's rarity lights the weapon (null = no item, no light). */
  rarity: Rarity | null;
}

/**
 * Rarity -> art grade (decided 2026-12-09 for the knight rig, shared here): common and advanced plain, rare fine,
 * legendary and mythic legend. No item at all shows the plain piece.
 */
export function gradeFor(rarity: Rarity | null): GearGrade {
  return rarity ? HAND_GEAR_TUNING.gradeByRarity[rarity] : 'plain';
}

export function isHandClass(unitId: string): unitId is HandClass {
  return unitId in HAND_GEAR_TUNING.weaponByClass;
}

type Item = { baseId: string; rarity: Rarity } | null;

/** The look of a hero, or null for a class without hand-gear art (the knight keeps its painted sheet or its rig). */
export function handLookFor(unitId: string, weapon: Item, armor: Item): HandLook | null {
  if (!isHandClass(unitId)) return null;
  const dagger = weapon !== null && HAND_GEAR_TUNING.daggerBases.includes(weapon.baseId);
  return {
    cls: unitId,
    kind: dagger ? 'dagger' : HAND_GEAR_TUNING.weaponByClass[unitId],
    grade: gradeFor(weapon?.rarity ?? null),
    shield: HAND_GEAR_TUNING.shieldClasses.includes(unitId) ? gradeFor(armor?.rarity ?? null) : null,
    rarity: weapon?.rarity ?? null,
  };
}

export function sameHandLook(a: HandLook | null, b: HandLook | null): boolean {
  if (!a || !b) return a === b;
  return a.cls === b.cls && a.kind === b.kind && a.grade === b.grade && a.shield === b.shield && a.rarity === b.rarity;
}

/** Texture id of the weapon for this pose: the archer's attack pose draws the bow. */
export function weaponPiece(look: HandLook, pose: string): string {
  if (look.kind === 'dagger') return `gear_${look.cls}_dagger`;
  const drawn = HAND_GEAR_TUNING.drawnPoses[look.kind]?.includes(pose) ? '_drawn' : '';
  return `gear_${look.cls}_${look.kind}_${look.grade}${drawn}`;
}

export function shieldPiece(look: HandLook): string | null {
  return look.shield ? `gear_${look.cls}_shield_${look.shield}` : null;
}

/** The arrow on the string, only with a drawn bow. */
export function arrowPiece(look: HandLook, pose: string): string | null {
  return look.kind === 'bow' && HAND_GEAR_TUNING.drawnPoses.bow?.includes(pose) ? HAND_GEAR_TUNING.arrow : null;
}

/** `char_warrior_t2` + `attack` -> `char_warrior_t2_bare_attack`. */
export function bareFrameId(prefix: string, pose: string): string {
  return `${prefix}_bare_${pose}`;
}

/** Every piece a class can show (to check the art is installed before switching a hero to its bare frames). */
export function classPieces(cls: HandClass): string[] {
  const kind = HAND_GEAR_TUNING.weaponByClass[cls];
  const grades: GearGrade[] = ['plain', 'fine', 'legend'];
  const ids = [`gear_${cls}_dagger`, ...grades.map((g) => `gear_${cls}_${kind}_${g}`)];
  if (HAND_GEAR_TUNING.drawnPoses[kind]) ids.push(...grades.map((g) => `gear_${cls}_${kind}_${g}_drawn`), HAND_GEAR_TUNING.arrow);
  if (HAND_GEAR_TUNING.shieldClasses.includes(cls)) ids.push(...grades.map((g) => `gear_${cls}_shield_${g}`));
  return ids;
}

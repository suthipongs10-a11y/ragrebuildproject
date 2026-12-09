import { handGearSchema, type HandFrame } from '../../data/handGearSchema';
import handGearJson from '../../data/game/handGear.json';
import { HAND_GEAR_TUNING, type HandClass } from '../anim/handGearTuning';
import type { Rarity } from '../../data/gameSchema';
import { bareFrameId, classPieces, handLookFor, type HandLook } from './handGearLook';

/** Anything that can tell whether an art id is installed (GameAssets). */
export interface ArtCheck {
  has(id: string): boolean;
}

/** Parsed once at load: a malformed file fails loudly here and in the data test, never mid-battle. */
export const HAND_GEAR = handGearSchema.parse(handGearJson);

/** Anchors of an original hero frame such as `char_warrior_t2_attack`; null when nobody anchored it. */
export function handFrame(frameId: string): HandFrame | null {
  return HAND_GEAR.frames[frameId] ?? null;
}

/** Grip of a piece as a fraction of its texture; a null y (staffs) takes the frame's `along`. */
export function pieceGrip(pieceId: string, along: number | undefined): { x: number; y: number } {
  const piece = HAND_GEAR.pieces[pieceId];
  return { x: piece?.x ?? HAND_GEAR_TUNING.defaultGrip, y: piece?.y ?? along ?? HAND_GEAR_TUNING.defaultGrip };
}

export function classScale(cls: HandClass): number {
  return HAND_GEAR.classes[cls]?.scale ?? 1;
}

export function classHand(cls: HandClass): number {
  return HAND_GEAR.classes[cls]?.hand ?? 0;
}

/**
 * Whether a hero can be drawn with hand gear: every piece of its class is installed and its idle pose has a bare
 * frame. Missing art keeps the original painted sheet (per pose, the layer also falls back on its own).
 */
export function handGearReady(look: HandLook | null, prefix: string, art: ArtCheck): boolean {
  if (!look || !HAND_GEAR_TUNING.enabled) return false;
  return art.has(bareFrameId(prefix, 'idle')) && classPieces(look.cls).every((id) => art.has(id));
}

type Item = { baseId: string; rarity: Rarity } | null;

/** The hand-gear look of a team member drawn with `prefix` (its tier's sheet), or null to keep the painted sheet. */
export function handLookForUnit(unit: { unitId: string; equipment: { weapon: Item; armor: Item } }, prefix: string, art: ArtCheck): HandLook | null {
  const look = handLookFor(unit.unitId, unit.equipment.weapon, unit.equipment.armor);
  return handGearReady(look, prefix, art) ? look : null;
}

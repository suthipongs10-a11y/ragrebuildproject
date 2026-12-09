import type { Rarity } from '../../data/gameSchema';
import type { GearGrade } from '../anim/handGearTuning';
import { gradeFor } from '../handgear/handGearLook';
import type { PartId } from './knightParts';

export type RigWeapon = Extract<PartId, 'sword_plain' | 'sword_fine' | 'sword_legend' | 'dagger'>;
export type RigHead = Extract<PartId, 'head_helmet' | 'head_gold'>;
export type RigShield = Extract<PartId, 'shield' | 'shield_fine' | 'shield_legend'>;
type Item = { baseId: string; rarity: Rarity } | null;

/** What the rig knight wears: picked from the unit's weapon and tier (view only). */
export interface RigLook {
  weapon: RigWeapon;
  head: RigHead;
  /** Graded by the armour's rarity; null = no shield. */
  shield: RigShield | null;
  /** The weapon's rarity lights the blade like the painted heroes' weapons (null = no light). */
  rarity: Rarity | null;
}

/**
 * Rarity -> blade (decided 2026-12-09 from RARITIES common < advanced < rare < legendary < mythic):
 * common and advanced are the low half (plain steel), rare the middle (blue steel), legendary and mythic the top (rune
 * blade). Any weapon base without its own art (bow, staff: other classes' bases a knight can still wear) shows a sword.
 */
export const RIG_LOOK_TUNING = {
  weaponByRarity: { common: 'sword_plain', advanced: 'sword_plain', rare: 'sword_fine', legendary: 'sword_legend', mythic: 'sword_legend' } satisfies Record<Rarity, RigWeapon>,
  /** Item bases drawn with their own part whatever the rarity. */
  weaponByBase: { dagger: 'dagger' } as Record<string, RigWeapon>,
  /** The shield follows the armour's grade (the same rarity -> grade split as the hand-gear heroes). */
  shieldByGrade: { plain: 'shield', fine: 'shield_fine', legend: 'shield_legend' } satisfies Record<GearGrade, RigShield>,
  /** Tier 1 keeps the red plume; tiers 2 and 3 wear the gold crowned helm. Index = tier - 1. */
  headByTier: ['head_helmet', 'head_gold', 'head_gold'] satisfies RigHead[],
  /** Unit classes drawn with the rig instead of their painted sheet (in the duel style only). */
  units: ['knight'] as readonly string[],
} as const;

export function rigHeadForTier(tier: number): RigHead {
  const heads = RIG_LOOK_TUNING.headByTier;
  return heads[Math.max(0, Math.min(heads.length - 1, tier - 1))] as RigHead;
}

/** The look of a rigged unit: its weapon item (or none), tier and armour (the shield's grade). */
export function rigLookFor(weapon: Item, tier: number, armor: Item = null): RigLook {
  const blade = weapon ? (RIG_LOOK_TUNING.weaponByBase[weapon.baseId] ?? RIG_LOOK_TUNING.weaponByRarity[weapon.rarity]) : 'sword_plain';
  const shield = RIG_LOOK_TUNING.shieldByGrade[gradeFor(armor?.rarity ?? null)];
  return { weapon: blade, head: rigHeadForTier(tier), shield, rarity: weapon?.rarity ?? null };
}

/** The rig look of a team member, or null when it keeps its painted sheet (another class, the classic style). */
export function rigLookForUnit(unit: { unitId: string; tier: number; equipment: { weapon: Item; armor?: Item } }, duel: boolean, artReady: boolean): RigLook | null {
  if (!duel || !artReady || !RIG_LOOK_TUNING.units.includes(unit.unitId)) return null;
  return rigLookFor(unit.equipment.weapon, unit.tier, unit.equipment.armor ?? null);
}

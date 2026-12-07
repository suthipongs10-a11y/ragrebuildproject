import type { FamiliarKind } from '../data/familiarSchema';
import type { DustId } from '../data/itemSchema';

/** A familiar the run owns (crafted at the altar); it perches on one hero. */
export interface OwnedFamiliar {
  familiarId: string;
  /** 1-based; picks the row of helpers.json `familiars[].stars`. */
  stars: number;
  /** uid of the hero it perches on; null = waiting at the altar for a hero (a migrated save, a hero gone). */
  host: number | null;
}

/** What one attack of a host has done so far (the procs that fire once per attack read it as the attack ends). */
export interface FamiliarSwing {
  /** Enemies hit, in order (an enemy hit twice is listed twice). */
  targets: number[];
  /** Enemies hit critically. */
  crits: number[];
  /** Damage the familiar added to the host's crits (hawk), before armor. */
  critBonus: number;
  /** This attack is the host's first of the fight and the hawk makes it critical. */
  sureCrit: boolean;
}

/** A familiar at work in one fight; built when the fight opens (only on a host still standing) and dropped as it ends. */
export interface FieldFamiliar {
  familiarId: string;
  kind: FamiliarKind;
  host: number;
  stars: number;
  /** The host has made its first attack of this fight (the hawk's sure crit is spent). */
  attacked: boolean;
  /** The attack in progress, if any. */
  swing: FamiliarSwing | null;
}

/** Familiar events: crafting, perching and every proc the view shows on the host. */
export type FamiliarEvent =
  /** Crafted (`stars` 1, perched on `uid`) or starred up (`uid` its current host, or null); `spent`: dust paid. */
  | { type: 'FamiliarCrafted'; familiarId: string; stars: number; uid: number | null; spent: Partial<Record<DustId, number>> }
  /** Now perches on hero `uid`; `from`: the hero it left, null when it was waiting at the altar. */
  | { type: 'FamiliarAttached'; familiarId: string; uid: number; from: number | null }
  /** Left hero `from` and waits at the altar: its spot was taken by a familiar that had no hero, or the hero is gone. */
  | { type: 'FamiliarDetached'; familiarId: string; from: number }
  /**
   * A familiar changed its host's attack. ember: one hit, `amount` fire damage added (before armor), poison follows
   * as PoisonApplied; dew: `targets` the healed ally, `amount` the heal (a UnitHealed with the host as source follows);
   * hawk: `targets` the enemies hit critically, `amount` damage it added to them, `first` the fight's sure crit.
   */
  | { type: 'FamiliarProc'; familiarId: string; hostUid: number; kind: FamiliarKind; targets: number[]; amount: number; first: boolean };

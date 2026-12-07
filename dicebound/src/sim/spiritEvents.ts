import type { Blessing, ComboKind, CompletedBy, GiftSource, SpiritId } from './spiritTypes';

/**
 * Events of the fortune spirits (fortune_spirits.json). Only sent while spirits are enabled; with them off a run's
 * event stream is exactly what it was before they existed (RollCombo is always sent, unchanged).
 */
export type SpiritEvent =
  /** Pure view cue, right after RollCombo: the slot-line show. intensity 1 pair, 2 triple / straight, 3 jackpot. */
  | { type: 'ComboFanfare'; kind: ComboKind; intensity: number; lap: number }
  /**
   * The full story of a combo, after its payouts: `dice` the values that made it, `direction` of a straight,
   * how the last die came (`completedBy`), whether a charm rang a pair as a triple, the gold the triple paid
   * (not the pot share: see JackpotPaid), the straight's shield (% of max HP) and the class a triple raised (no spirit).
   */
  | {
      type: 'ComboResolved';
      kind: ComboKind;
      dice: number[];
      direction: 'up' | 'down' | null;
      completedBy: CompletedBy;
      charmed: boolean;
      gold: number;
      shieldPct: number | null;
      skillClass: string | null;
    }
  /**
   * A spirit's chance was rolled: min(cap, base + lap + pity) x the chasing multiplier = `finalChance` (percent);
   * `roll` in [0, 100) from the spirit stream (null: the jackpot spirit, who always comes); pity before and after.
   */
  | {
      type: 'SpiritCheck';
      spiritId: SpiritId;
      completedBy: CompletedBy;
      basePct: number;
      lapPct: number;
      pityBefore: number;
      capPct: number;
      mult: number;
      finalChance: number;
      roll: number | null;
      appeared: boolean;
      pityAfter: number;
    }
  /** A spirit came (the cut-in): its line is the locale key `lineKey`. Its blessings are offered after the landing. */
  | { type: 'SpiritArrived'; spiritId: SpiritId; lineKey: string; lap: number }
  /** A 6-6-6 paid `share` percent of the pot: `amount` gold (GoldChanged 'jackpot' and JackpotChanged follow). */
  | { type: 'JackpotPaid'; amount: number; share: number; potBefore: number; potAfter: number; forced: boolean }
  /** The gift phase opened (phase 'gift', answered with chooseReward): pick `picks` of `options`. Spirits only. */
  | { type: 'GiftOffered'; source: GiftSource; options: Blessing[]; picks: number }
  /** A blessing was picked; its own events (gold, items, stars...) follow. */
  | { type: 'SpiritBlessingGranted'; spiritId: SpiritId; blessingId: string; grants: Blessing }
  /** The spirit left (after the pick, or at once when it had nothing it could give). */
  | { type: 'SpiritDeparted'; spiritId: SpiritId };

import type { ShopOffer } from './types';
import type { BlockReason, BountyReward, ClaimVia, HareGift, LeaveReason, WandererId, WandererIntent } from './roamerTypes';

/** Mossbell's free gift as it was given (`value` already multiplied by a crit / molten landing). */
export type StallGift = { kind: 'heal_pct'; value: number } | { kind: 'nudge'; value: number };

/**
 * Events of the board's roamers: the Gadabout Purse (bounty.json) and the wanderers (wanderers.json).
 * Every number is worked out by the sim; the view only plays them.
 */
export type RoamerEvent =
  /**
   * The purse took a tile: run start / lap start without one ('start'), after a claim, after expiring, or slid on
   * because its tile froze ('freeze') or flooded ('tide'). `path`: every tile it scurries over, ending on `tile`
   * (empty when it just appears). `reward`: what a claim would pay now; `turnsLeft`: unclaimed turns before it moves on.
   */
  | { type: 'BountyPlaced'; tile: number; fromTile: number | null; path: number[]; reason: 'start' | 'claim' | 'expire' | 'freeze' | 'tide'; stacks: number; reward: BountyReward; turnsLeft: number }
  /** A turn passed without a claim: one more stack (capped, so `stacks` may stay the same), new reward and time left. */
  | { type: 'BountyGrew'; tile: number; stacks: number; reward: BountyReward; turnsLeft: number }
  /**
   * After every roll and reroll: the die values that would end the move on the purse (`claimFaces`), the nudged values
   * open right now that would (`nudgeFaces`), whether a force die could (`forceable`) and whether moving as rolled does (`claims`).
   */
  | { type: 'BountyReach'; tile: number; claimFaces: number[]; nudgeFaces: number[]; forceable: boolean; claims: boolean }
  /** The purse was claimed. `wind`: the wind carried the move onto it. `tarnished`: a force-die claim, paid in part. */
  | { type: 'BountyClaimed'; tile: number; lap: number; via: ClaimVia; wind: boolean; tarnished: boolean; reward: BountyReward }
  /** A wanderer appeared (its intent follows as WandererIntent). */
  | { type: 'WandererSpawned'; id: WandererId; tile: number; lap: number }
  /** A wanderer's next move, sent whenever it changes. `turnsLeft`: its turns on the board left, this one included. */
  | { type: 'WandererIntent'; id: WandererId; tile: number; intent: WandererIntent; turnsLeft: number }
  /** A wanderer walked `path` (ending on `to`). cause: its own move, a hop away after a theft, or stepping off a flooded tile. */
  | { type: 'WandererMoved'; id: WandererId; from: number; to: number; path: number[]; cause: 'self' | 'flee' | 'tide' }
  /** It stopped short at `tile`: the next tile (`at`) was frozen, taken, the gate, under water, or the pawn (or next to it). */
  | { type: 'WandererBlocked'; id: WandererId; tile: number; at: number; reason: BlockReason }
  /** It kept still this turn (rest, sniff, wait, or lying low while the pawn crossed the gate). */
  | { type: 'WandererIdled'; id: WandererId; tile: number; kind: 'rest' | 'sniff' | 'wait' | 'hidden' }
  /** It left the board. `goldLost`: Tollgnaw escaping with its sack. */
  | { type: 'WandererLeft'; id: WandererId; tile: number; reason: LeaveReason; goldLost: number }
  /** The pawn passed Mossbell: a tip (the GoldChanged follows) and he rests next turn. */
  | { type: 'MossbellTipped'; tile: number; gold: number }
  /**
   * The pawn landed on Mossbell: `offers` were added to the shop at `discountPct` off (ShopOpened follows with the whole
   * shelf), and `gift` was given (its own events follow). `mult`: 1 + crit + molten. `visitsLeft`: 0 = he packs up.
   */
  | { type: 'MossbellStallOpened'; tile: number; offers: ShopOffer[]; discountPct: number; gift: StallGift; mult: number; crit: boolean; molten: boolean; visitsLeft: number }
  /** The pawn passed Tollgnaw: it nipped `gold` into its sack (now `sackTotal`). */
  | { type: 'TollgnawTolled'; tile: number; gold: number; sackTotal: number }
  /** Tollgnaw walked onto the pawn and stole `gold` (sack now `sackTotal`); its hop away follows as WandererMoved 'flee'. */
  | { type: 'TollgnawStole'; tile: number; gold: number; sackTotal: number }
  /** The pawn landed on Tollgnaw: the sack back (`sackGold`) plus `bonusGold` (x `mult`); `total` is paid. It leaves. */
  | { type: 'TollgnawBeaten'; tile: number; sack: number; sackGold: number; bonusGold: number; total: number; mult: number }
  /** The pawn passed the hare: its next move gains `bonusSteps`; `rerolls` free rerolls this lap (0 after its first sprig). */
  | { type: 'GlimmerhareStartled'; tile: number; bonusSteps: number; rerolls: number }
  /** The pawn landed on the hare: pick `picks` of `options` (phase 'gift', answered with chooseReward). */
  | { type: 'GlimmerhareCaught'; tile: number; options: HareGift[]; picks: number; mult: number }
  /** A hare gift was picked (its own events follow); `picksLeft` more to pick. */
  | { type: 'GiftChosen'; gift: HareGift; picksLeft: number };

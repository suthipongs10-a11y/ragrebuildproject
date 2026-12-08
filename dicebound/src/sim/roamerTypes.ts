import type { Rarity } from '../data/gameSchema';
import type { DustId } from '../data/itemSchema';
import type { WandererId } from '../data/wandererSchema';
import type { Gift, GiftSource } from './spiritTypes';

export type { WandererId };

/** The Gadabout Purse on the board (bounty.json). */
export interface BountyState {
  tile: number;
  /** Growth stacks (each adds bounty.json growth.dustPerStack dust). */
  stacks: number;
  /** The first turn it sat on the board for a whole turn: it grows at the end of that turn and every later one. */
  sinceTurn: number;
}

/** What a claim of the purse pays, fully worked out (the view never computes it). */
export interface BountyReward {
  gold: number;
  dust: number;
  /** Free rerolls (added to the ones left this lap). */
  rerolls: number;
  dustKind: DustId;
}

/**
 * A wanderer's next move, decided one turn ahead and shown on the board.
 * move: walk `steps` tiles in `dir` (`path`: the tiles it expects to step on, last = where it expects to stop);
 * rest / sniff / wait: stay put; leaving / escaping / fading: it goes on its next turn; hidden: it lies low (gate turn).
 */
export type IntentKind = 'move' | 'rest' | 'sniff' | 'wait' | 'leaving' | 'escaping' | 'fading' | 'hidden';

export interface WandererIntent {
  kind: IntentKind;
  /** 1 = clockwise (the pawn's way), -1 = counter-clockwise. */
  dir: 1 | -1;
  steps: number;
  path: number[];
}

export interface WandererState {
  id: WandererId;
  tile: number;
  /** Turns it has acted on the board. */
  age: number;
  intent: WandererIntent;
  /** Mossbell: stall visits so far. */
  visits: number;
  /** Tollgnaw: gold in its sack. */
  sack: number;
  /** Tollgnaw: turns it still rests after a theft; Mossbell: 1 = rests next turn (a tip was given). */
  rest: number;
  /** Glimmerhare: its sprig (free reroll) was already dropped. */
  sprig: boolean;
}

/** A Glimmerhare gift on offer (wanderers.json glimmerhare.gifts), with the item's rarity drawn when it was offered. */
export type HareGift = { kind: 'force_die'; value: number } | { kind: 'item'; rarity: Rarity } | { kind: 'xp_all'; value: number };

/** Why a wanderer left the board. */
export type LeaveReason = 'timeout' | 'visits' | 'gate' | 'beaten' | 'caught' | 'escaped' | 'faded';

/** What stopped a wanderer short of its planned stop. */
export type BlockReason = 'frozen' | 'occupied' | 'gate' | 'flooded' | 'pawn';

/** How the move that claimed the purse was made. */
export type ClaimVia = 'roll' | 'reroll' | 'paidReroll' | 'nudge' | 'force' | 'warp';

/** RunState's part for the purse and the wanderers (types.ts RunState extends it). */
export interface RoamerRunState {
  /** The Gadabout Purse (bounty.json); null while there is none (feature off, or a run saved before it existed until a lap starts). */
  bounty: BountyState | null;
  /** Board wanderers (wanderers.json) in move order. */
  wanderers: WandererState[];
  /** Lap a Glimmerhare last turned up on (0 = never): its cooldown counts from here. */
  hareLap: number;
  /** The gifts on offer while the phase is 'gift' (empty otherwise), and how many may still be picked. */
  giftOffer: Gift[];
  giftPicks: number;
  /** Who offers them: a caught Glimmerhare or a fortune spirit; null outside the gift phase. */
  giftSource: GiftSource | null;
}

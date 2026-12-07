import type { Content } from '../../data/content';
import { bountyReward } from '../bounty';
import { passedTiles } from '../roamers';
import type { BountyReward } from '../roamerTypes';
import type { Action, RunState } from '../types';
import { moveSteps, moveWalk } from '../wind';

/**
 * What the smart bot makes of the purse and the wanderers. Hand-tuned like its tile wants: only meant to keep it
 * from walking past a free purse or into Tollgnaw's path.
 */
const WANT = {
  /** The purse is worth this many landing points per free reroll it pays, plus one per this much dust (gold, if any, counts like dust). */
  bountyRerollPoints: 0.5,
  bountyDustPerPoint: 4,
  mossbell: 2,
  hare: 4,
  /** Beating Tollgnaw, plus a point per `tollgnawSackPerPoint` gold in its sack. */
  tollgnaw: 2,
  tollgnawSackPerPoint: 10,
  /** Stopping where Tollgnaw is about to walk (it steals), or walking past it (it tolls). */
  tollgnawPath: -3,
  tollgnawPass: -1,
};
/** Gold the bot keeps when it spends rather than feeds Tollgnaw. */
const PEST_RESERVE = 0;
/** Hare gifts, most wanted first. */
const GIFT_ORDER = ['item', 'force_die', 'xp_all'];

const purseValue = (reward: BountyReward): number => reward.rerolls * WANT.bountyRerollPoints + (reward.dust + reward.gold) / WANT.bountyDustPerPoint;

/** Extra landing score for a move with die value `roll`. 0 with no purse and no wanderers. */
export function roamerScore(content: Content, state: RunState, roll: number): number {
  if (!state.bounty && state.wanderers.length === 0) return 0;
  const route = moveWalk(content, state, roll);
  const index = route.to;
  let score = 0;
  if (state.bounty?.tile === index) score += purseValue(bountyReward(content, state, state.bounty));
  for (const w of state.wanderers) {
    if (w.tile === index) score += w.id === 'tollgnaw' ? WANT.tollgnaw + w.sack / WANT.tollgnawSackPerPoint : w.id === 'mossbell' ? WANT.mossbell : WANT.hare;
    if (w.id !== 'tollgnaw' || w.tile === index) continue;
    if (w.intent.kind === 'move' && w.intent.path.includes(index)) score += WANT.tollgnawPath;
    if (passedTiles({ route, roll, steps: moveSteps(content, state, roll), via: 'roll' }).includes(w.tile)) score += WANT.tollgnawPass;
  }
  return score;
}

/** With Tollgnaw about, gold in hand is gold at risk: buy the first affordable offer rather than leave with it. */
export function spendBeforePest(state: RunState, buys: Array<Extract<Action, { type: 'buy' }>>): Action | null {
  if (!state.wanderers.some((w) => w.id === 'tollgnaw')) return null;
  return buys.find((a) => (state.shop[a.index]?.cost ?? Infinity) <= state.gold - PEST_RESERVE) ?? null;
}

/** The hare gift to take: an item first, then a force die, then xp. */
export function pickGift(state: RunState, picks: Array<Extract<Action, { type: 'chooseReward' }>>): Action | null {
  const rank = (a: (typeof picks)[number]): number => GIFT_ORDER.indexOf(state.giftOffer[a.index]?.kind ?? '');
  return [...picks].sort((x, y) => rank(x) - rank(y))[0] ?? null;
}

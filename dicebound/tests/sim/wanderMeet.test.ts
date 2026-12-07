import { describe, expect, it } from 'vitest';
import { legalActions } from '../../src/sim/apply';
import { createRng } from '../../src/sim/rng';
import { landOnWanderer, passWanderers } from '../../src/sim/wanderMeet';
import { planWanderers } from '../../src/sim/wanderers';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, forceMove, play, putWanderer, roamersWith, start } from './helpers';

const noBounty = roamersWith({ bounty: { enabled: false } });
const W = content.wanderers;
const fresh = (): RunState => ({ ...start(1, noBounty), position: 0 });

describe('walking past a wanderer', () => {
  it('Mossbell tips, Tollgnaw tolls, the Glimmerhare is startled (its sprig gives a reroll once)', () => {
    const state = fresh();
    putWanderer(state, 'mossbell', 1);
    putWanderer(state, 'tollgnaw', 2, { rest: 1 });
    putWanderer(state, 'glimmerhare', 3);
    const gold = state.gold;
    const events: GameEvent[] = [];
    passWanderers(content, state, createRng(1), [1, 2, 3], events);
    expect(eventsOf(events, 'MossbellTipped')[0]?.gold).toBe(W.mossbell.passTipGold);
    expect(eventsOf(events, 'TollgnawTolled')[0]).toMatchObject({ gold: W.tollgnaw.passToll, sackTotal: W.tollgnaw.passToll });
    expect(state.gold).toBe(gold + W.mossbell.passTipGold - W.tollgnaw.passToll);
    expect(eventsOf(events, 'GlimmerhareStartled')[0]).toMatchObject({ bonusSteps: W.glimmerhare.startleSteps, rerolls: W.glimmerhare.startleRerolls });
    const again: GameEvent[] = [];
    passWanderers(content, state, createRng(1), [3], again);
    expect(eventsOf(again, 'GlimmerhareStartled')[0]?.rerolls).toBe(0);
  });

  it('happens on a real move, for the tiles walked over but not the one stopped on', () => {
    const state = fresh();
    putWanderer(state, 'mossbell', 2);
    putWanderer(state, 'tollgnaw', 4, { rest: 1 });
    const { events } = forceMove(state, 4, noBounty);
    expect(eventsOf(events, 'MossbellTipped')).toHaveLength(1);
    expect(eventsOf(events, 'TollgnawTolled')).toEqual([]);
    expect(eventsOf(events, 'TollgnawBeaten')).toHaveLength(1);
  });
});

describe('landing on a wanderer', () => {
  it("Mossbell opens a discount stall with a free gift, on the shop's own flow", () => {
    const state = fresh();
    putWanderer(state, 'mossbell', 3);
    const { events, state: after } = forceMove(state, 3, noBounty);
    const stall = eventsOf(events, 'MossbellStallOpened')[0];
    expect(stall).toMatchObject({ discountPct: W.mossbell.stall.discountPct, mult: 1, visitsLeft: W.mossbell.maxVisits - 1 });
    expect(stall?.offers).toHaveLength(W.mossbell.stall.items);
    expect(stall?.offers.every((offer) => offer.stall)).toBe(true);
    expect(eventsOf(events, 'ShopOpened').at(-1)?.offers.filter((offer) => offer.stall)).toHaveLength(W.mossbell.stall.items);
    expect(after.phase).toBe('shop');
    expect(after.wanderers[0]?.visits).toBe(1);
    const gift = stall!.gift;
    if (gift.kind === 'nudge') expect(eventsOf(events, 'NudgesChanged').some((e) => e.delta === gift.value)).toBe(true);
    else expect(gift.value).toBe(W.mossbell.gifts.find((g) => g.kind === 'heal_pct')?.value);
  });

  it('beating Tollgnaw pays its sack and a bonus raised by a crit and a molten tile', () => {
    const state = fresh();
    putWanderer(state, 'tollgnaw', 3, { sack: 10, rest: 1 });
    const { events } = forceMove(state, 3, noBounty);
    const sackGold = Math.round((10 * W.tollgnaw.beatPayoutPct) / 100);
    expect(eventsOf(events, 'TollgnawBeaten')[0]).toMatchObject({ sack: 10, sackGold, bonusGold: W.tollgnaw.beatBonusGold, mult: 1 });
    expect(eventsOf(events, 'WandererLeft')[0]).toMatchObject({ id: 'tollgnaw', reason: 'beaten', goldLost: 0 });
    const lucky = fresh();
    putWanderer(lucky, 'tollgnaw', 3, { sack: 10 });
    const big: GameEvent[] = [];
    landOnWanderer(content, lucky, createRng(1), { tile: 3, crit: true, molten: true }, big);
    expect(eventsOf(big, 'TollgnawBeaten')[0]).toMatchObject({ mult: 3, bonusGold: 3 * W.tollgnaw.beatBonusGold });
  });

  it('catching the Glimmerhare opens the gift phase; chooseReward gives the gift and the turn goes on', () => {
    const state = fresh();
    putWanderer(state, 'glimmerhare', 3);
    const caught = forceMove(state, 3, noBounty);
    expect(caught.state.phase).toBe('gift');
    expect(eventsOf(caught.events, 'GlimmerhareCaught')[0]).toMatchObject({ picks: 1, mult: 1 });
    expect(caught.state.giftOffer).toHaveLength(W.glimmerhare.giftChoices);
    expect(legalActions(noBounty, caught.state).filter((a) => a.type === 'chooseReward')).toHaveLength(W.glimmerhare.giftChoices);
    const index = caught.state.giftOffer.findIndex((gift) => gift.kind === 'xp_all');
    const xp = caught.state.team.map((unit) => unit.xp);
    const { events, state: after } = play(caught.state, [{ type: 'chooseReward', index }], noBounty);
    expect(eventsOf(events, 'GiftChosen')[0]).toMatchObject({ gift: { kind: 'xp_all' }, picksLeft: 0 });
    expect(after.team.map((unit) => unit.xp)).not.toEqual(xp);
    expect(after.phase).not.toBe('gift');
    expect(after.giftOffer).toEqual([]);
  });

  it('a crit catch gives an extra pick; an item gift drops an item', () => {
    const state = fresh();
    putWanderer(state, 'glimmerhare', 3);
    const events: GameEvent[] = [];
    landOnWanderer(content, state, createRng(2), { tile: 3, crit: true, molten: false }, events);
    expect(state.giftPicks).toBe(1 + W.glimmerhare.critExtraPicks);
    const index = state.giftOffer.findIndex((gift) => gift.kind === 'item');
    const first = play(state, [{ type: 'chooseReward', index }], noBounty);
    expect(eventsOf(first.events, 'ItemDropped')[0]?.source).toBe('gift');
    expect(first.state.phase).toBe('gift');
    const second = play(first.state, [{ type: 'chooseReward', index: 0 }], noBounty);
    expect(second.state.phase).not.toBe('gift');
  });

  it('the purse on the same tile is claimed first', () => {
    const state = { ...start(1, content), position: 0, wanderers: [], bounty: { tile: 3, stacks: 0, sinceTurn: 1 } };
    putWanderer(state, 'mossbell', 3);
    const { events } = forceMove(state, 3);
    const types = events.map((e) => e.type);
    expect(types.indexOf('BountyClaimed')).toBeGreaterThanOrEqual(0);
    expect(types.indexOf('BountyClaimed')).toBeLessThan(types.indexOf('MossbellStallOpened'));
  });
});

describe('intents', () => {
  it('are announced when they change and not again when they stay the same', () => {
    const state = fresh();
    putWanderer(state, 'mossbell', 6, { intent: { kind: 'hidden', dir: 1, steps: 0, path: [] } });
    const first: GameEvent[] = [];
    planWanderers(content, state, createRng(1), first);
    expect(eventsOf(first, 'WandererIntent')).toHaveLength(1);
    const second: GameEvent[] = [];
    planWanderers(content, state, createRng(1), second);
    expect(eventsOf(second, 'WandererIntent')).toEqual([]);
  });
});

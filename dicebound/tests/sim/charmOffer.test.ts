import { describe, expect, it } from 'vitest';
import { SaveService } from '../../src/app/save';
import { MemoryStore } from '../../src/platform/storage';
import { applyAction, legalActions } from '../../src/sim/apply';
import { playRun, randomBot } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { drawCharmOffer, offerCharm } from '../../src/sim/charmOffer';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, phaseActions, start } from './helpers';

const MAX_ACTIONS = 6000;
const { offer } = { offer: content.charmOffer };

describe('charm offers', () => {
  it('open the run: phase charm, offerCount different charms, announced', () => {
    const { state, events } = createRun(content, 5);
    expect(state.phase).toBe('charm');
    expect(state.charmOffer).toHaveLength(offer.offerCount);
    expect(new Set(state.charmOffer).size).toBe(offer.offerCount);
    expect(eventsOf(events, 'CharmOffered')).toEqual([{ type: 'CharmOffered', options: state.charmOffer }]);
    expect(phaseActions(state)).toEqual([...state.charmOffer.map((_, index) => ({ type: 'chooseReward', index })), { type: 'skipCharm' }]);
  });

  it('are deterministic for a seed', () => {
    expect(createRun(content, 11).state.charmOffer).toEqual(createRun(content, 11).state.charmOffer);
    const offers = new Set(Array.from({ length: 20 }, (_, seed) => createRun(content, seed + 1).state.charmOffer.join()));
    expect(offers.size).toBeGreaterThan(1);
  });

  it('a pick takes the charm and goes on to roll', () => {
    const state = createRun(content, 5).state;
    const { state: after, events } = applyAction(content, state, { type: 'chooseReward', index: 1 });
    expect(after.charms).toEqual([state.charmOffer[1]]);
    expect(eventsOf(events, 'CharmGained')).toEqual([{ type: 'CharmGained', charmId: state.charmOffer[1] }]);
    expect(after.phase).toBe('roll');
    expect(after.charmOffer).toEqual([]);
  });

  it('a skip pays the skip gold and goes on', () => {
    const state = createRun(content, 5).state;
    const { state: after, events } = applyAction(content, state, { type: 'skipCharm' });
    expect(after.gold).toBe(state.gold + offer.skipGold);
    expect(after.charms).toEqual([]);
    expect(eventsOf(events, 'CharmSkipped')).toEqual([{ type: 'CharmSkipped', gold: offer.skipGold }]);
    expect(after.phase).toBe('roll');
  });

  it('never offers a held charm again, unless it is stackable', () => {
    const held = Object.values(content.charms).find((c) => !c.stackable && c.rarity === 'common')?.id ?? '';
    const stack = Object.values(content.charms).find((c) => c.stackable)?.id ?? '';
    const state = { ...start(), charms: [held, stack] };
    let stackSeen = false;
    for (let seed = 1; seed <= 200; seed++) {
      const options = drawCharmOffer(content, state, createRng(start(seed).rng));
      expect(options).not.toContain(held);
      expect(new Set(options).size).toBe(options.length);
      stackSeen ||= options.includes(stack);
    }
    expect(stackSeen).toBe(true);
  });

  it('weights rarity by lap: lap 1 shows no legendary or mythic, late laps can', () => {
    const rarities = (lap: number): Set<string> => {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 300; seed++) for (const id of drawCharmOffer(content, { ...start(), lap }, createRng(start(seed).rng))) seen.add(content.charms[id]?.rarity ?? '');
      return seen;
    };
    const early = rarities(1);
    expect(early.has('legendary') || early.has('mythic')).toBe(false);
    expect(rarities(content.laps.length).has('mythic')).toBe(true);
  });

  it('stop at the cap of charms held', () => {
    const ids = Object.keys(content.charms).slice(0, offer.max);
    const state = { ...start(), charms: ids };
    const events: GameEvent[] = [];
    offerCharm(content, state, createRng(state.rng), events);
    expect(state.phase).toBe('roll');
    expect(events).toEqual([]);
  });

  it('follow a won gate on the data laps, before the camp drawn there', () => {
    let checked = 0;
    for (let seed = 1; seed <= 6; seed++) {
      let state: RunState = createRun(content, seed).state;
      const botRng = createRng(seed);
      for (let i = 0; i < MAX_ACTIONS && state.phase !== 'ended'; i++) {
        const step = applyAction(content, state, smartBot(content, state, legalActions(content, state), (n) => botRng.int(0, n - 1)));
        const won = eventsOf(step.events, 'GateFightEnded').some((e) => e.won);
        const offered = eventsOf(step.events, 'CharmOffered').length > 0;
        if (won && step.state.phase !== 'ended') {
          const wonLap = step.state.lap - 1;
          expect(offered).toBe(offer.afterGateLaps.includes(wonLap) && state.charms.length < offer.max);
          if (offered) {
            expect(step.state.phase).toBe('charm');
            const picked = applyAction(content, step.state, { type: 'chooseReward', index: 0 }).state;
            expect(picked.phase).toBe(step.state.rewardOptions.length > 0 ? 'reward' : 'roll');
            checked++;
          }
        } else expect(offered).toBe(false);
        state = step.state;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

describe('charm runs', () => {
  it('bots finish runs with charms and nudges in play', () => {
    for (const bot of [randomBot, smartBot]) {
      for (let seed = 1; seed <= 4; seed++) {
        const run = playRun(content, seed, bot, MAX_ACTIONS);
        expect(run.state.phase).toBe('ended');
        expect(run.state.charms.length).toBeLessThanOrEqual(offer.max);
      }
    }
    expect(playRun(content, 3, smartBot, MAX_ACTIONS).state.charms.length).toBeGreaterThan(0);
  });

  it('old run saves are dropped (version bump) and a charm run round-trips', async () => {
    const store = new MemoryStore();
    const saves = new SaveService(store);
    const state = applyAction(content, createRun(content, 9).state, { type: 'chooseReward', index: 0 }).state;
    await store.write('run.json', JSON.stringify({ saveVersion: 5, state }));
    expect(await saves.loadRun()).toBeNull();
    await saves.saveRun(state);
    expect(await saves.loadRun()).toEqual(state);
  });
});

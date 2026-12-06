import { describe, expect, it } from 'vitest';
import { applyAction, IllegalActionError, legalActions } from '../../src/sim/apply';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { dustOf } from '../../src/sim/forge';
import { clearField, fieldHelpers, helperStats, livingHelpers } from '../../src/sim/helperField';
import { helpersOf, helperUid } from '../../src/sim/helpers';
import { playRound } from '../../src/sim/battle';
import { createRng } from '../../src/sim/rng';
import { maxHp } from '../../src/sim/team';
import type { GameEvent, OwnedHelper, RunState } from '../../src/sim/types';
import { arena } from './arena';
import { content, eventsOf, start } from './helpers';

const dusted = (n: number, helpers: OwnedHelper[] = []): RunState => ({ ...structuredClone(start(5)), dust: { iron: n, hide: n, gem: n }, helpers });
const craft = (state: RunState, helperId: string) => applyAction(content, state, { type: 'craftHelper', helperId });
const uid = (id: string): number => helperUid(content, id);

/** A fight on its own: helpers take the field, `rounds` rounds are played, the field is left as it ends (call clearField). */
function fight(state: RunState, rounds = 1): GameEvent[] {
  const events: GameEvent[] = [];
  const rng = createRng(state.rng);
  fieldHelpers(content, state, events);
  for (let r = 1; r <= rounds; r++) if (playRound(content, state, r, events, rng) !== 'ongoing') break;
  state.rng = rng.getState();
  return events;
}

describe('the Summoning Altar', () => {
  it('crafts a helper for its dust cost and lists the action only when it is affordable', () => {
    // Dragons wait for a legendary smelt: dragons.test.ts covers them.
    for (const id of content.helpers.order.filter((h) => content.helpers.byId[h]?.tier === 'small')) {
      const cost = content.helpers.byId[id]?.cost ?? {};
      const { state, events } = craft(dusted(10), id);
      expect(helpersOf(state)).toEqual([{ helperId: id, stars: 1 }]);
      for (const kind of ['iron', 'hide', 'gem'] as const) expect(dustOf(state)[kind]).toBe(10 - (cost[kind] ?? 0));
      expect(eventsOf(events, 'HelperCrafted')).toEqual([{ type: 'HelperCrafted', helperId: id, stars: 1, spent: cost }]);
    }
    expect(legalActions(content, dusted(2)).some((a) => a.type === 'craftHelper')).toBe(false);
    expect(() => craft(dusted(2), 'stone_pup')).toThrow(IllegalActionError);
    expect(legalActions(content, dusted(6))).toContainEqual({ type: 'craftHelper', helperId: 'stone_pup' });
  });

  it('reads a run saved before helpers existed as owning none', () => {
    const old = structuredClone(start(5)) as Partial<RunState>;
    delete old.helpers;
    expect(helpersOf(old)).toEqual([]);
    const { state } = craft({ ...(old as RunState), dust: { iron: 6, hide: 6, gem: 6 } }, 'ember_wisp');
    expect(helpersOf(state)).toEqual([{ helperId: 'ember_wisp', stars: 1 }]);
  });

  it('raises the stars of an owned helper, up to the cap', () => {
    let state = dusted(100);
    for (let i = 0; i < content.helpers.maxStars; i++) state = craft(state, 'stone_pup').state;
    expect(helpersOf(state)).toEqual([{ helperId: 'stone_pup', stars: content.helpers.maxStars }]);
    expect(() => craft(state, 'stone_pup')).toThrow(IllegalActionError);
  });

  it('holds two helpers at most; a dismissed one frees its place without a refund', () => {
    let state = craft(craft(dusted(100), 'stone_pup').state, 'gale_hawk').state;
    expect(() => craft(state, 'dew_sprite')).toThrow(IllegalActionError);
    expect(legalActions(content, state).some((a) => a.type === 'craftHelper' && a.helperId === 'dew_sprite')).toBe(false);
    // An owned one can still be starred up.
    expect(legalActions(content, state)).toContainEqual({ type: 'craftHelper', helperId: 'stone_pup' });
    const before = dustOf(state);
    const dismissed = applyAction(content, state, { type: 'dismissHelper', helperId: 'stone_pup' });
    expect(eventsOf(dismissed.events, 'HelperDismissed')).toEqual([{ type: 'HelperDismissed', helperId: 'stone_pup' }]);
    expect(dustOf(dismissed.state)).toEqual(before);
    state = craft(dismissed.state, 'dew_sprite').state;
    expect(helpersOf(state).map((h) => h.helperId)).toEqual(['gale_hawk', 'dew_sprite']);
    expect(() => applyAction(content, state, { type: 'dismissHelper', helperId: 'stone_pup' })).toThrow(IllegalActionError);
  });
});

describe('helpers in battle', () => {
  it('scale from the living team average (as the battle sees it) and their stars', () => {
    const state = arena('normal', ['warrior', 'knight'], ['sand_wolf']);
    const avgHp = state.team.reduce((s, u) => s + maxHp(content, state, u), 0) / 2;
    const def = content.helpers.byId.stone_pup;
    if (!def) throw new Error('stone_pup');
    expect(helperStats(content, state, { helperId: 'stone_pup', stars: 1 })?.hp).toBe(Math.round((avgHp * def.hpPct) / 100));
    const three = helperStats(content, state, { helperId: 'stone_pup', stars: 3 });
    expect(three?.hp).toBe(Math.round((avgHp * def.hpPct * (1 + (2 * content.helpers.starBonusPct) / 100)) / 100));
    const one = helperStats(content, state, { helperId: 'stone_pup', stars: 1 });
    expect(three && one && three.atk > one.atk).toBe(true);
  });

  it('stone_pup stands at the front and takes the ground hits; it attacks the front enemy', () => {
    const state = arena('normal', ['warrior'], ['sand_wolf', 'cactus_brute']);
    state.helpers = [{ helperId: 'stone_pup', stars: 1 }];
    for (const e of state.enemies) e.hp = e.maxHp = 999;
    const events = fight(state);
    const enemyHits = eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'enemy');
    expect(enemyHits.length).toBeGreaterThan(0);
    for (const hit of enemyHits) expect(hit.target).toBe(uid('stone_pup'));
    expect(eventsOf(events, 'UnitAttacked').find((e) => e.source === uid('stone_pup'))?.target).toBe(state.enemies[0]?.uid);
  });

  it('flying helpers are skipped by single-target attacks while a ground ally stands, but area effects reach them', () => {
    const state = arena('normal', ['archer'], ['vulture', 'bomb_demon']);
    state.helpers = [{ helperId: 'gale_hawk', stars: 1 }, { helperId: 'ember_wisp', stars: 1 }];
    for (const e of state.enemies) e.hp = e.maxHp = 999;
    const events = fight(state, 3);
    const onHelpers = eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'enemy' && e.target < 0);
    expect(onHelpers).toEqual([]);
    // An explosion is an area effect: it reaches the flyers too.
    const blast = arena('normal', ['archer'], ['bomb_demon']);
    blast.helpers = [{ helperId: 'gale_hawk', stars: 1 }];
    const bomb = blast.enemies[0];
    if (!bomb) throw new Error('bomb');
    bomb.hp = 1;
    const hits = eventsOf(fight(blast), 'UnitAttacked').filter((e) => e.side === 'enemy' && e.area);
    expect(hits.map((e) => e.target)).toContain(uid('gale_hawk'));
  });

  it('gale_hawk hits the back enemy, critically on its first hit of each battle only', () => {
    const state = arena('normal', ['warrior'], ['cactus_brute', 'sand_wolf']);
    state.helpers = [{ helperId: 'gale_hawk', stars: 1 }];
    for (const e of state.enemies) e.hp = e.maxHp = 999;
    const hawk = eventsOf(fight(state, 3), 'UnitAttacked').filter((e) => e.source === uid('gale_hawk'));
    expect(hawk.map((e) => e.target)).toEqual([state.enemies[1]?.uid, state.enemies[1]?.uid, state.enemies[1]?.uid]);
    expect(hawk.map((e) => e.crit === true)).toEqual([true, false, false]);
    clearField(state);
    expect(eventsOf(fight(state), 'UnitAttacked').find((e) => e.source === uid('gale_hawk'))?.crit).toBe(true);
  });

  it('ember_wisp hits the lowest-HP enemy and poisons it', () => {
    const state = arena('normal', ['knight'], ['cactus_brute', 'sand_wolf']);
    state.helpers = [{ helperId: 'ember_wisp', stars: 1 }];
    const wolf = state.enemies[1];
    if (!wolf) throw new Error('wolf');
    wolf.hp = wolf.maxHp = 500;
    const brute = state.enemies[0];
    if (!brute) throw new Error('brute');
    brute.hp = brute.maxHp = 900;
    const events = fight(state);
    expect(eventsOf(events, 'UnitAttacked').find((e) => e.source === uid('ember_wisp'))?.target).toBe(wolf.uid);
    expect(eventsOf(events, 'PoisonApplied').map((e) => e.uid)).toContain(wolf.uid);
  });

  it('dew_sprite never attacks and heals the most hurt real unit by 6% of its max HP', () => {
    const state = arena('normal', ['warrior', 'knight'], ['sand_wolf']);
    state.helpers = [{ helperId: 'dew_sprite', stars: 1 }];
    const enemy = state.enemies[0];
    if (!enemy) throw new Error('enemy');
    enemy.hp = enemy.maxHp = 999;
    enemy.atk = 0;
    const knight = state.team[1];
    if (!knight) throw new Error('knight');
    knight.hp = 10;
    const events = fight(state);
    expect(eventsOf(events, 'UnitAttacked').some((e) => e.source === uid('dew_sprite'))).toBe(false);
    const heal = eventsOf(events, 'UnitHealed').find((e) => e.source === uid('dew_sprite'));
    expect(heal).toEqual({ type: 'UnitHealed', source: uid('dew_sprite'), target: knight.uid, amount: Math.round(maxHp(content, state, knight) * 0.06) });
  });

  it('grave_imp deals 80% of its ATK to a random enemy as it dies', () => {
    // Flyers strike the back of the line, where the imp stands.
    const state = arena('normal', ['warrior'], ['vulture', 'vulture']);
    state.helpers = [{ helperId: 'grave_imp', stars: 1 }];
    for (const e of state.enemies) {
      e.hp = e.maxHp = 999;
      e.atk = 400;
    }
    const atk = helperStats(content, state, { helperId: 'grave_imp', stars: 1 })?.atk ?? 0;
    const events = fight(state, 2);
    const imp = uid('grave_imp');
    const died = events.findIndex((e) => e.type === 'UnitDied' && e.uid === imp);
    expect(died).toBeGreaterThanOrEqual(0);
    const burst = events.slice(died).find((e) => e.type === 'UnitAttacked' && e.source === imp);
    expect(burst).toMatchObject({ side: 'team', damage: Math.round(atk * 0.8) });
  });

  it('the fight is lost when every real unit falls, even with helpers standing; they leave', () => {
    const state = structuredClone(start(3));
    state.helpers = [{ helperId: 'gale_hawk', stars: 3 }];
    for (const unit of state.team) unit.hp = 1;
    for (const e of state.enemies) {
      e.atk = 500;
      e.hp = e.maxHp = 9999;
    }
    const step = applyAction(content, { ...state, phase: 'upgrade' }, { type: 'skipUpgrade' });
    expect(eventsOf(step.events, 'TeamWiped')).toHaveLength(1);
    const left = step.events.findIndex((e) => e.type === 'HelpersLeft');
    expect(left).toBeGreaterThanOrEqual(0);
    expect(left).toBeLessThan(step.events.findIndex((e) => e.type === 'TeamWiped'));
    expect(step.state.helperField).toBeUndefined();
  });

  it('come back at full HP for the next battle after falling', () => {
    const state = arena('normal', ['warrior'], ['cactus_brute']);
    state.helpers = [{ helperId: 'stone_pup', stars: 1 }];
    const enemy = state.enemies[0];
    if (!enemy) throw new Error('enemy');
    enemy.hp = enemy.maxHp = 9999;
    enemy.atk = 300;
    fight(state, 1);
    expect(livingHelpers(state)).toEqual([]);
    clearField(state);
    const again = eventsOf(fight(state), 'HelpersSummoned')[0];
    expect(again?.helpers[0]?.hp).toBe(helperStats(content, state, { helperId: 'stone_pup', stars: 1 })?.hp);
  });

  it('are summoned at the start of every turn fight and leave no trace in the saved state', () => {
    const state = { ...structuredClone(start(4)), phase: 'upgrade' as const, helpers: [{ helperId: 'stone_pup', stars: 2 }] };
    const step = applyAction(content, state, { type: 'skipUpgrade' });
    expect(eventsOf(step.events, 'HelpersSummoned')).toHaveLength(1);
    expect(step.state.helperField).toBeUndefined();
    expect(JSON.parse(JSON.stringify(step.state))).toEqual(step.state);
  });

  it('play deterministically: the same seed and helpers give the same run', () => {
    const run = (): string => {
      const log: GameEvent[] = [];
      const first = { ...structuredClone(start(9)), helpers: [{ helperId: 'grave_imp', stars: 1 }, { helperId: 'ember_wisp', stars: 2 }] };
      let state = first;
      for (let i = 0; i < 60 && state.phase !== 'ended'; i++) {
        const actions = legalActions(content, state).filter((a) => a.type !== 'craftHelper' && a.type !== 'dismissHelper');
        const step = applyAction(content, state, smartBot(content, state, actions, () => 0));
        log.push(...step.events);
        state = step.state;
      }
      return JSON.stringify({ log, state });
    };
    expect(run()).toBe(run());
  });

  it('change nothing in a run that owns none (and the bots never craft)', () => {
    const plain = playRun(content, 77, smartBot, 8000);
    expect(helpersOf(plain.state)).toEqual([]);
  });
});

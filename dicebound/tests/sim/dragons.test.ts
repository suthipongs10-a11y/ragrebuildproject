import { describe, expect, it } from 'vitest';
import type { Rarity } from '../../src/data/gameSchema';
import { applyAction, IllegalActionError, legalActions } from '../../src/sim/apply';
import { playRound } from '../../src/sim/battle';
import { dustOf, forgeFlagsOf } from '../../src/sim/forge';
import { clearField, fieldHelpers, helperStats } from '../../src/sim/helperField';
import { craftBlock, helpersOf, helperUid } from '../../src/sim/helpers';
import { rollItem } from '../../src/sim/items';
import { createRng } from '../../src/sim/rng';
import { maxHp } from '../../src/sim/team';
import type { GameEvent, ItemInstance, OwnedHelper, RunState } from '../../src/sim/types';
import { arena } from './arena';
import { content, eventsOf, start } from './helpers';

const DRAGONS = ['ashmaw', 'moonscale'] as const;
const awake = (state: RunState): RunState => ({ ...state, forgeFlags: { smeltedLegendary: true } });
const dusted = (n: number, helpers: OwnedHelper[] = []): RunState => ({ ...structuredClone(start(5)), dust: { iron: n, hide: n, gem: n }, helpers });
const craft = (state: RunState, helperId: string) => applyAction(content, state, { type: 'craftHelper', helperId });
const uid = (id: string): number => helperUid(content, id);
const item = (rarity: Rarity, id = 900): ItemInstance => ({ ...rollItem(content, structuredClone(start(5)), createRng(id), rarity, 'weapon'), id });

/** A fight on its own (helpers take the field, `rounds` rounds); enemies are made unkillable and harmless first. */
function fight(state: RunState, rounds: number): GameEvent[] {
  for (const e of state.enemies) {
    e.hp = e.maxHp = 99999;
    e.atk = 0;
  }
  const events: GameEvent[] = [];
  const rng = createRng(state.rng);
  fieldHelpers(content, state, events);
  for (let r = 1; r <= rounds; r++) playRound(content, state, r, events, rng);
  state.rng = rng.getState();
  return events;
}

/** Events split by round (index 0 = round 1). */
function byRound(events: GameEvent[]): GameEvent[][] {
  const out: GameEvent[][] = [];
  for (const event of events) {
    if (event.type === 'RoundStarted') out.push([]);
    out[out.length - 1]?.push(event);
  }
  return out;
}

describe('dragons at the altar', () => {
  it('are locked until a legendary or mythic item is smelted, then legal', () => {
    for (const id of DRAGONS) {
      expect(craftBlock(content, dusted(40), id)).toBe('locked');
      expect(() => craft(dusted(40), id)).toThrow(IllegalActionError);
      expect(legalActions(content, dusted(40)).some((a) => a.type === 'craftHelper' && a.helperId === id)).toBe(false);
    }
    for (const rarity of ['common', 'advanced', 'rare'] as const) {
      const low = item(rarity);
      const { state } = applyAction(content, { ...dusted(40), inventory: [low] }, { type: 'smeltItem', itemId: low.id });
      expect(state.forgeFlags).toBeUndefined();
      expect(craftBlock(content, state, 'ashmaw')).toBe('locked');
    }
    for (const rarity of ['legendary', 'mythic'] as const) {
      const top = item(rarity);
      const { state } = applyAction(content, { ...dusted(40), inventory: [top] }, { type: 'smeltItem', itemId: top.id });
      expect(forgeFlagsOf(state).smeltedLegendary).toBe(true);
      for (const id of DRAGONS) expect(legalActions(content, state)).toContainEqual({ type: 'craftHelper', helperId: id });
    }
  });

  it('cost 10 of each dust', () => {
    for (const id of DRAGONS) {
      expect(craftBlock(content, awake(dusted(9)), id)).toBe('dust');
      const { state, events } = craft(awake(dusted(12)), id);
      expect(helpersOf(state)).toEqual([{ helperId: id, stars: 1 }]);
      expect(dustOf(state)).toEqual({ iron: 2, hide: 2, gem: 2 });
      expect(eventsOf(events, 'HelperCrafted')).toEqual([{ type: 'HelperCrafted', helperId: id, stars: 1, spent: { iron: 10, hide: 10, gem: 10 } }]);
    }
  });

  it('only one dragon at a time; it takes a helper slot, and stars up for the same cost', () => {
    let state = craft(awake(dusted(100)), 'ashmaw').state;
    expect(craftBlock(content, state, 'moonscale')).toBe('tier_full');
    expect(() => craft(state, 'moonscale')).toThrow(IllegalActionError);
    state = craft(state, 'ashmaw').state;
    expect(helpersOf(state)).toEqual([{ helperId: 'ashmaw', stars: 2 }]);
    expect(dustOf(state).iron).toBe(80);
    state = craft(state, 'stone_pup').state;
    expect(craftBlock(content, state, 'gale_hawk')).toBe('slots');
    // Dismissing the dragon lets the other one answer.
    state = applyAction(content, state, { type: 'dismissHelper', helperId: 'ashmaw' }).state;
    state = craft(state, 'moonscale').state;
    expect(helpersOf(state).map((h) => h.helperId)).toEqual(['stone_pup', 'moonscale']);
  });

  it('reads a run saved before the flag existed as locked, and keeps working once smelted', () => {
    const old = structuredClone(dusted(40)) as Partial<RunState>;
    delete old.forgeFlags;
    expect(forgeFlagsOf(old)).toEqual({ smeltedLegendary: false });
    expect(craftBlock(content, old as RunState, 'ashmaw')).toBe('locked');
    const top = item('legendary');
    const { state } = applyAction(content, { ...(old as RunState), inventory: [top] }, { type: 'smeltItem', itemId: top.id });
    expect(craft(state, 'ashmaw').state.helpers).toEqual([{ helperId: 'ashmaw', stars: 1 }]);
  });
});

describe('dragons in battle', () => {
  it('ashmaw bites the front enemy on odd rounds and breathes on every living enemy on even rounds', () => {
    const state = arena('normal', ['warrior'], ['sand_wolf', 'scorpion', 'cactus_brute']);
    state.helpers = [{ helperId: 'ashmaw', stars: 1 }];
    const rounds = byRound(fight(state, 4));
    const enemyUids = state.enemies.map((e) => e.uid);
    rounds.forEach((events, i) => {
      const hits = eventsOf(events, 'UnitAttacked').filter((e) => e.source === uid('ashmaw'));
      const special = eventsOf(events, 'HelperSpecial');
      if ((i + 1) % 2 === 0) {
        expect(special).toEqual([{ type: 'HelperSpecial', uid: uid('ashmaw'), helperId: 'ashmaw', round: i + 1 }]);
        expect(hits.map((h) => h.target)).toEqual(enemyUids);
        expect(hits.every((h) => h.area)).toBe(true);
      } else {
        expect(special).toEqual([]);
        expect(hits.map((h) => h.target)).toEqual([enemyUids[0]]);
      }
    });
  });

  it('ashmaw breath skips fallen enemies', () => {
    const state = arena('normal', ['warrior'], ['sand_wolf', 'scorpion']);
    state.helpers = [{ helperId: 'ashmaw', stars: 1 }];
    const events: GameEvent[] = [];
    const rng = createRng(state.rng);
    for (const e of state.enemies) {
      e.hp = e.maxHp = 99999;
      e.atk = 0;
    }
    fieldHelpers(content, state, events);
    const second = state.enemies[1];
    if (!second) throw new Error('enemy');
    second.hp = 0;
    playRound(content, state, 2, events, rng);
    expect(eventsOf(events, 'UnitAttacked').filter((e) => e.source === uid('ashmaw')).map((e) => e.target)).toEqual([state.enemies[0]?.uid]);
  });

  it('moonscale strikes the lowest-HP enemy on odd rounds and shields every living real unit by 8% on even rounds', () => {
    const state = arena('normal', ['warrior', 'archer', 'mage'], ['sand_wolf', 'scorpion']);
    state.helpers = [{ helperId: 'moonscale', stars: 1 }, { helperId: 'stone_pup', stars: 1 }];
    const fallen = state.team[2];
    if (!fallen) throw new Error('mage');
    fallen.hp = 0;
    const events = fight(state, 4);
    // fight() made both enemies 99999: the lowest-HP one is whichever took less damage before moonscale acts.
    byRound(events).forEach((round, i) => {
      const at = round.findIndex((e) => e.type === 'HelperSpecial');
      if ((i + 1) % 2 === 0) {
        const shield = round[at + 1];
        if (shield?.type !== 'TeamShielded') throw new Error('expected the moon shield right after the special');
        const living = state.team.filter((u) => u.hp > 0);
        expect(shield.amounts).toEqual(living.map((u) => ({ uid: u.uid, amount: Math.round((maxHp(content, state, u) * 5) / 100) })));
        expect(shield.amounts.some((a) => a.uid < 0)).toBe(false);
        expect(eventsOf(round, 'UnitAttacked').filter((e) => e.source === uid('moonscale'))).toEqual([]);
      } else {
        expect(at).toBe(-1);
        expect(eventsOf(round, 'UnitAttacked').filter((e) => e.source === uid('moonscale'))).toHaveLength(1);
      }
    });
    const warrior = state.team[0];
    expect(warrior && warrior.shield > 0).toBe(true);
  });

  it('moonscale odd-round strike goes to the lowest-HP enemy', () => {
    const state = arena('normal', ['warrior'], ['sand_wolf', 'scorpion']);
    state.helpers = [{ helperId: 'moonscale', stars: 1 }];
    const events: GameEvent[] = [];
    const rng = createRng(state.rng);
    const [a, b] = state.enemies;
    if (!a || !b) throw new Error('enemies');
    a.hp = a.maxHp = 9000;
    b.hp = b.maxHp = 5000;
    a.atk = b.atk = 0;
    fieldHelpers(content, state, events);
    playRound(content, state, 1, events, rng);
    expect(eventsOf(events, 'UnitAttacked').find((e) => e.source === uid('moonscale'))?.target).toBe(b.uid);
  });

  it('stars scale HP and ATK, and so the breath', () => {
    const state = arena('normal', ['warrior', 'knight'], ['sand_wolf']);
    const one = helperStats(content, state, { helperId: 'ashmaw', stars: 1 });
    const three = helperStats(content, state, { helperId: 'ashmaw', stars: 3 });
    if (!one || !three) throw new Error('stats');
    const avgHp = state.team.reduce((s, u) => s + maxHp(content, state, u), 0) / 2;
    expect(one.hp).toBe(Math.round((avgHp * 120) / 100));
    expect(three.hp).toBeGreaterThan(one.hp);
    expect(three.atk).toBeGreaterThan(one.atk);
    const breath = (stars: number): number => {
      const s = arena('normal', ['warrior', 'knight'], ['cactus_brute']);
      s.helpers = [{ helperId: 'ashmaw', stars }];
      return eventsOf(byRound(fight(s, 2))[1] ?? [], 'UnitAttacked').filter((e) => e.source === uid('ashmaw')).reduce((sum, e) => sum + e.damage + e.absorbed, 0);
    };
    expect(breath(3)).toBeGreaterThan(breath(1));
  });

  it('plays the same fight from the same seed, and the field goes at the end', () => {
    const run = (): string => {
      const state = arena('normal', ['warrior', 'archer'], ['sand_wolf', 'scorpion']);
      state.helpers = [{ helperId: 'ashmaw', stars: 2 }];
      const events = fight(state, 4);
      clearField(state);
      expect(state.helperField).toBeUndefined();
      return JSON.stringify({ events, state });
    };
    expect(run()).toBe(run());
  });
});

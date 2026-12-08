import { describe, expect, it } from 'vitest';
import { RAW_CONTENT } from '../../src/data/content';
import { applyAction } from '../../src/sim/apply';
import { chainTargets } from '../../src/sim/chain';
import { resetTeamCharge, unitSkill } from '../../src/sim/charge';
import { charmProgress, fireCharms, gainCharm, markVisit, startLapCharms } from '../../src/sim/charms';
import { comboPreview } from '../../src/sim/combos';
import { openShop } from '../../src/sim/extras';
import { inventoryMax, sellValue } from '../../src/sim/inventory';
import { discounted, maxHearts, mod, nudgesPerLap, rerollsPerLap, scaled } from '../../src/sim/mods';
import { dropChanceFactor, omenLevel } from '../../src/sim/rarity';
import { createRng } from '../../src/sim/rng';
import type { GameEvent, ItemInstance, RunState } from '../../src/sim/types';
import { content, contentWith, eventsOf, forceMove, noPaths, phaseActions, play, start } from './helpers';

/** Paths off where a test chains moves: a triple's skill level would stop a move at a path choice. */
const plain = noPaths();

const holding = (state: RunState, ...charms: string[]): RunState => ({ ...state, charms });
const rngOf = (state: RunState) => createRng(state.rng);
const flashed = (events: GameEvent[], charmId: string): boolean => eventsOf(events, 'CharmTriggered').some((e) => e.charmId === charmId);
/** Gold a charm itself paid: the GoldChanged right after its flash. */
function charmGold(events: GameEvent[], charmId: string): number {
  const at = events.findIndex((e) => e.type === 'CharmTriggered' && e.charmId === charmId);
  const next = events[at + 1];
  return at >= 0 && next?.type === 'GoldChanged' ? next.delta : 0;
}
const gift = (charmId: string, index = 0): number => {
  const effect = content.charms[charmId]?.effects[index];
  if (effect?.kind !== 'trigger') throw new Error(`${charmId} effect ${index} is no trigger`);
  const first = effect.gives[0];
  if (!first) throw new Error('no gift');
  return first.kind === 'instant' ? first.instant.value : first.kind === 'item' ? first.stars : first.value;
};
const goldGain = (state: RunState, amount: number): number => Math.round(scaled(amount, mod(content, state, 'goldPct')));
/** A 16-tile board of fate decks (not chainable) with the given tiles. */
const onBoard = (state: RunState, tiles: Record<number, string>): RunState => ({
  ...state,
  board: Array.from({ length: 16 }, (_, i) => ({ tileId: tiles[i] ?? (i === 0 ? 'gate' : 'fate_deck'), stars: 1, hazard: null })),
});

describe('charm effect kinds', () => {
  it('mods: add up per copy, and per-lap numbers apply to the current lap on pickup', () => {
    const state = start();
    const events: GameEvent[] = [];
    gainCharm(content, state, 'spare_pip', events);
    gainCharm(content, state, 'spare_pip', events);
    expect(rerollsPerLap(content, state)).toBe(content.rules.rerollsPerLap + 2);
    expect(state.rerollsLeft).toBe(start().rerollsLeft + 2);
    expect(eventsOf(events, 'CharmGained')).toHaveLength(2);
  });

  it('trigger with a value filter: copper ace pays on a 1, not on a 2', () => {
    const state = holding(start(), 'copper_ace');
    const one = forceMove(state, 1).events;
    expect(flashed(one, 'copper_ace')).toBe(true);
    expect(charmGold(one, 'copper_ace')).toBe(goldGain(state, gift('copper_ace')));
    expect(flashed(forceMove(state, 2).events, 'copper_ace')).toBe(false);
  });

  it('trigger with every: tally stone drops an item on every Nth move and shows its count', () => {
    let state = holding(start(), 'tally_stone');
    const every = charmProgress(content, state, 'tally_stone')?.every ?? 0;
    let drops = 0;
    for (let move = 1; move <= every; move++) {
      const step = forceMove({ ...state, phase: 'roll', hearts: 3 }, 1, plain);
      state = step.state;
      drops += eventsOf(step.events, 'ItemDropped').filter((e) => e.source === 'charm').length;
      expect(charmProgress(content, state, 'tally_stone')?.count).toBe(move % every);
    }
    expect(drops).toBe(1);
  });

  it('trigger with perLap: fires at most that often until a new lap', () => {
    const charms = (RAW_CONTENT.charms as { charms: Array<{ id: string; effects: unknown[] }> }).charms.map((c) =>
      c.id === 'copper_ace' ? { ...c, effects: [{ kind: 'trigger', on: 'move', perLap: 1, gives: [{ kind: 'instant', instant: { kind: 'gold', value: 5 } }] }] } : c,
    );
    const using = contentWith({ charms: { ...(RAW_CONTENT.charms as object), charms } });
    const first = forceMove(holding(start(1, using), 'copper_ace'), 2, using);
    expect(flashed(first.events, 'copper_ace')).toBe(true);
    const second = forceMove({ ...first.state, phase: 'roll' }, 2, using);
    expect(flashed(second.events, 'copper_ace')).toBe(false);
    const lap = structuredClone(second.state);
    startLapCharms(using, lap, rngOf(lap), []);
    expect(flashed(forceMove({ ...lap, phase: 'roll' }, 2, using).events, 'copper_ace')).toBe(true);
  });

  it('rule with a per-lap use: echo bell rings one pair a lap as a triple', () => {
    const state = holding({ ...start(), rollHistory: [3] }, 'echo_bell');
    expect(comboPreview(content, state, 3)).toBe('triple');
    const first = forceMove(state, 3, plain);
    expect(eventsOf(first.events, 'RollCombo').map((e) => e.kind)).toEqual(['triple']);
    expect(flashed(first.events, 'echo_bell')).toBe(true);
    const again = { ...first.state, phase: 'roll' as const, rollHistory: [5] };
    expect(comboPreview(content, again, 5)).toBe('pair');
    expect(eventsOf(forceMove(again, 5, plain).events, 'RollCombo').map((e) => e.kind)).toEqual(['pair']);
  });
});

describe('charms', () => {
  it('tilting thumb: +1 nudge now and every lap', () => {
    const state = start();
    gainCharm(content, state, 'tilting_thumb', []);
    expect(state.nudges).toBe(content.rules.nudge.perLap + 1);
    expect(nudgesPerLap(content, state)).toBe(content.rules.nudge.perLap + 1);
  });

  it("hoarder's knot: unused nudges carry into the next lap", () => {
    const state = holding({ ...start(), nudges: 2 }, 'hoarders_knot');
    startLapCharms(content, state, rngOf(state), []);
    expect(state.nudges).toBe(2 + content.rules.nudge.perLap);
  });

  it("haggler's seal: bazaar prices drop by its percent", () => {
    const plain = start();
    const sealed = holding(start(), 'hagglers_seal');
    openShop(content, plain, rngOf(plain), 1, []);
    openShop(content, sealed, rngOf(sealed), 1, []);
    const pct = mod(content, sealed, 'shopDiscountPct');
    const base = plain.shop[0];
    expect(base && sealed.shop[0]?.cost).toBe(base ? discounted(content, content.shopItems[base.itemId]?.cost ?? 0, pct) : 0);
  });

  it('bottomless satchel and pawnbroker ring: more bag room, better sale price', () => {
    const item: ItemInstance = { id: 1, baseId: Object.keys(content.itemBases)[0] ?? '', slot: 'armor', rarity: 'rare', stats: {}, affix: null };
    expect(inventoryMax(content, holding(start(), 'bottomless_satchel'))).toBe(content.items.inventoryMax + 2);
    expect(sellValue(content, holding(start(), 'pawnbrokers_ring'), item)).toBe(content.items.sellGold.rare * 2);
  });

  it('ladder purse: a straight also pays gold', () => {
    const state = holding({ ...start(), rollHistory: [2, 3] }, 'ladder_purse');
    const { events } = forceMove(state, 4);
    expect(eventsOf(events, 'RollCombo')[0]?.kind).toBe('straight');
    expect(charmGold(events, 'ladder_purse')).toBe(goldGain(state, gift('ladder_purse')));
  });

  it("pilgrim's tithe: a new lap pays gold", () => {
    const state = holding(start(), 'pilgrims_tithe');
    const before = state.gold;
    startLapCharms(content, state, rngOf(state), []);
    expect(state.gold - before).toBe(goldGain(state, gift('pilgrims_tithe')));
  });

  it('twin-path coin: odd moves pay gold, every 2nd even move feeds the weakest hero XP', () => {
    const state = holding(start(), 'twin_path_coin');
    expect(charmGold(forceMove(state, 3).events, 'twin_path_coin')).toBe(goldGain(state, gift('twin_path_coin', 1)));
    const first = forceMove(state, 2);
    expect(flashed(first.events, 'twin_path_coin')).toBe(false);
    const second = forceMove({ ...first.state, phase: 'roll', position: 0 }, 2);
    expect(flashed(second.events, 'twin_path_coin')).toBe(true);
  });

  it('long spark and storm thread: chains reach further and give more', () => {
    const state = onBoard(start(), { 4: 'gold_mine', [4 + content.rules.chain.reach + 1]: 'gold_mine' });
    expect(chainTargets(content, state, 4)).toEqual([]);
    expect(chainTargets(content, holding(state, 'long_spark'), 4).map((l) => l.index)).toEqual([4 + content.rules.chain.reach + 1]);
    const near = onBoard(start(), { 4: 'gold_mine', 5: 'gold_mine' });
    const share = content.rules.chain.shares[0] ?? 0;
    expect(chainTargets(content, holding(near, 'storm_thread'), 4)[0]?.share).toBeCloseTo(Math.min(1, share * 1.5));
  });

  it('gate conductor: lightning jumps over the gate', () => {
    const state = onBoard(start(), { 1: 'gold_mine', 15: 'gold_mine' });
    expect(chainTargets(content, state, 1)).toEqual([]);
    expect(chainTargets(content, holding(state, 'gate_conductor'), 1).map((l) => l.index)).toEqual([15]);
  });

  it('sixfold fury: moving a 6 charges every hero', () => {
    const state = holding(start(), 'sixfold_fury');
    const { events } = forceMove(state, 6);
    const at = events.findIndex((e) => e.type === 'CharmTriggered' && e.charmId === 'sixfold_fury');
    const charges = events.slice(at + 1).filter((e) => e.type === 'UnitCharge');
    expect(at).toBeGreaterThanOrEqual(0);
    expect(charges.length).toBeGreaterThan(0);
  });

  it('iron soles: a risk tile hurts half as much and shields the team', () => {
    const plain = { ...start(), position: 0 };
    const hurt = (state: RunState): number => eventsOf(forceMove(state, 3).events, 'TeamDamaged')[0]?.amounts.reduce((sum, a) => sum + a.amount, 0) ?? 0;
    const warded = holding(plain, 'iron_soles');
    expect(hurt(warded)).toBeLessThan(hurt(plain));
    expect(eventsOf(forceMove(warded, 3).events, 'BuffApplied').some((e) => e.kind === 'team_shield')).toBe(true);
  });

  it('triad crown and starforge ember lift item rarity', () => {
    const state = { ...start(), omen: 0 };
    const top = content.rules.maxStars;
    expect(omenLevel(content, holding(state, 'triad_crown'), 1, 'triple')).not.toBe(omenLevel(content, state, 1, 'triple'));
    expect(omenLevel(content, holding(state, 'starforge_ember'), top)).not.toBe(omenLevel(content, state, top));
    expect(omenLevel(content, holding(state, 'starforge_ember'), 1)).toBe(omenLevel(content, state, 1));
  });

  it('homecoming lantern: a tile landed on earlier this lap gives double', () => {
    const goldTile = 2;
    const base = holding({ ...start(), position: 0 }, 'homecoming_lantern');
    const tileGold = (events: GameEvent[]): number => eventsOf(events, 'GoldChanged').find((e) => e.reason === 'tile')?.delta ?? 0;
    const first = tileGold(forceMove(base, goldTile).events);
    const again = structuredClone(base);
    markVisit(again, goldTile);
    expect(tileGold(forceMove(again, goldTile).events)).toBe(first * 2);
  });

  it("fortune's knot and sovereign's pip: a combo gives a nudge / a force die", () => {
    const state = holding({ ...start(), rollHistory: [4] }, 'fortune_knot', 'sovereigns_pip');
    const { state: after } = forceMove(state, 4);
    expect(after.nudges).toBe(state.nudges + 1);
    // forceMove adds and spends one force die of its own.
    expect(after.forceDice).toBe(state.forceDice + 1);
  });

  it("gatekeeper's codex: a won gate raises a class skill", () => {
    const state = holding(start(), 'gatekeepers_codex');
    const events: GameEvent[] = [];
    fireCharms(content, state, rngOf(state), 'gateWon', {}, events);
    expect(eventsOf(events, 'SkillLevelUp')).toMatchObject([{ source: 'charm', level: 2 }]);
  });

  it('kindled spirits: battles start with gauges partly full', () => {
    const state = holding(start(), 'kindled_spirits');
    resetTeamCharge(content, state, []);
    for (const unit of state.team) expect(unit.charge).toBe(Math.floor(((unitSkill(content, unit)?.charge ?? 0) * mod(content, state, 'battleChargePct')) / 100));
    expect(state.team.some((u) => u.charge > 0)).toBe(true);
  });

  it('idol of avarice (cursed): double drop chance, one heart less', () => {
    const state = start();
    gainCharm(content, state, 'idol_of_avarice', []);
    expect(state.hearts).toBe(content.rules.hearts - 1);
    expect(maxHearts(content, state)).toBe(content.rules.hearts - 1);
    expect(dropChanceFactor(content, state)).toBe(2);
  });

  it('leaden die (cursed): every roll +1, and no rerolls at all', () => {
    const state = start();
    gainCharm(content, state, 'leaden_die', []);
    expect(state.rerollsLeft).toBe(0);
    for (let seed = 1; seed <= 30; seed++) {
      const rolled = play({ ...state, rng: start(seed).rng }, [{ type: 'roll' }]).state;
      expect(rolled.turnState.roll).toBeGreaterThanOrEqual(content.rules.die.min + 1);
      expect(phaseActions(rolled).some((a) => a.type === 'reroll')).toBe(false);
    }
  });

  it('thundering echo: two pairs a lap ring as triples', () => {
    let state = holding({ ...start(), rollHistory: [2] }, 'endless_echo');
    for (const value of [2, 5]) {
      state = { ...state, phase: 'roll', rollHistory: [value] };
      const step = forceMove(state, value, plain);
      expect(eventsOf(step.events, 'RollCombo')[0]?.kind).toBe('triple');
      state = step.state;
    }
    expect(comboPreview(content, { ...state, rollHistory: [1] }, 1)).toBe('pair');
  });

  it('counters survive a save/load and the run continues identically', () => {
    let live = holding(start(7), 'tally_stone', 'echo_bell');
    for (let i = 0; i < 3; i++) live = forceMove({ ...live, phase: 'roll' }, 2, plain).state;
    let loaded = JSON.parse(JSON.stringify(live)) as RunState;
    expect(loaded.charmCounters).toEqual(live.charmCounters);
    for (let i = 0; i < 12 && live.phase !== 'ended'; i++) {
      const action = phaseActions(live, plain)[0] ?? { type: 'roll' as const };
      live = applyAction(plain, live, action).state;
      loaded = applyAction(plain, loaded, action).state;
    }
    expect(loaded).toEqual(live);
  });
});

import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { dustOf } from '../../src/sim/forge';
import { strikeAnvil, ventSlag } from '../../src/sim/forgeTiles';
import { boardBurn, countMoltenAtGate, frostRule, moltenAtGate, shatterKind, startLapFrost } from '../../src/sim/frostcrust';
import { listedMaps, mapDef } from '../../src/sim/maps';
import { rollItem } from '../../src/sim/items';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import { formation, maxHp } from '../../src/sim/team';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, play } from './helpers';

const CINDER = 'cinderfrost';
const rule = mapDef(content, CINDER).frostcrust;
if (!rule) throw new Error('cinderfrost needs a frostcrust rule');

function cinder(seed = 1): RunState {
  return createRun(content, seed, { mapId: CINDER, startCharmOffer: false }).state;
}

/** A cinderfrost run with no frost at all, so a test can lay exactly the frost it needs. */
function thawed(seed = 1): RunState {
  const state = cinder(seed);
  for (const tile of state.board) delete tile.frost;
  return state;
}

const indexOf = (state: RunState, tileId: string): number => state.board.findIndex((tile) => tile.tileId === tileId);

/** Rolls, then force-moves `face` steps from `from`; `dropOmen` decides whether the landing drops. */
function landWith(state: RunState, from: number, face: number, dropOmen = 1): { state: RunState; events: GameEvent[] } {
  const rolled = play({ ...state, position: from, forceDice: state.forceDice + 1 }, [{ type: 'roll' }]).state;
  const step = applyAction(content, { ...rolled, dropOmen }, { type: 'forceDie', face });
  return step;
}

const tileGold = (events: GameEvent[]): number => eventsOf(events, 'GoldChanged').filter((e) => e.reason === 'tile').reduce((sum, e) => sum + e.delta, 0);

describe('frostcrust: freezing', () => {
  it('freezes frozenCount tiles as the run starts, never the gate, a bazaar or the pawn tile, and announces them', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const { state, events } = createRun(content, seed, { mapId: CINDER, startCharmOffer: false });
      const frozen = state.board.flatMap((tile, i) => (tile.frost === 'frozen' ? [i] : []));
      expect(frozen).toHaveLength(rule.frozenCount);
      expect(eventsOf(events, 'TilesFrozen')[0]?.indices).toEqual(frozen);
      for (const index of frozen) {
        const def = content.tiles[state.board[index]?.tileId ?? ''];
        expect(def?.type).not.toBe('gate');
        expect(def?.effect.kind).not.toBe('shop');
        expect(index).not.toBe(state.position);
      }
    }
  });

  it('is seeded: the same seed freezes the same tiles, other seeds other ones', () => {
    const pick = (seed: number): string => JSON.stringify(cinder(seed).board.map((t) => t.frost ?? '-'));
    expect(pick(3)).toBe(pick(3));
    expect(new Set([1, 2, 3, 4, 5, 6].map(pick)).size).toBeGreaterThan(1);
  });

  it('never freezes the tile the pawn stands on at a new lap', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const state = thawed(seed);
      state.position = 5;
      startLapFrost(content, state, createRng(state.rng), []);
      expect(state.board[5]?.frost).toBeUndefined();
    }
  });

  it('leaves the other maps alone: no frost on tiles, no frost state, no TilesFrozen', () => {
    for (const mapId of ['classic', 'gale_road']) {
      const { state, events } = createRun(content, 1, { mapId, startCharmOffer: false });
      expect(frostRule(content, state)).toBeNull();
      expect(state.frostcrust).toBeUndefined();
      expect(state.board.every((tile) => !('frost' in tile))).toBe(true);
      expect(eventsOf(events, 'TilesFrozen')).toEqual([]);
    }
  });

  it('stays off the map picker (hidden) and keeps the run JSON', () => {
    expect(listedMaps(content)).not.toContain(CINDER);
    const state = cinder(4);
    expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  });
});

describe('frostcrust: landing', () => {
  it('a frozen tile skips its effect and drop and shatters into the dust of its drop slot', () => {
    const expected = { gold_mine: 'gem', recruit_warrior: 'iron', recruit_knight: 'hide' } as const;
    for (const [tileId, dust] of Object.entries(expected)) {
      const state = thawed();
      const index = indexOf(state, tileId);
      const tile = state.board[index];
      if (!tile) throw new Error(tileId);
      tile.frost = 'frozen';
      const xpBefore = state.team.map((u) => u.xp);
      const { state: after, events } = landWith(state, 0, index, 0);
      expect(shatterKind(content, tileId)).toBe(dust);
      expect(eventsOf(events, 'TileShattered')).toEqual([{ type: 'TileShattered', index, dust, amount: rule.shatterDust }]);
      expect(dustOf(after)[dust]).toBe(rule.shatterDust);
      expect(tileGold(events)).toBe(0);
      expect(eventsOf(events, 'UnitRecruited')).toEqual([]);
      expect(after.team.slice(0, xpBefore.length).map((u) => u.xp)).toEqual(xpBefore);
      expect(eventsOf(events, 'ItemDropped').filter((e) => e.source === 'tile' || e.source === 'combo')).toEqual([]);
      expect(after.board[index]?.frost).toBe('molten');
    }
  });

  it('a frozen risk tile is skipped safely', () => {
    const state = thawed();
    const index = indexOf(state, 'risk_trap');
    state.position = index - 3;
    const trap = state.board[index];
    if (trap) trap.frost = 'frozen';
    const { events } = landWith(state, index - 3, 3);
    expect(eventsOf(events, 'TeamDamaged')).toEqual([]);
    expect(eventsOf(events, 'TileShattered')).toHaveLength(1);
  });

  it('a molten tile pays twice (gifts and drops), burns the front unit without killing, then turns plain', () => {
    const plain = landWith(thawed(), 0, indexOf(thawed(), 'gold_mine'), 0);
    const state = thawed();
    const index = indexOf(state, 'gold_mine');
    const tile = state.board[index];
    if (tile) tile.frost = 'molten';
    const front = formation(content, state)[0];
    if (!front) throw new Error('no front unit');
    const { state: after, events } = landWith(state, 0, index, 0);
    expect(tileGold(events)).toBe(tileGold(plain.events) * rule.moltenMultiplier);
    const drops = (evs: GameEvent[]): number => eventsOf(evs, 'ItemDropped').filter((e) => e.tileIndex === index).length;
    expect(drops(plain.events)).toBe(1);
    expect(drops(events)).toBe(rule.moltenMultiplier);
    expect(eventsOf(events, 'TileMoltenUsed')).toEqual([{ type: 'TileMoltenUsed', index, multiplier: rule.moltenMultiplier }]);
    expect(eventsOf(events, 'BoardBurn')[0]).toEqual({ type: 'BoardBurn', source: 'molten', amounts: [{ uid: front.uid, amount: Math.round((maxHp(content, state, front) * rule.moltenBurnPct) / 100) }] });
    expect(after.board[index]?.frost).toBeUndefined();
  });

  it('board burns never kill and stop at the per-lap cap', () => {
    const state = thawed();
    const unit = state.team[0];
    if (!unit) throw new Error('no unit');
    const max = maxHp(content, state, unit);
    const events: GameEvent[] = [];
    for (let i = 0; i < 4; i++) boardBurn(content, state, [unit], rule.moltenBurnPct + 3, 'molten', events);
    const taken = eventsOf(events, 'BoardBurn').flatMap((e) => e.amounts).reduce((sum, a) => sum + a.amount, 0);
    expect(taken).toBeLessThanOrEqual(Math.round((max * rule.boardBurnCapPct) / 100) + 1);
    expect(state.frostcrust?.burned[unit.uid]).toBe(rule.boardBurnCapPct);
    unit.hp = 1;
    state.frostcrust = { burned: {}, moltenAtGate: 0 };
    boardBurn(content, state, [unit], rule.moltenBurnPct, 'molten', events);
    expect(unit.hp).toBe(1);
  });

  it('unused molten tiles are counted when the gate fight starts, then fade as the next lap begins', () => {
    const state = thawed();
    const molten = [2, 5, 7];
    for (const i of molten) {
      const tile = state.board[i];
      if (tile) tile.frost = 'molten';
    }
    countMoltenAtGate(content, state);
    expect(moltenAtGate(state)).toBe(molten.length);
    const events: GameEvent[] = [];
    startLapFrost(content, state, createRng(state.rng), events);
    expect(eventsOf(events, 'TilesFrozen')[0]?.faded).toEqual(molten);
    expect(state.board.some((tile) => tile.frost === 'molten')).toBe(false);
    expect(moltenAtGate(state)).toBe(0);
  });
});

describe('frostcrust: new tiles', () => {
  const anvil = content.tiles.anvil?.effect;
  const vent = content.tiles.slag_vent?.effect;
  if (anvil?.kind !== 'anvil' || vent?.kind !== 'slag_vent') throw new Error('anvil and slag_vent tiles are needed');
  const cost = anvil.values[0] ?? 0;

  /** A thawed run whose first unit wears a common weapon and an advanced armor. */
  function geared(): RunState {
    const state = thawed();
    const unit = state.team[0];
    if (!unit) throw new Error('no unit');
    const rng = createRng(5);
    unit.equipment.weapon = { ...rollItem(content, state, rng, 'advanced', 'weapon') };
    unit.equipment.armor = { ...rollItem(content, state, rng, 'common', 'armor') };
    return state;
  }

  it('anvil: spends the cost from the largest pile that has it and raises the lowest-rarity worn item', () => {
    const state = geared();
    state.dust = { iron: cost, hide: cost + 3, gem: 0 };
    const events: GameEvent[] = [];
    strikeAnvil(content, state, createRng(1), cost, events);
    expect(state.dust).toEqual({ iron: cost, hide: 3, gem: 0 });
    const up = eventsOf(events, 'ItemUpgraded')[0];
    expect(up?.before.slot).toBe('armor');
    expect(up?.after.rarity).toBe('advanced');
    expect(state.team[0]?.equipment.armor?.rarity).toBe('advanced');
  });

  it('anvil: does nothing without enough dust in one pile', () => {
    const state = geared();
    state.dust = { iron: cost - 1, hide: cost - 1, gem: cost - 1 };
    const events: GameEvent[] = [];
    strikeAnvil(content, state, createRng(1), cost, events);
    expect(events).toEqual([]);
    expect(state.dust).toEqual({ iron: cost - 1, hide: cost - 1, gem: cost - 1 });
  });

  it('anvil: a molten anvil costs moltenCost instead of striking twice', () => {
    const state = geared();
    const index = indexOf(state, 'anvil');
    const tile = state.board[index];
    if (tile) tile.frost = 'molten';
    state.dust = { iron: 0, hide: 0, gem: anvil.moltenCost };
    const { state: after, events } = landWith(state, index - 4, 4);
    expect(eventsOf(events, 'ItemUpgraded').filter((e) => e.spent === anvil.moltenCost)).toHaveLength(1);
    expect(dustOf(after).gem).toBe(0);
  });

  it('slag vent: a win gives its dust of one kind, a loss burns every unit (never lethally)', () => {
    const win = thawed();
    const winEvents: GameEvent[] = [];
    ventSlag(content, win, createRng(1), 1, vent.values[0] ?? 0, vent.burnPct, winEvents);
    expect(eventsOf(winEvents, 'DustGained')[0]?.amount).toBe(vent.values[0]);
    const lose = thawed();
    for (const unit of lose.team) unit.hp = 2;
    const loseEvents: GameEvent[] = [];
    ventSlag(content, lose, createRng(1), 0, vent.values[0] ?? 0, vent.burnPct, loseEvents);
    expect(eventsOf(loseEvents, 'SlagVentResolved')).toEqual([{ type: 'SlagVentResolved', won: false }]);
    expect(lose.team.every((unit) => unit.hp === 1)).toBe(true);
  });

  it('slag vent: frozen, it is just the shatter dust', () => {
    const state = thawed();
    const index = indexOf(state, 'slag_vent');
    const tile = state.board[index];
    if (tile) tile.frost = 'frozen';
    const { events } = landWith(state, 0, index);
    expect(eventsOf(events, 'SlagVentResolved')).toEqual([]);
    expect(eventsOf(events, 'TileShattered')).toHaveLength(1);
  });
});

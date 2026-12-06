import { describe, expect, it } from 'vitest';
import { RARITIES, type Rarity } from '../../src/data/gameSchema';
import { applyAction } from '../../src/sim/apply';
import { omenRarity, rarityForOmen } from '../../src/sim/rarity';
import { gainUnitXp, maxHp, raiseRarity, tierStats, unitAtk } from '../../src/sim/team';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, play, start } from './helpers';

/** Index of the first tile on the board that recruits `unitId`. */
function recruitIndex(state: RunState, unitId: string): number {
  const index = state.board.findIndex((tile) => {
    const effect = content.tiles[tile.tileId]?.effect;
    return effect?.kind === 'recruit' && effect.unit === unitId;
  });
  if (index < 0) throw new Error('board has no recruit tile');
  return index;
}

/** Rolls, plants a chosen omen, then walks onto `index` with a force die. */
function landWithOmen(state: RunState, index: number, omen: number): { state: RunState; events: GameEvent[] } {
  const rolled = applyAction(content, state, { type: 'roll' }).state;
  const steps = (index - rolled.position + rolled.board.length) % rolled.board.length;
  return play({ ...rolled, omen, forceDice: rolled.forceDice + 1 }, [{ type: 'forceDie', face: steps }]);
}

function omensOf(seed: number, rolls: number): number[] {
  const omens: number[] = [];
  let state = start(seed);
  for (let i = 0; i < rolls; i++) {
    state = applyAction(content, state, { type: 'roll' }).state;
    omens.push(state.omen);
    state = { ...state, phase: 'roll' };
  }
  return omens;
}

const rank = (rarity: Rarity): number => RARITIES.indexOf(rarity);

describe('unit rarity and the omen', () => {
  it('starts every unit common without spending an omen', () => {
    const state = start(3);
    expect(state.team.every((unit) => unit.rarity === 'common')).toBe(true);
    expect(state.omen).toBe(0);
  });

  it('draws the same omen sequence from the same seed, always in [0, 1)', () => {
    const a = omensOf(11, 20);
    expect(omensOf(11, 20)).toEqual(a);
    expect(a.every((omen) => omen >= 0 && omen < 1)).toBe(true);
    expect(new Set(a).size).toBeGreaterThan(1);
  });

  it('draws a new omen on a reroll', () => {
    const rolled = applyAction(content, start(5), { type: 'roll' }).state;
    const rerolled = applyAction(content, rolled, { type: 'reroll' }).state;
    expect(rerolled.omen).not.toBe(rolled.omen);
  });

  it('keeps the omen when a force die picks the face', () => {
    const rolled = applyAction(content, start(5), { type: 'roll' }).state;
    const forced = applyAction(content, rolled, { type: 'forceDie', face: 2 }).state;
    expect(forced.omen).toBe(rolled.omen);
  });

  it('maps the omen through the weight table of the tile star level', () => {
    const weights = content.rules.rarity.weightsByStars[0];
    if (!weights) throw new Error('no 1-star weights');
    const total = RARITIES.reduce((sum, rarity) => sum + weights[rarity], 0);
    expect(rarityForOmen(content, 1, 0)).toBe('common');
    expect(rarityForOmen(content, 1, (weights.common + weights.advanced / 2) / total)).toBe('advanced');
    expect(rarityForOmen(content, 1, 0.999999)).toBe('legendary');
  });

  it('returns null for a tile that does not recruit a unit', () => {
    const state = start(2);
    const other = state.board.findIndex((tile) => content.tiles[tile.tileId]?.effect.kind !== 'recruit');
    expect(omenRarity(content, state, other)).toBeNull();
  });

  it('gives exactly the rarity the helper promised, to the unit that took the tile', () => {
    const base = start(7);
    // Only a warrior on the team, so the knight tile always brings in a fresh recruit.
    const solo = { ...base, team: base.team.filter((u) => u.unitId === 'warrior') };
    const index = recruitIndex(solo, 'knight');
    for (const omen of [0, 0.85, 0.97, 0.999]) {
      const expected = omenRarity(content, { ...solo, omen }, index);
      if (!expected) throw new Error('recruit tile gave no rarity');
      const { state, events } = landWithOmen(solo, index, omen);
      const recruited = eventsOf(events, 'UnitRecruited')[0];
      if (!recruited) throw new Error('nobody took the tile');
      const unit = state.team.find((u) => u.uid === recruited.uid);
      expect(unit?.rarity).toBe(expected);
      const ups = eventsOf(events, 'UnitRarityUp');
      expect(ups).toEqual(expected === 'common' ? [] : [{ type: 'UnitRarityUp', uid: recruited.uid, rarity: expected, awakened: false }]);
    }
    expect(new Set([0, 0.85, 0.97, 0.999].map((omen) => omenRarity(content, { ...solo, omen }, index))).size).toBeGreaterThan(2);
  });

  it('never lowers a rarity', () => {
    const base = start(7);
    const index = recruitIndex(base, 'warrior');
    const unit = base.team.find((u) => u.unitId === 'warrior');
    if (!unit) throw new Error('no starting warrior');
    const raised = { ...base, team: base.team.map((u) => (u.uid === unit.uid ? { ...u, rarity: 'rare' as const } : u)) };
    const { state, events } = landWithOmen(raised, index, 0);
    expect(state.team.find((u) => u.uid === unit.uid)?.rarity).toBe('rare');
    expect(eventsOf(events, 'UnitRarityUp')).toHaveLength(0);
  });

  it('gives nothing when nobody can take the tile', () => {
    const state = structuredClone(start(4));
    const events: GameEvent[] = [];
    const maxTier = content.rules.unitXpForTier.length;
    state.team = Array.from({ length: content.rules.teamMax }, (_, i) => ({ uid: 100 + i, unitId: 'warrior', xp: 99, tier: maxTier, hp: 10, shield: 0, poison: 0, rarity: 'common' as const, charge: 0, taunt: 0 }));
    expect(gainUnitXp(content, state, 'warrior', 1, events)).toBeNull();
  });

  it('raises max HP and attack by the rarity bonus, and a living unit gains the new HP', () => {
    const state = structuredClone(start(1));
    const unit = state.team[0];
    if (!unit) throw new Error('no starting unit');
    unit.hp -= 3;
    const hpBefore = maxHp(content, state, unit);
    const events: GameEvent[] = [];
    raiseRarity(content, state, unit, 'legendary', events);
    const bonus = content.rules.rarity.bonus.legendary;
    expect(maxHp(content, state, unit)).toBe(Math.round(tierStats(content, unit).hp * (1 + bonus.hpPct / 100)));
    expect(unitAtk(content, unit)).toBeCloseTo(tierStats(content, unit).atk * (1 + bonus.atkPct / 100));
    expect(unit.hp).toBe(maxHp(content, state, unit) - 3);
    expect(maxHp(content, state, unit)).toBeGreaterThan(hpBefore);
    expect(eventsOf(events, 'UnitRarityUp')).toEqual([{ type: 'UnitRarityUp', uid: unit.uid, rarity: 'legendary', awakened: false }]);
    expect(rank('legendary')).toBe(RARITIES.indexOf(content.rules.rarity.awaken.from));
  });
});

describe('awakening', () => {
  it('lifts a legendary unit to mythic when a legendary omen meets it, and only then', () => {
    const state = structuredClone(start());
    const unit = state.team[0];
    if (!unit) throw new Error('no starting unit');
    const events: GameEvent[] = [];
    raiseRarity(content, state, unit, 'legendary', events);
    expect(unit.rarity).toBe('legendary');
    raiseRarity(content, state, unit, 'rare', events);
    expect(unit.rarity).toBe('legendary');
    const hp = unit.hp;
    raiseRarity(content, state, unit, 'legendary', events);
    expect(unit.rarity).toBe('mythic');
    expect(unit.hp).toBeGreaterThan(hp);
    expect(eventsOf(events, 'UnitRarityUp').map((event) => event.awakened)).toEqual([false, true]);
  });

  it('is never rolled directly', () => {
    for (const weights of content.rules.rarity.weightsByStars) expect(weights.mythic).toBe(0);
  });
});

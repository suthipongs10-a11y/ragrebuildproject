import { describe, expect, it } from 'vitest';
import { gainUnitXp, maxHp } from '../../src/sim/team';
import type { GameEvent } from '../../src/sim/types';
import { content, eventsOf, start } from './helpers';

describe('a fallen unit and its own tile', () => {
  it('stands back up with part of its health when its class gains XP', () => {
    const state = structuredClone(start());
    const unit = state.team[0];
    if (!unit) throw new Error('no starting unit');
    unit.hp = 0;
    unit.poison = 2;
    const events: GameEvent[] = [];
    gainUnitXp(content, state, unit.unitId, 1, events);
    expect(unit.hp).toBe(Math.round(maxHp(content, state, unit) * content.rules.tileReviveShare));
    expect(unit.poison).toBe(0);
    expect(eventsOf(events, 'UnitRevived')).toEqual([{ type: 'UnitRevived', uid: unit.uid, hp: unit.hp }]);
    expect(state.team.filter((other) => other.unitId === unit.unitId)).toHaveLength(1);
  });

  it('revives a fallen unit at max tier instead of recruiting another', () => {
    const state = structuredClone(start());
    const unit = state.team[0];
    if (!unit) throw new Error('no starting unit');
    unit.tier = content.rules.unitXpForTier.length;
    unit.hp = 0;
    const size = state.team.length;
    gainUnitXp(content, state, unit.unitId, 2, []);
    expect(unit.hp).toBeGreaterThan(0);
    expect(state.team).toHaveLength(size);
  });

  it('leaves living units alone', () => {
    const state = structuredClone(start());
    const events: GameEvent[] = [];
    const unit = state.team[0];
    if (!unit) throw new Error('no starting unit');
    gainUnitXp(content, state, unit.unitId, 1, events);
    expect(eventsOf(events, 'UnitRevived')).toHaveLength(0);
  });
});

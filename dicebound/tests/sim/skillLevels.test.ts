import { describe, expect, it } from 'vitest';
import { legalActions } from '../../src/sim/apply';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { content, contentWith, eventsOf, forceMove, noPaths, PATHS_OFF, play, start } from './helpers';
import { RAW_CONTENT } from '../../src/data/content';

const WARRIOR_TILE = 1;
const BAZAAR_TILE = 14;
const { maxLevel } = content.rules.skills;
const maxTier = content.rules.unitXpForTier.length;

const dummy: EnemyState = { uid: 900, monsterId: 'sand_wolf', hp: 9999, maxHp: 9999, atk: 0, armor: 0, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0 };
const calm = (state: RunState): RunState => ({ ...state, enemies: [dummy] });
/** The starting warrior alone (the captain also brings a knight). */
const warriorOnly = (state: RunState): RunState => ({ ...state, team: state.team.filter((u) => u.unitId === 'warrior') });

const veteran = (uid: number, unitId: string, tier = maxTier): UnitState => ({ uid, unitId, xp: tier === maxTier ? 99 : 0, tier, hp: 50, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null } });
/** A full team in which every warrior is at its top tier: a warrior tile has nobody to give itself to. */
const fullTeam = (): UnitState[] => [veteran(1, 'warrior'), veteran(2, 'warrior'), veteran(3, 'knight'), veteran(4, 'knight'), veteran(5, 'archer'), veteran(6, 'mage')];

const levelUps = (events: GameEvent[]) => eventsOf(events, 'SkillLevelUp');
/** Paths off: a level that makes a path due would stop the move at a path choice (pathChoice.test covers that). */
const plain = noPaths();

describe('skill levels', () => {
  it('every class starts the run at level 1', () => {
    const levels = start().skillLevels;
    for (const unit of Object.values(content.units)) expect(levels[unit.id]).toBe(1);
  });

  it('a recruit tile nobody can take raises that class skill instead', () => {
    const base = calm({ ...start(), team: fullTeam(), position: WARRIOR_TILE - 1 });
    const { state, events } = forceMove(base, 1);
    expect(levelUps(events)).toEqual([{ type: 'SkillLevelUp', unitId: 'warrior', level: 2, source: 'recruit_tile' }]);
    expect(state.skillLevels.warrior).toBe(2);
  });

  it('a recruit tile someone takes does not raise the skill', () => {
    const base = calm({ ...start(), position: WARRIOR_TILE - 1 });
    expect(levelUps(forceMove(base, 1).events)).toHaveLength(0);
  });

  it('stops at the top level', () => {
    const base = calm({ ...start(), team: fullTeam(), position: WARRIOR_TILE - 1 });
    const { state, events } = forceMove({ ...base, skillLevels: { ...base.skillLevels, warrior: maxLevel } }, 1, plain);
    expect(levelUps(events)).toHaveLength(0);
    expect(state.skillLevels.warrior).toBe(maxLevel);
  });

  it('a triple raises the skill of a class on the team that is not maxed yet', () => {
    const base = warriorOnly(calm(start()));
    // Only the warrior is on the team: the triple has exactly one class to pick.
    const { state, events } = forceMove({ ...base, rollHistory: [2, 2] }, 2);
    expect(eventsOf(events, 'RollCombo')[0]?.kind).toBe('triple');
    expect(levelUps(events)).toEqual([{ type: 'SkillLevelUp', unitId: 'warrior', level: 2, source: 'triple' }]);
    expect(state.skillLevels.warrior).toBe(2);
  });

  it('a triple picks among the classes present with the seeded rng, skipping maxed ones', () => {
    const team = [veteran(1, 'warrior', 1), veteran(2, 'knight', 1), veteran(3, 'archer', 1)];
    const picked = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      const base = calm({ ...start(seed), team, rollHistory: [2, 2] });
      const maxed = { ...base, skillLevels: { ...base.skillLevels, knight: maxLevel } };
      const up = levelUps(forceMove(maxed, 2, plain).events)[0];
      if (up) picked.add(up.unitId);
      // Same seed, same pick.
      expect(levelUps(forceMove(maxed, 2, plain).events)[0]?.unitId).toBe(up?.unitId);
    }
    expect(picked).toEqual(new Set(['warrior', 'archer']));
  });
});

describe('skill scroll', () => {
  const scrollOnly = contentWith({ ...PATHS_OFF, shop: (RAW_CONTENT.shop as Array<{ id: string }>).filter((item) => item.id === 'skill_scroll') });

  it('the bazaar sells a scroll for a class on the team, and buying it raises that skill', () => {
    const base = warriorOnly(calm({ ...start(), gold: 500, position: BAZAAR_TILE - 1 }));
    const landed = forceMove(base, 1, scrollOnly);
    const offer = landed.state.shop[0];
    expect(offer).toMatchObject({ itemId: 'skill_scroll', unitId: 'warrior' });
    expect(offer?.cost).toBeGreaterThan(0);
    const bought = play(landed.state, [{ type: 'buy', index: 0 }], scrollOnly);
    expect(levelUps(bought.events)).toEqual([{ type: 'SkillLevelUp', unitId: 'warrior', level: 2, source: 'shop' }]);
    expect(bought.state.skillLevels.warrior).toBe(2);
  });

  it('is not offered when every class on the team is maxed', () => {
    const base = warriorOnly(calm({ ...start(), gold: 500, position: BAZAAR_TILE - 1 }));
    const maxed = { ...base, skillLevels: { ...base.skillLevels, warrior: maxLevel } };
    const landed = forceMove(maxed, 1, scrollOnly).state;
    expect(landed.shop).toEqual([]);
    expect(legalActions(scrollOnly, landed)).not.toContainEqual({ type: 'buy', index: 0 });
  });
});

import { describe, expect, it } from 'vitest';
import { playRound } from '../../src/sim/battle';
import { createRng } from '../../src/sim/rng';
import { maxHp } from '../../src/sim/team';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { content, eventsOf, forceMove, start } from './helpers';

const GOLD_TILE = 2;

function enemy(uid: number, monsterId: string, over: Partial<EnemyState> = {}): EnemyState {
  const def = content.monsters[monsterId];
  if (!def) throw new Error(monsterId);
  return { uid, monsterId, hp: def.hp, maxHp: def.hp, atk: def.atk, armor: def.armor, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0, ...over };
}

function arena(unitIds: string[], enemies: EnemyState[]): RunState {
  const state = structuredClone(start());
  state.team = unitIds.map((unitId, i): UnitState => ({ uid: i + 1, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null } }));
  for (const unit of state.team) unit.hp = maxHp(content, state, unit);
  state.enemies = enemies;
  state.nextUid = 100;
  return state;
}

function round(state: RunState): GameEvent[] {
  const events: GameEvent[] = [];
  playRound(content, state, 1, events, createRng(state.rng));
  return events;
}

describe('monster abilities', () => {
  it('poison bites at the end of each round and fades by one', () => {
    const state = arena(['knight'], [enemy(10, 'poison_toad', { hp: 9999, atk: 0 })]);
    const first = round(state);
    // The toad adds 2 stacks, the tick deals 2 and leaves 1.
    expect(eventsOf(first, 'PoisonTick')[0]?.damage).toBe(2);
    expect(state.team[0]?.poison).toBe(1);
  });

  it('a heal washes poison out', () => {
    const base = start();
    const sick: RunState = { ...base, position: 5, team: base.team.map((u) => ({ ...u, poison: 5, hp: 10 })), enemies: [enemy(10, 'sand_wolf', { hp: 9999, atk: 0 })] };
    // One step from the forge is the campfire.
    const { state } = forceMove(sick, 1);
    expect(state.team.every((u) => u.poison === 0)).toBe(true);
  });

  it('a slime splits in two when it dies', () => {
    const state = arena(['warrior'], [enemy(10, 'slime', { hp: 1 })]);
    const events = round(state);
    expect(eventsOf(events, 'MonsterSummoned').map((e) => e.enemy.monsterId)).toEqual(['slime_small', 'slime_small']);
    expect(state.enemies.filter((e) => e.hp > 0)).toHaveLength(2);
  });

  it('a bomb demon hurts the whole team when it dies', () => {
    const state = arena(['warrior', 'archer'], [enemy(10, 'bomb_demon', { hp: 1 })]);
    const events = round(state);
    expect(eventsOf(events, 'MonsterExploded')).toHaveLength(1);
    expect(eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'enemy' && e.area).map((e) => e.target)).toEqual([1, 2]);
  });

  it('a shaman heals its hurt ally instead of attacking', () => {
    const state = arena(['cleric'], [enemy(10, 'bog_zombie', { hp: 50, atk: 0 }), enemy(11, 'mushroom_shaman', { hp: 9999 })]);
    const healed = eventsOf(round(state), 'EnemyHealed')[0];
    expect(healed).toMatchObject({ source: 11, target: 10, amount: 14 });
  });

  it('a necromancer raises helpers, but only up to its limit', () => {
    const state = arena(['knight'], [enemy(10, 'necromancer', { hp: 99999, atk: 0 })]);
    let summons = 0;
    for (let i = 0; i < 12; i++) summons += eventsOf(round(state), 'MonsterSummoned').length;
    // Minions deal no damage back here, so none die and the cap of 2 holds.
    expect(summons).toBe(2);
  });

  it('an elite captain enrages below half health', () => {
    const state = arena(['warrior'], [enemy(10, 'dark_captain', { hp: 245, maxHp: 480, atk: 0 })]);
    const events = round(state);
    expect(eventsOf(events, 'EnemyEnraged')).toHaveLength(1);
    expect(state.enemies[0]?.enraged).toBe(true);
  });

  it('the fight never puts more enemies on the field than the rules allow', () => {
    const many = Array.from({ length: content.rules.maxEnemies }, (_, i) => enemy(10 + i, 'slime', { hp: i === 0 ? 1 : 9999, atk: 0 }));
    const state = arena(['warrior'], many);
    round(state);
    expect(state.enemies.filter((e) => e.hp > 0).length).toBeLessThanOrEqual(content.rules.maxEnemies);
  });
});

describe('acts and hazards', () => {
  it('has ten laps across three acts and a finale, each boss lap ending an act', () => {
    expect(content.laps).toHaveLength(10);
    expect(content.laps.filter((lap) => lap.gate.kind === 'boss').map((lap) => lap.lap)).toEqual([3, 6, 9, 10]);
    expect(content.laps.map((lap) => lap.enemyScale)).toEqual([0.7, 0.85, 1, 0.75, 0.9, 1.05, 0.8, 0.95, 1.1, 1.2]);
  });

  it('lays hazards when a lap that has them begins, never on the gate', () => {
    const base = start();
    const strong: RunState = { ...base, lap: 3, position: base.board.length - 1, team: [{ uid: 1, unitId: 'warrior', xp: 7, tier: 3, hp: 99999, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null } }] };
    const { state, events } = forceMove(strong, GOLD_TILE);
    const placed = eventsOf(events, 'HazardsPlaced')[0];
    expect(placed?.kind).toBe('swamp');
    expect(placed?.indices).toHaveLength(2);
    expect(state.board[0]?.hazard).toBeNull();
    expect(state.board.filter((tile) => tile.hazard === 'swamp')).toHaveLength(2);
  });

  it('a bog poisons whoever lands on it, once', () => {
    const base = start();
    const board = base.board.map((tile, i) => (i === GOLD_TILE ? { ...tile, hazard: 'swamp' } : tile));
    const { state, events } = forceMove({ ...base, board, enemies: [enemy(10, 'sand_wolf', { hp: 9999, atk: 0 })] }, GOLD_TILE);
    expect(eventsOf(events, 'HazardTriggered')).toEqual([{ type: 'HazardTriggered', index: GOLD_TILE, kind: 'swamp' }]);
    expect(eventsOf(events, 'PoisonApplied').length).toBeGreaterThan(0);
    expect(state.board[GOLD_TILE]?.hazard).toBeNull();
    // The bog does not block the tile: the gold still arrives.
    expect(eventsOf(events, 'GoldChanged').some((e) => e.reason === 'tile')).toBe(true);
  });

  it('a curse blocks the tile underneath', () => {
    const base = start();
    const board = base.board.map((tile, i) => (i === GOLD_TILE ? { ...tile, hazard: 'curse' } : tile));
    const { events } = forceMove({ ...base, board, enemies: [enemy(10, 'sand_wolf', { hp: 9999, atk: 0 })] }, GOLD_TILE);
    expect(eventsOf(events, 'GoldChanged').some((e) => e.reason === 'tile')).toBe(false);
  });
});

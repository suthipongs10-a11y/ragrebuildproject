import { describe, expect, it } from 'vitest';
import type { MechanicsDef } from '../../src/data/gameSchema';
import { endOfRound } from '../../src/sim/mechanics';
import { reachTurn } from '../../src/sim/reachMechanics';
import { createRng } from '../../src/sim/rng';
import { castEnemyEffects } from '../../src/sim/skills';
import { enemyAttack, hitEnemy, hitUnit, targetableEnemies, teamAttack } from '../../src/sim/strike';
import { formation, maxHp } from '../../src/sim/team';
import { freshTide } from '../../src/sim/tide';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';

const TEAM = ['knight', 'warrior', 'archer', 'mage'];
const TOUGH = 1_000_000;
const FLOOD_STEP = 3;

function mechanics(id: string): MechanicsDef {
  const m = content.monsters[id]?.mechanics;
  if (!m) throw new Error(`${id} has no mechanics`);
  return m;
}
function move(id: string, moveId: string) {
  const found = mechanics(id).periodic?.find((p) => p.id === moveId);
  if (!found) throw new Error(`${id} has no move ${moveId}`);
  return found;
}
function unitAt(state: RunState, index: number): UnitState {
  const unit = state.team[index];
  if (!unit) throw new Error(`no unit ${index}`);
  return unit;
}

/** An arena on The Ebbing Reach (its crowd-control cap and tide apply); `flood`: the fight is fought at flood. */
function reach(monsters: string[], flood = false, idle = true): RunState {
  const state = arena('normal', TEAM, monsters);
  state.map = 'ebbing_reach';
  state.tide = { ...freshTide(), step: flood ? FLOOD_STEP : 0 };
  if (idle) {
    for (const unit of state.team) unit.hp = 9999;
    for (const enemy of state.enemies) enemy.hp = enemy.maxHp = TOUGH;
  }
  return state;
}

/** Rounds with the team's hits taken off the board (enemies healed back before each round). */
function enemyRounds(state: RunState, count: number, from = 1): GameEvent[] {
  const events: GameEvent[] = [];
  for (let r = from; r < from + count; r++) {
    for (const e of state.enemies) e.hp = e.hp > 0 ? e.maxHp : 0;
    events.push(...round(state, r));
  }
  return events;
}

const dealt = (evs: GameEvent[]): number => eventsOf(evs, 'UnitAttacked')[0]?.damage ?? 0;
function hit(state: RunState, target: EnemyState, raw: number, skill = false): GameEvent[] {
  const events: GameEvent[] = [];
  hitEnemy(content, state, unitAt(state, 1), target, raw, false, events, createRng(1), skill);
  return events;
}
function cast(state: RunState, caster: EnemyState, monsterId: string, moveId: string): GameEvent[] {
  const events: GameEvent[] = [];
  castEnemyEffects(content, state, caster, moveId, move(monsterId, moveId).effects, events);
  return events;
}

describe('Ebbing Reach monsters', () => {
  it('brine_crab: its shell softens the first plain hit of a round; skills pass through and leave it', () => {
    const pct = mechanics('brine_crab').shell?.pct ?? 0;
    const state = reach(['brine_crab']);
    const crab = enemyOf(state);
    const raw = 100 + crab.armor;
    expect(dealt(hit(state, crab, raw, true))).toBe(100);
    expect(dealt(hit(state, crab, raw))).toBe(Math.round(100 * (1 - pct / 100)));
    expect(dealt(hit(state, crab, raw))).toBe(100);
    endOfRound(content, state, []);
    expect(dealt(hit(state, crab, raw))).toBe(Math.round(100 * (1 - pct / 100)));
  });

  it('lantern_eel: every 2nd round marks the hardest hitter, who then takes more from every hit', () => {
    const lure = move('lantern_eel', 'lure_mark').effects[0];
    if (lure?.kind !== 'mark') throw new Error('lure_mark is a mark');
    const state = reach(['lantern_eel']);
    const events = enemyRounds(state, 2);
    const strongest = [...state.team].sort((a, b) => teamAttack(content, state, b) - teamAttack(content, state, a))[0];
    expect(eventsOf(events, 'UnitMarked').map((e) => [e.uid, e.pct])).toEqual([[strongest?.uid, lure.pct]]);

    const plain = arena('normal', TEAM, ['brine_crab']);
    const unit = unitAt(plain, 0);
    const strike = (): number => {
      const evs: GameEvent[] = [];
      hitUnit(content, plain, enemyOf(plain), unit, 200, false, evs);
      return evs.length ? dealt(evs) : 0;
    };
    unit.hp = 9999;
    const before = strike();
    unit.mark = { pct: lure.pct, rounds: 2 };
    expect(Math.abs(strike() - before * (1 + lure.pct / 100))).toBeLessThanOrEqual(1);
  });

  it('kelp_strangler: every 3rd round entangles the rearmost unit (a full chill for a round)', () => {
    const state = reach(['kelp_strangler']);
    const events = enemyRounds(state, 3);
    const line = formation(content, state);
    expect(eventsOf(events, 'UnitChilled').map((e) => [e.uid, e.pct])).toEqual([[line[line.length - 1]?.uid, 100]]);
  });

  it('siphon_mussel: heals the weakest monster by a share of its max HP', () => {
    const state = arena('normal', TEAM, ['siphon_mussel', 'brine_crab']);
    const crab = enemyOf(state, 1);
    const heal = move('siphon_mussel', 'siphon').effects[0];
    if (heal?.kind !== 'heal') throw new Error('siphon is a heal');
    crab.hp = 10;
    cast(state, enemyOf(state), 'siphon_mussel', 'siphon');
    expect(crab.hp).toBe(10 + Math.round((crab.maxHp * heal.maxHpPct) / 100));
  });

  it('conch_priest: surges every monster; harder when the fight began at flood; refreshed, not stacked', () => {
    const surge = move('conch_priest', 'surge_call').effects[0];
    if (surge?.kind !== 'surge') throw new Error('surge_call is a surge');
    const pctAt = (flood: boolean): number[] => {
      const state = reach(['conch_priest', 'brine_crab'], flood);
      return eventsOf(enemyRounds(state, 4), 'EnemySurged').map((e) => e.pct);
    };
    expect(pctAt(false)).toEqual([surge.atkPct, surge.atkPct]);
    expect(pctAt(true)).toEqual([surge.floodAtkPct, surge.floodAtkPct]);

    const state = reach(['conch_priest', 'brine_crab'], false, false);
    const crab = enemyOf(state, 1);
    const base = enemyAttack(content, state, crab);
    cast(state, enemyOf(state), 'conch_priest', 'surge_call');
    cast(state, enemyOf(state), 'conch_priest', 'surge_call');
    expect(enemyAttack(content, state, crab)).toBeCloseTo(base * (1 + surge.atkPct / 100));
  });

  it('riptide_ray: every 3rd round swaps the front and back of the line', () => {
    const state = reach(['riptide_ray']);
    const before = formation(content, state).map((u) => u.uid);
    const events = enemyRounds(state, 3);
    const swapped = [before[before.length - 1], ...before.slice(1, -1), before[0]];
    expect(eventsOf(events, 'LineReordered').map((e) => e.order)).toEqual([swapped]);
    expect(formation(content, state).map((u) => u.uid)).toEqual(swapped);
  });
});

describe('crowd-control cap', () => {
  const twice = (state: RunState): GameEvent[] => {
    const caster = enemyOf(state);
    const last = formation(content, state).at(-1)?.uid;
    const events: GameEvent[] = [];
    castEnemyEffects(content, state, caster, 'test', [{ kind: 'mark', target: 'foe_last', pct: 30, rounds: 1 }], events);
    castEnemyEffects(content, state, caster, 'test', [{ kind: 'chill', target: 'foe_last', pct: 50, rounds: 1 }], events);
    expect([...eventsOf(events, 'UnitMarked'), ...eventsOf(events, 'UnitChilled'), ...eventsOf(events, 'CrowdControlResisted')].every((e) => e.uid === last)).toBe(true);
    return events;
  };

  it('on the Reach a unit takes one capped effect a round; the next round it can be hit again', () => {
    const state = reach(['lantern_eel']);
    const events = twice(state);
    expect(eventsOf(events, 'UnitMarked')).toHaveLength(1);
    expect(eventsOf(events, 'UnitChilled')).toHaveLength(0);
    expect(eventsOf(events, 'CrowdControlResisted').map((e) => e.kind)).toEqual(['chill']);
    endOfRound(content, state, []);
    const again: GameEvent[] = [];
    castEnemyEffects(content, state, enemyOf(state), 'test', [{ kind: 'chill', target: 'foe_last', pct: 50, rounds: 1 }], again);
    expect(eventsOf(again, 'UnitChilled')).toHaveLength(1);
  });

  it('other maps have no cap', () => {
    const events = twice(arena('normal', TEAM, ['lantern_eel']));
    expect(eventsOf(events, 'UnitMarked')).toHaveLength(1);
    expect(eventsOf(events, 'UnitChilled')).toHaveLength(1);
    expect(eventsOf(events, 'CrowdControlResisted')).toHaveLength(0);
  });
});

describe('Brinegrave', () => {
  it('broadside hits the three rearmost units every 3rd round', () => {
    const state = reach(['brinegrave']);
    const events = enemyRounds(state, 3);
    const castOf = eventsOf(events, 'SkillCast').find((e) => e.skillId === 'broadside');
    const line = formation(content, state).map((u) => u.uid);
    expect([...(castOf?.targets ?? [])].sort()).toEqual(line.slice(-3).sort());
  });

  it('gunners shelter it; below half HP it enters phase 2 and calls two gunners onto the deck', () => {
    const shelter = mechanics('brinegrave').shelter?.pct ?? 0;
    const state = reach(['brinegrave', 'barnacle_gunner'], false, false);
    const grave = enemyOf(state);
    const raw = 100 + grave.armor;
    expect(dealt(hit(state, grave, raw))).toBe(Math.round(100 * (1 - shelter / 100)));
    enemyOf(state, 1).hp = 0;
    expect(dealt(hit(state, grave, raw))).toBe(100);

    const events = hit(state, grave, grave.hp - Math.floor(grave.maxHp * 0.4) + grave.armor);
    expect(eventsOf(events, 'BossPhaseChanged').map((e) => e.monsterId)).toEqual(['brinegrave']);
    expect(state.enemies.filter((e) => e.hp > 0 && e.monsterId === 'barnacle_gunner')).toHaveLength(2);
  });
});

describe('the Hollow Bell', () => {
  const toll = (): NonNullable<MechanicsDef['toll']> => {
    const m = mechanics('hollow_bell').toll;
    if (!m) throw new Error('the bell tolls');
    return m;
  };

  it('rings the Great Toll every 4th turn (3rd when fought at flood), hitting every unit for a share of max HP', () => {
    for (const [flood, at] of [[false, toll().at], [true, toll().floodAt]] as const) {
      const state = reach(['hollow_bell'], flood);
      expect(eventsOf(enemyRounds(state, at - 1), 'GreatToll')).toHaveLength(0);
      const events = enemyRounds(state, 1, at);
      expect(eventsOf(events, 'GreatToll')).toHaveLength(1);
      expect(eventsOf(events, 'TollChanged').map((e) => [e.toll, e.max])).toEqual([[at, at], [0, at]]);
    }
  });

  it('shields absorb the Great Toll, and a stunned turn holds it back by one', () => {
    const state = reach(['hollow_bell']);
    const bell = enemyOf(state);
    bell.stunned = true;
    const events: GameEvent[] = [];
    for (let i = 0; i < toll().at; i++) {
      bell.age++;
      reachTurn(content, state, bell, events);
    }
    expect(eventsOf(events, 'GreatToll')).toHaveLength(0);
    expect(eventsOf(events, 'MonsterStunned')).toHaveLength(1);
    for (const unit of state.team) unit.shield = 9999;
    bell.age++;
    const rung: GameEvent[] = [];
    reachTurn(content, state, bell, rung);
    const hits = eventsOf(rung, 'UnitAttacked');
    expect(hits).toHaveLength(state.team.length);
    for (const h of hits) {
      const unit = state.team.find((u) => u.uid === h.target);
      expect([h.damage, h.absorbed]).toEqual([0, Math.round((maxHp(content, state, unit ?? unitAt(state, 0)) * toll().maxHpPct) / 100)]);
    }
  });

  it('undertow pulls the last unit to the front of the line', () => {
    const state = reach(['hollow_bell']);
    const before = formation(content, state).map((u) => u.uid);
    cast(state, enemyOf(state), 'hollow_bell', 'undertow');
    expect(formation(content, state).map((u) => u.uid)).toEqual([before[before.length - 1], ...before.slice(0, -1)]);
  });

  it('in phase 2 it dives (untargetable, healing), resurfaces stunned, and is exposed to more damage', () => {
    const dive = mechanics('hollow_bell').dive;
    if (!dive) throw new Error('the bell dives');
    const state = reach(['hollow_bell'], false, false);
    const bell = enemyOf(state);
    const phase = hit(state, bell, bell.hp - Math.floor(bell.maxHp * 0.3) + bell.armor);
    expect(eventsOf(phase, 'BossPhaseChanged')).toHaveLength(1);
    const raw = 100 + bell.armor;
    const normal = dealt(hit(state, bell, raw));

    bell.age = dive.every;
    const events: GameEvent[] = [];
    expect(reachTurn(content, state, bell, events)).toBe('dived');
    expect(eventsOf(events, 'MonsterDived')[0]?.healed).toBe(Math.round((bell.maxHp * dive.healPct) / 100));
    expect(targetableEnemies(state)).toHaveLength(0);

    bell.age++;
    const up: GameEvent[] = [];
    expect(reachTurn(content, state, bell, up)).toBe('lost');
    expect(up.map((e) => e.type)).toEqual(['MonsterSurfaced', 'MonsterStunned']);
    expect(targetableEnemies(state)).toHaveLength(1);
    expect(dealt(hit(state, bell, raw))).toBe(Math.round(normal * (1 + dive.exposedPct / 100)));
    endOfRound(content, state, []);
    expect(bell.exposed).toBeDefined();
    endOfRound(content, state, []);
    expect(bell.exposed).toBeUndefined();
  });
});

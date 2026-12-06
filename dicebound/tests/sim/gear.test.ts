import { describe, expect, it } from 'vitest';
import type { Rarity } from '../../src/data/gameSchema';
import type { ItemStat } from '../../src/data/itemSchema';
import { applyAction, IllegalActionError } from '../../src/sim/apply';
import { playRound } from '../../src/sim/battle';
import { createRng, type Rng } from '../../src/sim/rng';
import { unitStats } from '../../src/sim/stats';
import { maxHp } from '../../src/sim/team';
import type { EnemyState, Equipment, GameEvent, ItemInstance, RunState, UnitState } from '../../src/sim/types';
import { content, eventsOf, start } from './helpers';

const PERCENT = 100;
const NO_GEAR: Equipment = { weapon: null, armor: null, accessory: null };

function gear(baseId: string, stats: Partial<Record<ItemStat, number>>, rarity: Rarity = 'common', affix: string | null = null): ItemInstance {
  const base = content.itemBases[baseId];
  if (!base) throw new Error(baseId);
  return { id: 900, baseId, slot: base.slot, rarity, stats, affix };
}
const wearing = (...items: ItemInstance[]): Equipment => Object.fromEntries([...Object.entries(NO_GEAR), ...items.map((i) => [i.slot, i])]) as Equipment;

function dummy(uid: number, over: Partial<EnemyState> = {}): EnemyState {
  return { uid, monsterId: 'cactus_brute', hp: 99999, maxHp: 99999, atk: 0, armor: 0, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0, ...over };
}

function arena(units: Array<[string, Equipment]>, enemies: EnemyState[]): RunState {
  const state = structuredClone(start());
  state.team = units.map(([unitId, equipment], i): UnitState => ({ uid: i + 1, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment }));
  for (const unit of state.team) unit.hp = maxHp(content, state, unit);
  state.enemies = enemies;
  return state;
}

function rounds(state: RunState, count: number, rng: Rng = createRng(5)): GameEvent[] {
  const events: GameEvent[] = [];
  for (let round = 1; round <= count; round++) playRound(content, state, round, events, rng);
  return events;
}

const hitsBy = (events: GameEvent[], uid: number): Array<Extract<GameEvent, { type: 'UnitAttacked' }>> => eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'team' && e.source === uid);
const unitAt = (state: RunState, uid: number): UnitState => state.team.find((u) => u.uid === uid) as UnitState;
const tier1 = (unitId: string): { hp: number; atk: number; armor: number } => content.units[unitId]?.tiers[0] ?? { hp: 0, atk: 0, armor: 0 };

describe('effective stats in battle', () => {
  it('atk: raises every plain hit by its percent', () => {
    const plain = hitsBy(rounds(arena([['warrior', NO_GEAR]], [dummy(10)]), 1), 1)[0]?.damage;
    const armed = hitsBy(rounds(arena([['warrior', wearing(gear('sword', { atk: 50 }))]], [dummy(10)]), 1), 1)[0]?.damage;
    expect(plain).toBe(tier1('warrior').atk);
    expect(armed).toBe(Math.round(tier1('warrior').atk * 1.5));
  });

  it('hp: raises max HP by its percent', () => {
    const state = arena([['knight', wearing(gear('robe', { hp: 25 }))]], [dummy(10)]);
    expect(maxHp(content, state, unitAt(state, 1))).toBe(Math.round(tier1('knight').hp * 1.25));
  });

  it('def: shrugs off its percent of each enemy hit, after armor', () => {
    const atk = 21;
    const taken = (equipment: Equipment): number => {
      const hit = eventsOf(rounds(arena([['knight', equipment]], [dummy(10, { atk })]), 1), 'UnitAttacked').find((e) => e.side === 'enemy');
      return (hit?.damage ?? 0) + (hit?.absorbed ?? 0);
    };
    expect(taken(NO_GEAR)).toBe(atk - tier1('knight').armor);
    expect(taken(wearing(gear('plate', { def: 20 })))).toBe(Math.round((atk - tier1('knight').armor) * 0.8));
    expect(taken(wearing(gear('plate', { def: 500 })))).toBe(Math.round((atk - tier1('knight').armor) * (1 - (content.items.stats.def.max ?? 0) / 100)));
  });

  it('speed: a chance of a second plain action, capped; no speed never draws from the rng', () => {
    const fast = arena([['warrior', wearing(gear('leather', { speed: 500 }))]], [dummy(10)]);
    expect(unitStats(content, fast, unitAt(fast, 1)).speed).toBe(content.items.stats.speed.max);
    const events = rounds(fast, 40);
    const extra = eventsOf(events, 'ExtraAction').length;
    expect(extra).toBeGreaterThan(10);
    expect(extra).toBeLessThan(40);
    const rng = createRng(5);
    const before = rng.getState();
    expect(eventsOf(rounds(arena([['warrior', NO_GEAR]], [dummy(10)]), 3, rng), 'ExtraAction')).toEqual([]);
    expect(rng.getState()).toEqual(before);
  });

  it('magic: raises skill power', () => {
    const cast = (equipment: Equipment): number => {
      const state = arena([['warrior', equipment]], [dummy(10)]);
      unitAt(state, 1).charge = 99;
      return hitsBy(rounds(state, 1), 1)[0]?.damage ?? 0;
    };
    const effect = content.units.warrior?.skills[0]?.effects[0];
    if (effect?.kind !== 'damage') throw new Error('warrior skill A opens with damage');
    expect(cast(NO_GEAR)).toBe(Math.round((tier1('warrior').atk * effect.atkPct) / PERCENT));
    expect(cast(wearing(gear('amulet', { magic: 50 })))).toBe(Math.round((tier1('warrior').atk * effect.atkPct * 1.5) / PERCENT));
  });

  it('crit: some hits are critical, for the data multiplier', () => {
    const events = rounds(arena([['warrior', wearing(gear('ring', { crit: 50 }))]], [dummy(10)]), 30);
    const hits = hitsBy(events, 1).filter((e) => !e.area);
    const crits = hits.filter((e) => e.crit);
    expect(crits.length).toBeGreaterThan(3);
    expect(crits.length).toBeLessThan(hits.length);
    expect(crits[0]?.damage).toBe(Math.round(tier1('warrior').atk * content.items.critMultiplier));
    expect(hits.find((e) => !e.crit)?.damage).toBe(tier1('warrior').atk);
  });
});

describe('affixes', () => {
  const legendary = (baseId: string, affix: string): ItemInstance => gear(baseId, {}, 'legendary', affix);
  const value = (affix: string): number => content.affixes[affix]?.value.legendary ?? 0;

  it('vampiric heals the wearer for a share of the damage it deals', () => {
    const state = arena([['warrior', wearing(legendary('ring', 'vampiric'))]], [dummy(10)]);
    unitAt(state, 1).hp = 10;
    const events = rounds(state, 1);
    const dealt = hitsBy(events, 1)[0]?.damage ?? 0;
    expect(eventsOf(events, 'UnitHealed')[0]).toEqual({ type: 'UnitHealed', source: 1, target: 1, amount: Math.round((dealt * value('vampiric')) / PERCENT) });
  });

  it('bulwark shields the wearer as the battle opens, once', () => {
    const state = arena([['knight', wearing(legendary('plate', 'bulwark'))]], [dummy(10)]);
    const cap = maxHp(content, state, unitAt(state, 1));
    const events = rounds(state, 2);
    expect(eventsOf(events, 'TeamShielded')).toEqual([{ type: 'TeamShielded', amounts: [{ uid: 1, amount: Math.round((cap * value('bulwark')) / PERCENT) }] }]);
  });

  it('venom poisons what it hits, and enemy poison ticks at the end of the round', () => {
    const state = arena([['warrior', wearing(legendary('ring', 'venom'))]], [dummy(10)]);
    const events = rounds(state, 1);
    expect(eventsOf(events, 'PoisonApplied')[0]).toEqual({ type: 'PoisonApplied', uid: 10, stacks: value('venom') });
    expect(eventsOf(events, 'PoisonTick')[0]).toEqual({ type: 'PoisonTick', uid: 10, damage: value('venom') });
    expect(state.enemies[0]?.poison).toBe(value('venom') - 1);
  });

  it('focus fills the skill gauge faster', () => {
    const charged = (equipment: Equipment): number => {
      const state = arena([['warrior', equipment]], [dummy(10)]);
      rounds(state, 1);
      return unitAt(state, 1).charge;
    };
    expect(charged(wearing(legendary('ring', 'focus'))) - charged(NO_GEAR)).toBe(value('focus'));
  });

  it('spikes hits back at every attacker', () => {
    const state = arena([['knight', wearing(legendary('plate', 'spikes'))]], [dummy(10, { atk: 30 })]);
    const thorns = eventsOf(rounds(state, 1), 'ThornsDamage');
    expect(thorns).toEqual([{ type: 'ThornsDamage', source: 1, target: 10, damage: value('spikes') }]);
  });

  it('mastery casts the skill at a higher level, even past the class cap', () => {
    const cast = (equipment: Equipment, level: number): Extract<GameEvent, { type: 'SkillCast' }> | undefined => {
      const state = arena([['warrior', equipment]], [dummy(10)]);
      state.skillLevels = { ...state.skillLevels, warrior: level };
      unitAt(state, 1).charge = 99;
      return eventsOf(rounds(state, 1), 'SkillCast')[0];
    };
    expect(cast(wearing(legendary('ring', 'mastery')), 2)?.level).toBe(2 + value('mastery'));
    expect(cast(wearing(legendary('ring', 'mastery')), content.rules.skills.maxLevel)?.level).toBe(content.rules.skills.maxLevel + value('mastery'));
  });
});

describe('choosing a skill', () => {
  it('switches a unit to its class\'s second skill, which it then casts', () => {
    const state = arena([['warrior', NO_GEAR]], [dummy(10, { hp: 500 }), dummy(11, { hp: 40 })]);
    state.phase = 'roll';
    const skillB = content.units.warrior?.skills[1]?.id ?? '';
    const { state: after, events } = applyAction(content, state, { type: 'chooseSkill', uid: 1, skillId: skillB });
    expect(events).toEqual([{ type: 'SkillChosen', uid: 1, skillId: skillB }]);
    expect(unitAt(after, 1).skillId).toBe(skillB);
    unitAt(after, 1).charge = 99;
    const cast = eventsOf(rounds(after, 1), 'SkillCast')[0];
    // Execute goes for the enemy closest to death.
    expect(cast).toMatchObject({ skillId: skillB, targets: [11] });
    expect(() => applyAction(content, after, { type: 'chooseSkill', uid: 1, skillId: skillB })).toThrow(IllegalActionError);
    expect(() => applyAction(content, after, { type: 'chooseSkill', uid: 1, skillId: 'meteor' })).toThrow(IllegalActionError);
  });

  it('second skills: shield wall covers the team, chain lightning hits three, blessing heals the most hurt, piercing shot poisons the back', () => {
    const castB = (unitId: string, team: string[], enemies: EnemyState[]): { state: RunState; events: GameEvent[] } => {
      const state = arena(team.map((id) => [id, NO_GEAR]), enemies);
      const caster = state.team.find((u) => u.unitId === unitId) as UnitState;
      caster.skillId = content.units[unitId]?.skills[1]?.id ?? null;
      caster.charge = 99;
      return { state, events: rounds(state, 1) };
    };
    const wall = castB('knight', ['knight', 'mage'], [dummy(10)]);
    expect(eventsOf(wall.events, 'TeamShielded')[0]?.amounts.map((a) => a.uid)).toEqual([1, 2]);
    const chain = castB('mage', ['mage'], [10, 11, 12, 13].map((uid) => dummy(uid)));
    expect(hitsBy(chain.events, 1).filter((e) => e.area).map((e) => e.target)).toEqual([10, 11, 12]);
    const bless = arena([['cleric', NO_GEAR], ['knight', NO_GEAR], ['mage', NO_GEAR]], [dummy(10)]);
    const cleric = unitAt(bless, 1);
    cleric.skillId = 'blessing';
    cleric.charge = 99;
    unitAt(bless, 3).hp = 5;
    unitAt(bless, 2).hp -= 10;
    expect(eventsOf(rounds(bless, 1), 'UnitHealed')[0]?.target).toBe(3);
    const snipe = castB('archer', ['archer'], [dummy(10), dummy(11)]);
    expect(eventsOf(snipe.events, 'PoisonApplied').map((e) => e.uid)).toEqual([11]);
  });
});

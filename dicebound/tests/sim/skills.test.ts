import { describe, expect, it } from 'vitest';
import { playRound } from '../../src/sim/battle';
import { createRng } from '../../src/sim/rng';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { maxHp, unitAtk } from '../../src/sim/team';
import type { EnemyState, Equipment, GameEvent, RunState, UnitState } from '../../src/sim/types';
import type { MonsterSkillDef, Rarity, UnitSkillDef } from '../../src/data/gameSchema';
import { content, eventsOf, forceMove, start } from './helpers';

const { chargeOnAct, chargeOnHurt } = content.rules.skills;
/** Not upgradable, so the turn always runs straight through to the battle. */
const TRAP_TILE = 3;
const PERCENT = 100;

function unitSkill(unitId: string): UnitSkillDef {
  const skill = content.units[unitId]?.skills[0];
  if (!skill) throw new Error(`${unitId} has no skill`);
  return skill;
}
function monsterSkill(monsterId: string): MonsterSkillDef {
  const skill = content.monsters[monsterId]?.skill;
  if (!skill) throw new Error(`${monsterId} has no skill`);
  return skill;
}

function enemy(uid: number, monsterId: string, over: Partial<EnemyState> = {}): EnemyState {
  const def = content.monsters[monsterId];
  if (!def) throw new Error(monsterId);
  return { uid, monsterId, hp: def.hp, maxHp: def.hp, atk: def.atk, armor: def.armor, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0, ...over };
}

function arena(unitIds: string[], enemies: EnemyState[], over: Partial<UnitState> = {}): RunState {
  const state = structuredClone(start());
  state.team = unitIds.map((unitId, i): UnitState => ({ uid: i + 1, unitId, xp: 0, tier: 1, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null }, ...over }));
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

const unit = (state: RunState, uid: number): UnitState => {
  const found = state.team.find((u) => u.uid === uid);
  if (!found) throw new Error(`no unit ${uid}`);
  return found;
};

/** Charges unit 1 to full so it casts on its next action. */
function primed(unitIds: string[], enemies: EnemyState[], over: Partial<UnitState> = {}): RunState {
  const state = arena(unitIds, enemies, over);
  const first = unit(state, 1);
  first.charge = unitSkill(first.unitId).charge;
  return state;
}

const castsOf = (events: GameEvent[]) => eventsOf(events, 'SkillCast');
/** Events caused by the first cast: everything after it up to the next actor's turn (no other cast happens in these tests). */
const teamHitsBy = (events: GameEvent[], uid: number) => eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'team' && e.source === uid);

describe('charge', () => {
  it('fills on acting and on being hit, reported as UnitCharge', () => {
    const state = arena(['warrior'], [enemy(10, 'cactus_brute', { hp: 999 })]);
    const events = round(state);
    const charges = eventsOf(events, 'UnitCharge');
    const max = unitSkill('warrior').charge;
    expect(charges).toContainEqual({ type: 'UnitCharge', side: 'team', uid: 1, charge: chargeOnAct, max });
    expect(charges).toContainEqual({ type: 'UnitCharge', side: 'team', uid: 1, charge: Math.min(max, chargeOnAct + chargeOnHurt), max });
    // The brute was hit and then acted: its own gauge moved too.
    expect(charges.some((e) => e.side === 'enemy' && e.uid === 10)).toBe(true);
    expect(unit(state, 1).charge).toBe(Math.min(max, chargeOnAct + chargeOnHurt));
  });

  it('never goes past the skill gauge', () => {
    const state = arena(['warrior'], [enemy(10, 'cactus_brute', { hp: 999 })]);
    const max = unitSkill('warrior').charge;
    unit(state, 1).charge = max - 1;
    // Only enough room for one point: it acts (+1), so it does not cast this round, then gets hit and stays full.
    const events = round(state);
    expect(castsOf(events)).toHaveLength(0);
    expect(unit(state, 1).charge).toBe(max);
  });

  it('casts on the first action with a full gauge, announces it before its effects, and empties the gauge', () => {
    const state = primed(['warrior'], [enemy(10, 'cactus_brute', { hp: 999, atk: 0 })]);
    const events = round(state);
    const castAt = events.findIndex((e) => e.type === 'SkillCast');
    const hitAt = events.findIndex((e) => e.type === 'UnitAttacked' && e.side === 'team');
    expect(castAt).toBeGreaterThanOrEqual(0);
    expect(castAt).toBeLessThan(hitAt);
    expect(castsOf(events)[0]).toEqual({ type: 'SkillCast', side: 'team', source: 1, skillId: 'sweeping_slash', level: 1, tier: 'normal', targets: [10] });
    expect(events[castAt + 1]).toEqual({ type: 'UnitCharge', side: 'team', uid: 1, charge: 0, max: unitSkill('warrior').charge });
    // The cast replaces the plain attack: one hit only.
    expect(teamHitsBy(events, 1)).toHaveLength(1);
  });

  it('empties the team gauges when a new fight begins', () => {
    const base = start();
    // Charged, but one short of a cast, against a wave that dies to the first blow.
    const charged = { ...base, team: base.team.map((u) => ({ ...u, charge: 1 })), enemies: [enemy(10, 'sand_wolf', { hp: 1, atk: 0 })] };
    const { state, events } = forceMove(charged, TRAP_TILE);
    expect(eventsOf(events, 'WaveCleared')).toHaveLength(1);
    expect(state.team.every((u) => u.charge === 0)).toBe(true);
    const spawned = events.findIndex((e) => e.type === 'WaveSpawned');
    expect(events.slice(spawned).some((e) => e.type === 'UnitCharge' && e.side === 'team' && e.charge === 0)).toBe(true);
  });
});

describe('player skills', () => {
  it('warrior: a sweeping slash hits every enemy for a share of attack', () => {
    const state = primed(['warrior'], [enemy(10, 'cactus_brute', { hp: 999, atk: 0, armor: 0 }), enemy(11, 'cactus_brute', { hp: 999, atk: 0, armor: 0 })]);
    const events = round(state);
    const effect = unitSkill('warrior').effects[0];
    if (effect?.kind !== 'damage') throw new Error('warrior skill should open with damage');
    const expected = Math.round((unitAtk(content, unit(state, 1)) * effect.atkPct) / PERCENT);
    expect(teamHitsBy(events, 1).map((e) => [e.target, e.damage, e.area])).toEqual([
      [10, expected, true],
      [11, expected, true],
    ]);
  });

  it('knight: ground slam shields the knight and pulls enemy attacks onto it', () => {
    const state = primed(['knight', 'archer'], [enemy(10, 'vulture', { hp: 9999 })]);
    const events = round(state);
    const knight = unit(state, 1);
    const shielded = eventsOf(events, 'TeamShielded')[0];
    expect(shielded?.amounts.find((a) => a.uid === 1)?.amount).toBeGreaterThan(0);
    expect(eventsOf(events, 'TauntApplied')[0]).toMatchObject({ uid: 1 });
    // A flyer normally dives at the back row; the taunt drags it to the knight.
    expect(eventsOf(events, 'UnitAttacked').find((e) => e.side === 'enemy')?.target).toBe(1);
    const taunt = unitSkill('knight').effects.find((e) => e.kind === 'taunt');
    if (taunt?.kind !== 'taunt') throw new Error('knight skill should taunt');
    expect(knight.taunt).toBe(taunt.attacks - 1);
  });

  it('archer: arrow rain hits every enemy', () => {
    const state = primed(['archer'], [enemy(10, 'sand_wolf', { hp: 999, atk: 0 }), enemy(11, 'sand_wolf', { hp: 999, atk: 0 }), enemy(12, 'sand_wolf', { hp: 999, atk: 0 })]);
    const events = round(state);
    expect(castsOf(events)[0]?.skillId).toBe('arrow_rain');
    expect(new Set(teamHitsBy(events, 1).map((e) => e.target))).toEqual(new Set([10, 11, 12]));
  });

  it('mage: a meteor lands on the enemy with the most HP for big damage', () => {
    const state = primed(['mage'], [enemy(10, 'sand_wolf', { hp: 50, atk: 0 }), enemy(11, 'cactus_brute', { hp: 900, atk: 0, armor: 0 }), enemy(12, 'sand_wolf', { hp: 60, atk: 0 })]);
    const events = round(state);
    const hits = teamHitsBy(events, 1);
    expect(hits.map((e) => e.target)).toEqual([11]);
    const plain = unitAtk(content, unit(state, 1));
    expect(hits[0]?.damage).toBeGreaterThan(plain * 2);
  });

  it('cleric: heals the whole team by a share of max HP and washes poison out', () => {
    const state = primed(['cleric', 'warrior', 'knight'], [enemy(10, 'sand_wolf', { hp: 999, atk: 0 })]);
    for (const u of state.team) {
      u.hp = Math.round(maxHp(content, state, u) / 2);
      u.poison = 3;
    }
    const events = round(state);
    const healed = eventsOf(events, 'UnitHealed').filter((e) => e.source === 1);
    // In formation order: knight, warrior, cleric.
    expect(healed.map((e) => e.target)).toEqual([3, 2, 1]);
    const heal = unitSkill('cleric').effects.find((e) => e.kind === 'heal');
    if (heal?.kind !== 'heal') throw new Error('cleric skill should heal');
    const warrior = unit(state, 2);
    expect(healed[1]?.amount).toBe(Math.round((maxHp(content, state, warrior) * heal.maxHpPct) / PERCENT));
    // Poison was washed out before the end-of-round tick could bite.
    expect(eventsOf(events, 'PoisonTick')).toHaveLength(0);
    expect(state.team.every((u) => u.poison === 0)).toBe(true);
  });

  it('cleric: holds a full gauge while nobody needs healing', () => {
    const state = primed(['cleric', 'warrior'], [enemy(10, 'sand_wolf', { hp: 999, atk: 0 })]);
    const events = round(state);
    expect(castsOf(events)).toHaveLength(0);
    expect(unit(state, 1).charge).toBe(unitSkill('cleric').charge);
  });
});

/** A weapon of `rarity` with no stats worth speaking of, so only its rarity matters. */
const weapon = (rarity: Rarity, baseId = 'sword'): Equipment => ({ weapon: { id: 1, baseId, slot: 'weapon', rarity, stats: {}, affix: null }, armor: null, accessory: null });

describe('skill levels and weapon rarity', () => {
  const sweep = (level: number, rarity: Rarity = 'common'): GameEvent[] => {
    const state = primed(['warrior'], [enemy(10, 'cactus_brute', { hp: 9999, atk: 0, armor: 0 })], { equipment: weapon(rarity) });
    state.skillLevels = { ...state.skillLevels, warrior: level };
    return round(state);
  };

  it('scales with the class skill level as the data says', () => {
    const skill = unitSkill('warrior');
    const effect = skill.effects[0];
    if (effect?.kind !== 'damage') throw new Error('warrior skill should open with damage');
    const atk = unitAtk(content, { uid: 1, unitId: 'warrior', xp: 0, tier: 1, hp: 1, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null } });
    const one = teamHitsBy(sweep(1), 1)[0]?.damage ?? 0;
    const three = teamHitsBy(sweep(3), 1)[0]?.damage ?? 0;
    expect(castsOf(sweep(3))[0]?.level).toBe(3);
    expect(three).toBe(Math.round((atk * effect.atkPct * (skill.powerByLevel[2] ?? 0)) / PERCENT));
    expect(three).toBeGreaterThan(one);
  });

  it('a legendary weapon adds the extra effect, a mythic one casts the ultimate', () => {
    expect(castsOf(sweep(1, 'rare'))[0]?.tier).toBe('normal');
    const legendary = sweep(1, 'legendary');
    expect(castsOf(legendary)[0]?.tier).toBe('legendary');
    expect(eventsOf(legendary, 'TeamShielded')).toHaveLength(1);
    const mythic = sweep(1, 'mythic');
    expect(castsOf(mythic)[0]?.tier).toBe('mythic');
    expect(teamHitsBy(mythic, 1).length).toBeGreaterThan(teamHitsBy(sweep(1, 'common'), 1).length);
  });

  it('a mythic staff makes the meteor splash the other enemies', () => {
    const state = primed(['mage'], [enemy(10, 'sand_wolf', { hp: 50, atk: 0 }), enemy(11, 'cactus_brute', { hp: 900, atk: 0 })], { equipment: weapon('mythic', 'staff') });
    const events = round(state);
    expect(castsOf(events)[0]).toMatchObject({ tier: 'mythic', targets: [11, 10] });
    expect(teamHitsBy(events, 1).map((e) => e.target)).toEqual([11, 10]);
  });
});

describe('monster skills', () => {
  /** A monster with a full gauge facing a sturdy knight. */
  function monsterArena(monsterId: string, over: Partial<EnemyState> = {}): RunState {
    const state = arena(['knight'], [enemy(10, monsterId, { charge: monsterSkill(monsterId).charge, ...over })], { hp: 9999 });
    return state;
  }

  it('heavy strike: a brute hits far harder than its plain attack', () => {
    const state = monsterArena('cactus_brute', { hp: 9999 });
    const events = round(state);
    expect(castsOf(events)[0]).toMatchObject({ side: 'enemy', source: 10, skillId: 'heavy_strike', tier: 'normal' });
    const hit = eventsOf(events, 'UnitAttacked').find((e) => e.side === 'enemy');
    const plain = Math.max(1, (content.monsters.cactus_brute?.atk ?? 0) - (content.units.knight?.tiers[0]?.armor ?? 0));
    expect((hit?.damage ?? 0) + (hit?.absorbed ?? 0)).toBeGreaterThan(plain);
    expect(state.enemies[0]?.charge).toBe(0);
  });

  it('poison spit: a toad poisons whoever it hits', () => {
    const state = monsterArena('poison_toad', { hp: 9999 });
    const events = round(state);
    expect(castsOf(events)[0]?.skillId).toBe('poison_spit');
    expect(eventsOf(events, 'PoisonApplied').length).toBeGreaterThan(0);
  });

  it('regenerate: a hurt zombie heals itself instead of attacking', () => {
    const state = monsterArena('bog_zombie');
    const zombie = state.enemies[0] as EnemyState;
    zombie.hp = Math.round(zombie.maxHp / 2);
    const events = round(state);
    expect(castsOf(events)[0]?.skillId).toBe('regenerate');
    expect(eventsOf(events, 'EnemyHealed')[0]).toMatchObject({ source: 10, target: 10 });
  });

  it('war cry: an alpha wolf enrages its pack once', () => {
    const state = arena(['knight'], [enemy(10, 'alpha_wolf', { hp: 9999, charge: monsterSkill('alpha_wolf').charge }), enemy(11, 'sand_wolf', { hp: 9999 })], { hp: 9999 });
    const atk = state.enemies[1]?.atk ?? 0;
    const events = round(state);
    expect(castsOf(events)[0]?.skillId).toBe('war_cry');
    expect(eventsOf(events, 'EnemyEnraged').map((e) => e.uid)).toEqual([10, 11]);
    expect(state.enemies[1]?.atk).toBeGreaterThan(atk);
  });

  it('respects a knight taunt with single-target skills', () => {
    const state = arena(['knight', 'archer'], [enemy(10, 'bat', { hp: 9999, charge: monsterSkill('bat').charge })]);
    unit(state, 1).taunt = 2;
    // The knight acts first and would not cast (empty gauge); the bat's dive is pulled onto it.
    const events = round(state);
    expect(castsOf(events)[0]?.side).toBe('enemy');
    expect(eventsOf(events, 'UnitAttacked').find((e) => e.side === 'enemy')?.target).toBe(1);
  });

  it('a boss still telegraphs and fires its special', () => {
    const state = arena(['knight', 'archer'], [enemy(10, 'stone_golem', { hp: 99999 })]);
    const perRound = [1, 2, 3, 4].map(() => round(state));
    expect(eventsOf(perRound[2] ?? [], 'BossWindup')).toEqual([{ type: 'BossWindup', uid: 10 }]);
    expect(eventsOf(perRound[3] ?? [], 'BossSpecial')).toEqual([{ type: 'BossSpecial', uid: 10 }]);
    expect(eventsOf(perRound[3] ?? [], 'UnitAttacked').filter((e) => e.side === 'enemy' && e.area).map((e) => e.target)).toEqual([1, 2]);
    // ...and its own skill fires through the same gauge as everyone else's.
    expect(perRound.flatMap((events) => castsOf(events)).some((e) => e.source === 10)).toBe(true);
  });
});

describe('determinism', () => {
  it('the same seed gives the same events, skills included', () => {
    const record = (): string[] => {
      const log: string[] = [];
      playRun(content, 11, smartBot, 4000, (events) => log.push(...events.map((e) => JSON.stringify(e))));
      return log;
    };
    const first = record();
    expect(record()).toEqual(first);
    expect(first.some((line) => line.includes('"SkillCast"'))).toBe(true);
  });
});

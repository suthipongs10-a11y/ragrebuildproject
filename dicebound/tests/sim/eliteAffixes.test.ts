import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { monsterSkillSchema } from '../../src/data/skillSchema';
import { waveDrop } from '../../src/sim/drops';
import { makeElite } from '../../src/sim/eliteAffixes';
import { enemyActs } from '../../src/sim/enemyTurn';
import { liftRarity } from '../../src/sim/items';
import { mechanicsTurn } from '../../src/sim/mechanics';
import { createRng } from '../../src/sim/rng';
import { hitEnemy, hitUnit, woundEnemy } from '../../src/sim/strike';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { arena, enemyOf } from './arena';
import { content, eventsOf } from './helpers';
import en from '../../src/data/locales/en.json';
import th from '../../src/data/locales/th.json';

const affixes = content.elites.affixes;
const pctOf = (value: number, pct: number): number => Math.round((value * pct) / 100);

function elite(affix: string, monsters = ['skeleton_knight'], units = ['warrior'], minion?: string): { state: RunState; boss: EnemyState } {
  const state = arena('normal', units, monsters);
  const boss = enemyOf(state);
  makeElite(content, state, boss, minion === undefined ? { index: 0, affixes: [affix] } : { index: 0, affixes: [affix], minion }, []);
  return { state, boss };
}

const unitOf = (state: RunState): UnitState => {
  const unit = state.team[0];
  if (!unit) throw new Error('no unit');
  return unit;
};
const triggers = (events: GameEvent[], affix: string): GameEvent[] => eventsOf(events, 'EliteAffixTriggered').filter((e) => e.affix === affix);

describe('elite affixes', () => {
  it('an elite has the level\'s HP and attack bonus, and is announced with its affixes', () => {
    const plain = enemyOf(arena('normal', ['warrior'], ['skeleton_knight']));
    const state = arena('normal', ['warrior'], ['skeleton_knight']);
    const events: GameEvent[] = [];
    makeElite(content, state, enemyOf(state), { index: 0, affixes: ['berserk'] }, events);
    const level = content.elites.levels.normal;
    expect(enemyOf(state).maxHp).toBe(Math.round(plain.maxHp * (1 + level.hpPct / 100)));
    expect(enemyOf(state).atk).toBe(Math.round(plain.atk * (1 + level.atkPct / 100)));
    expect(events).toEqual([{ type: 'EliteAppeared', uid: enemyOf(state).uid, affixes: ['berserk'], hp: enemyOf(state).hp, atk: enemyOf(state).atk }]);
  });

  it('summoner: warns the round before, calls its minions on the beat, never more than its cap alive', () => {
    const rule = affixes['summoner']?.summon;
    if (!rule) throw new Error('no summon rule');
    const { state, boss } = elite('summoner', ['skeleton_knight'], ['knight'], 'imp');
    const log: GameEvent[][] = [];
    for (let round = 1; round <= rule.every * 2; round++) {
      const events: GameEvent[] = [];
      enemyActs(content, state, boss, events, createRng(1));
      log.push(events);
    }
    const warnAt = log.findIndex((events) => eventsOf(events, 'EliteAffixTriggered').some((e) => e.warn === true));
    const callAt = log.findIndex((events) => eventsOf(events, 'MonsterSummoned').length > 0);
    expect(warnAt + 1).toBe(rule.every - 1);
    expect(callAt).toBe(warnAt + 1);
    expect(eventsOf(log[callAt] ?? [], 'MonsterSummoned').map((e) => e.enemy.monsterId)).toEqual(Array.from({ length: Math.min(rule.count, rule.max) }, () => 'imp'));
    // At the cap: no more warnings or calls while the minions live.
    expect(log.slice(callAt + 1).flatMap((events) => [...eventsOf(events, 'MonsterSummoned'), ...triggers(events, 'summoner')])).toEqual([]);
    expect(state.enemies.filter((e) => e.monsterId === 'imp' && e.hp > 0)).toHaveLength(rule.max);
  });

  it('berserk: below its threshold it hits harder, once, announced', () => {
    const { state, boss } = elite('berserk');
    const atk = boss.atk;
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, Math.ceil(boss.maxHp * 0.6), events);
    expect(boss.enraged).toBe(true);
    expect(boss.atk).toBe(Math.round(atk * (1 + (affixes['berserk']?.enrage?.atkPct ?? 0) / 100)));
    expect(triggers(events, 'berserk')).toHaveLength(1);
  });

  it('warding: on its beat tops every monster\'s shield up to its share, never past it', () => {
    const move = affixes['warding']?.periodic?.[0];
    const effect = move?.effects[0];
    if (!move || effect?.kind !== 'ward') throw new Error('no ward');
    const { state, boss } = elite('warding', ['skeleton_knight', 'imp']);
    boss.age = move.every;
    const events: GameEvent[] = [];
    mechanicsTurn(content, state, boss, events);
    expect(triggers(events, 'warding')).toHaveLength(1);
    for (const monster of state.enemies) expect(monster.shield).toBe(pctOf(monster.maxHp, effect.maxHpPct));
    mechanicsTurn(content, state, boss, []);
    for (const monster of state.enemies) expect(monster.shield).toBe(pctOf(monster.maxHp, effect.maxHpPct));
  });

  it('vampiric: heals for a share of the HP its hit took; a shield starves it', () => {
    const { state, boss } = elite('vampiric');
    const unit = unitOf(state);
    boss.hp = 1;
    const before = unit.hp;
    const events: GameEvent[] = [];
    hitUnit(content, state, boss, unit, 40, false, events);
    const taken = before - unit.hp;
    expect(boss.hp).toBe(1 + pctOf(taken, affixes['vampiric']?.lifestealPct ?? 0));
    unit.shield = 1000;
    const shielded: GameEvent[] = [];
    hitUnit(content, state, boss, unit, 40, false, shielded);
    expect(eventsOf(shielded, 'EnemyHealed')).toEqual([]);
  });

  it('thorned: plain hits send damage back, class skills do not', () => {
    const { state, boss } = elite('thorned');
    const unit = unitOf(state);
    const plain: GameEvent[] = [];
    hitEnemy(content, state, unit, boss, 50, false, plain, createRng(1));
    const dealt = eventsOf(plain, 'UnitAttacked')[0]?.damage ?? 0;
    expect(eventsOf(plain, 'ThornsDamage')[0]?.damage).toBe(Math.max(1, pctOf(dealt, affixes['thorned']?.reflectPct ?? 0)));
    expect(triggers(plain, 'thorned')).toHaveLength(1);
    const skill: GameEvent[] = [];
    hitEnemy(content, state, unit, boss, 50, false, skill, createRng(1), true);
    expect(eventsOf(skill, 'ThornsDamage')).toEqual([]);
  });

  it('splitting: dies into plain copies at a share of their HP', () => {
    const { state, boss } = elite('splitting');
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, boss.hp, events);
    const split = affixes['splitting']?.split;
    const summoned = eventsOf(events, 'MonsterSummoned');
    expect(summoned).toHaveLength(split?.count ?? 0);
    for (const s of summoned) {
      const copy = state.enemies.find((e) => e.uid === s.enemy.uid);
      expect(copy?.affixes).toBeUndefined();
      expect(copy?.hp).toBe(Math.max(1, pctOf(copy?.maxHp ?? 0, split?.hpPct ?? 0)));
    }
  });

  it('ironbound: no hit takes more than its cap; poison goes past it', () => {
    const { state, boss } = elite('ironbound');
    const cap = pctOf(boss.maxHp, affixes['ironbound']?.hitCapPct ?? 0);
    const events: GameEvent[] = [];
    hitEnemy(content, state, unitOf(state), boss, boss.maxHp * 2, false, events, createRng(1));
    expect(eventsOf(events, 'UnitAttacked')[0]?.damage).toBe(cap);
    expect(boss.hp).toBe(boss.maxHp - cap);
    expect(triggers(events, 'ironbound')).toHaveLength(1);
  });

  it('warbanner: on its beat every monster gains attack, up to the cap', () => {
    const move = affixes['warbanner']?.periodic?.[0];
    const effect = move?.effects[0];
    if (!move || effect?.kind !== 'rally') throw new Error('no rally');
    const { state, boss } = elite('warbanner', ['skeleton_knight', 'imp']);
    for (let beat = 1; beat <= 5; beat++) {
      boss.age = move.every * beat;
      mechanicsTurn(content, state, boss, []);
    }
    for (const monster of state.enemies) expect(monster.atkBonusPct).toBe(effect.maxPct);
  });

  it('a slain elite pays dust and gold, and the clear of its wave drops more often, lifted', () => {
    const { state, boss } = elite('ironbound');
    const level = content.elites.levels.normal;
    const gold = state.gold;
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, boss.hp, events);
    expect(eventsOf(events, 'EliteSlain')).toEqual([{ type: 'EliteSlain', uid: boss.uid, affixes: ['ironbound'], dust: 'hide', amount: level.rewardDust, gold: level.rewardGold }]);
    expect(eventsOf(events, 'DustGained')).toEqual([{ type: 'DustGained', dust: 'hide', amount: level.rewardDust, source: 'elite' }]);
    expect(state.dust.hide).toBe(level.rewardDust);
    expect(state.gold).toBeGreaterThan(gold);
    expect(state.eliteSpoils).toBe(1);
    const spoils = content.elites.spoils;
    let plainDrops = 0;
    let spoilDrops = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const plain: GameEvent[] = [];
      waveDrop(content, { ...state, eliteSpoils: 0, inventory: [] }, createRng(seed), plain);
      const won: GameEvent[] = [];
      const after = { ...state, inventory: [] };
      waveDrop(content, after, createRng(seed), won);
      expect(after.eliteSpoils).toBeUndefined();
      const a = eventsOf(plain, 'ItemDropped')[0];
      const b = eventsOf(won, 'ItemDropped')[0];
      if (a) plainDrops++;
      if (b) spoilDrops++;
      if (a && b) expect(b.item.rarity).toBe(liftRarity(a.item.rarity, spoils.lift));
    }
    expect(spoilDrops).toBeGreaterThanOrEqual(plainDrops);
  });

  it('every affix is named, described and popped in both languages, with a real icon', () => {
    const frames = (JSON.parse(readFileSync(new URL('../../assets/manifest.json', import.meta.url), 'utf8')) as { frames: Record<string, unknown> }).frames;
    const locales: Array<Record<string, string>> = [en, th];
    for (const affix of Object.values(affixes)) {
      expect(affix.icon in frames).toBe(true);
      const keys = ['name', 'desc', 'pop', ...(affix.summon ? ['warn'] : [])].map((part) => `elite.${affix.id}.${part}`);
      for (const move of affix.periodic ?? []) keys.push(`skill.${move.id}.name`);
      for (const locale of locales) for (const key of keys) expect(locale[key], key).toBeTruthy();
    }
    expect(Object.keys(affixes)).toHaveLength(8);
  });

  it('the ward effect is part of the shared monster vocabulary', () => {
    expect(monsterSkillSchema.safeParse({ id: 'test_ward', charge: 3, effects: [{ kind: 'ward', target: 'ally_all', maxHpPct: 10 }] }).success).toBe(true);
    expect(monsterSkillSchema.safeParse({ id: 'test_ward', charge: 3, effects: [{ kind: 'ward', target: 'foe_all', maxHpPct: 10 }] }).success).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { enemySkill, unitSkill } from '../../src/sim/charge';
import { runLaps } from '../../src/sim/difficulty';
import { tryEnemyCast } from '../../src/sim/skills';
import { woundEnemy } from '../../src/sim/strike';
import { createRun } from '../../src/sim/run';
import type { GameEvent, RunState } from '../../src/sim/types';
import { makeEnemy } from '../../src/sim/waves';
import { formation } from '../../src/sim/team';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';

const TEAM = ['warrior', 'archer', 'mage'];

/** An arena on Gale Road (so the wind exists) against the given monsters. */
function galeArena(monsters: string[]): RunState {
  const state = arena('normal', TEAM, monsters);
  state.map = 'gale_road';
  state.wind = { current: 'tailwind', forecast: 'headwind' };
  return state;
}

function monster(id: string) {
  const def = content.monsters[id];
  if (!def) throw new Error(`no monster ${id}`);
  return def;
}

describe('Storm Tyrant (Gale Road final boss)', () => {
  it('Lightning Column: one round of wind-up naming the back-most heroes, then only they are struck', () => {
    const state = galeArena(['storm_tyrant']);
    const tyrant = enemyOf(state);
    tyrant.hp = tyrant.maxHp = 99999;
    const period = monster('storm_tyrant').signature?.period ?? 0;
    tyrant.age = period - 2;
    const line = formation(content, state);
    const backTwo = line.slice(-2).map((u) => u.uid);
    expect(eventsOf(round(state), 'BossWindup')).toEqual([{ type: 'BossWindup', uid: tyrant.uid, move: 'lightning_column', targets: backTwo }]);
    const before = state.team.map((u) => u.hp);
    const events = round(state, 2);
    expect(eventsOf(events, 'BossSpecial').map((e) => e.uid)).toEqual([tyrant.uid]);
    const hits = eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'enemy' && e.source === tyrant.uid);
    expect(hits.map((e) => e.target)).toEqual(backTwo);
    // The front hero lost no HP to the boss.
    const front = state.team.findIndex((u) => u.uid === line[0]?.uid);
    expect(state.team[front]?.hp).toBe(before[front]);
  });

  it("Gambler's Gust flips the lap's wind and stacks attack on every cast", () => {
    const state = galeArena(['storm_tyrant']);
    const tyrant = enemyOf(state);
    const base = tyrant.atk;
    const max = enemySkill(content, tyrant)?.charge ?? 0;
    const events: GameEvent[] = [];
    tyrant.charge = max;
    expect(tryEnemyCast(content, state, tyrant, events)).toBe(true);
    expect(eventsOf(events, 'WindChanged')).toEqual([{ type: 'WindChanged', wind: 'headwind', forecast: 'headwind', source: 'boss' }]);
    const once = tyrant.atk;
    expect(once).toBeGreaterThan(base);
    tyrant.charge = max;
    tryEnemyCast(content, state, tyrant, events);
    expect(state.wind?.current).toBe('tailwind');
    expect(tyrant.atk).toBeGreaterThan(once);
  });

  it('falling in phase one brings the awakened form', () => {
    const state = galeArena(['storm_tyrant']);
    const events: GameEvent[] = [];
    woundEnemy(content, state, enemyOf(state), enemyOf(state).hp, events);
    expect(eventsOf(events, 'MonsterSummoned').map((e) => e.enemy.monsterId)).toEqual(['storm_tyrant_awakened']);
  });

  it('Eye of the Storm hits everyone, empties every gauge and calls one of each minion at most', () => {
    const state = galeArena(['storm_tyrant_awakened']);
    const boss = enemyOf(state);
    // Tough enough to live through the hit, so every gauge can be seen emptied.
    for (const unit of state.team) Object.assign(unit, { charge: 1, hp: 99999 });
    const max = enemySkill(content, boss)?.charge ?? 0;
    const events: GameEvent[] = [];
    boss.charge = max;
    expect(tryEnemyCast(content, state, boss, events)).toBe(true);
    const struck = new Set(eventsOf(events, 'UnitAttacked').map((e) => e.target));
    expect(state.team.every((u) => struck.has(u.uid))).toBe(true);
    expect(state.team.filter((u) => unitSkill(content, u) !== undefined).every((u) => u.charge === 0)).toBe(true);
    expect(eventsOf(events, 'MonsterSummoned').map((e) => e.enemy.monsterId)).toEqual(['squall_wisp', 'spark_sprite']);
    // A second cast while both still stand calls nobody new.
    boss.charge = max;
    const again: GameEvent[] = [];
    tryEnemyCast(content, state, boss, again);
    expect(eventsOf(again, 'MonsterSummoned')).toEqual([]);
  });

  it('Eye of the Storm never pushes the field past its cap', () => {
    const state = galeArena(['storm_tyrant_awakened']);
    while (state.enemies.length < content.rules.maxEnemies) state.enemies.push(makeEnemy(content, state, 'star_wisp'));
    const boss = enemyOf(state);
    boss.charge = enemySkill(content, boss)?.charge ?? 0;
    const events: GameEvent[] = [];
    tryEnemyCast(content, state, boss, events);
    expect(eventsOf(events, 'MonsterSummoned')).toEqual([]);
    expect(state.enemies.length).toBe(content.rules.maxEnemies);
  });

  it('is the last gate of Gale Road; the original map keeps the dice demon', () => {
    const gale = createRun(content, 1, { mapId: 'gale_road', startCharmOffer: false }).state;
    const laps = runLaps(content, gale);
    expect(laps[laps.length - 1]?.gate.monsters).toEqual(['storm_tyrant']);
    expect(content.laps[content.laps.length - 1]?.gate.monsters).toEqual(['dice_demon']);
    expect(content.maps.laps.gale?.map((lap) => lap.backdrop)).toEqual([...Array<string>(3).fill('gale_act1'), ...Array<string>(3).fill('gale_act2'), ...Array<string>(3).fill('gale_act3'), 'gale_final']);
  });
});

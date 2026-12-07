import { describe, expect, it } from 'vitest';
import { pathsFightEnd, pathsFightStart } from '../../src/sim/pathField';
import type { GameEvent } from '../../src/sim/types';
import { enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';
import { heroOf, pathArena } from './pathArena';

const MAX = content.paths.gauge.max;

describe('ultimate gauge', () => {
  it('gains a pip per path-skill cast and as a gate fight opens', () => {
    const { state, events } = pathArena(['mage'], ['stone_golem'], { mage: ['cinderseer', 3] }, true);
    const mage = heroOf(state, 'mage');
    expect(eventsOf(events, 'UltGaugeChanged')).toEqual([{ type: 'UltGaugeChanged', uid: mage.uid, pathId: 'cinderseer', gauge: 1, max: MAX, delta: 1, reason: 'gate' }]);
    mage.charge = 6;
    const cast = round(state);
    expect(eventsOf(cast, 'SkillCast')[0]).toMatchObject({ source: mage.uid, skillId: 'kindled_comet' });
    expect(eventsOf(cast, 'UltGaugeChanged')).toContainEqual({ type: 'UltGaugeChanged', uid: mage.uid, pathId: 'cinderseer', gauge: 2, max: MAX, delta: 1, reason: 'cast' });
  });

  it('carries from fight to fight, and a class skill or a hero without a path never fills it', () => {
    const { state } = pathArena(['mage', 'cleric'], ['stone_golem'], { mage: ['rimeweaver', 3] });
    const mage = heroOf(state, 'mage');
    state.ultGauge[String(mage.uid)] = 2;
    const events: GameEvent[] = [];
    pathsFightEnd(state, events);
    pathsFightStart(content, state, false, events);
    expect(state.ultGauge[String(mage.uid)]).toBe(2);
    const cleric = heroOf(state, 'cleric');
    cleric.hp = 1;
    cleric.charge = 5;
    const healed = round(state);
    expect(eventsOf(healed, 'SkillCast').some((e) => e.source === cleric.uid)).toBe(true);
    expect(state.ultGauge[String(cleric.uid)]).toBeUndefined();
  });

  it('fires on the owner next action once full, empties, and fires at most once a fight', () => {
    const { state } = pathArena(['mage'], ['stone_golem'], { mage: ['cinderseer', 3] });
    const mage = heroOf(state, 'mage');
    state.ultGauge[String(mage.uid)] = MAX;
    mage.charge = 6;
    const first = round(state);
    const [fired] = eventsOf(first, 'UltimateFired');
    expect(fired).toEqual({ type: 'UltimateFired', uid: mage.uid, pathId: 'cinderseer', ultimateId: 'starfall_of_six_pips', level: 3, targets: [enemyOf(state).uid] });
    // It takes the place of the action: the full skill gauge is kept for later.
    expect(eventsOf(first, 'SkillCast').some((e) => e.source === mage.uid)).toBe(false);
    expect(eventsOf(first, 'UltGaugeChanged')).toContainEqual({ type: 'UltGaugeChanged', uid: mage.uid, pathId: 'cinderseer', gauge: 0, max: MAX, delta: -MAX, reason: 'fired' });
    expect(first.indexOf(fired!)).toBeLessThan(first.findIndex((e) => e.type === 'UnitAttacked'));
    state.ultGauge[String(mage.uid)] = MAX;
    expect(eventsOf(round(state, 2), 'UltimateFired')).toEqual([]);
    const events: GameEvent[] = [];
    pathsFightEnd(state, events);
    pathsFightStart(content, state, false, events);
    const golem = enemyOf(state);
    golem.hp = golem.maxHp;
    mage.hp = 1000;
    state.ultGauge[String(mage.uid)] = MAX;
    expect(eventsOf(round(state), 'UltimateFired')).toHaveLength(1);
  });

  it('gains the path trigger pip: a Scorched foe dying pays its Cinderseer', () => {
    const { state } = pathArena(['mage'], ['sand_wolf', 'sand_wolf'], { mage: ['cinderseer', 3] });
    const mage = heroOf(state, 'mage');
    const wolf = enemyOf(state);
    wolf.scorch = { pct: 4, rounds: 3, source: mage.uid };
    wolf.hp = 1;
    const events = round(state);
    expect(eventsOf(events, 'UltGaugeChanged')).toContainEqual(expect.objectContaining({ uid: mage.uid, reason: 'trigger', delta: 1 }));
  });
});

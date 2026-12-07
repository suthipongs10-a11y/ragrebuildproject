import { describe, expect, it } from 'vitest';
import { applyAction, IllegalActionError, legalActions } from '../../src/sim/apply';
import { playRound } from '../../src/sim/battle';
import { clearFamiliars, fieldFamiliars } from '../../src/sim/familiarField';
import { familiarsOf } from '../../src/sim/familiars';
import { dustOf } from '../../src/sim/forge';
import { createRng } from '../../src/sim/rng';
import { teamAttack } from '../../src/sim/strike';
import { maxHp } from '../../src/sim/team';
import type { GameEvent, OwnedFamiliar, RunState } from '../../src/sim/types';
import { arena } from './arena';
import { content, eventsOf, start } from './helpers';

const rows = content.helpers.familiars.byId;
const emberStar = (stars: number) => {
  const def = rows.ember_wisp;
  if (def?.kind !== 'ember') throw new Error('ember_wisp');
  return def.stars[stars - 1] ?? { poisonStacks: 0, firePct: 0 };
};
const dusted = (n: number): RunState => ({ ...structuredClone(start(5)), dust: { iron: n, hide: n, gem: n } });
const act = (state: RunState, action: Parameters<typeof applyAction>[2]) => applyAction(content, state, action);

/** A fight on its own with the familiars at work: `rounds` rounds, the field left as it ends. */
function fight(state: RunState, rounds = 1): GameEvent[] {
  const events: GameEvent[] = [];
  const rng = createRng(state.rng);
  fieldFamiliars(content, state, events);
  for (let r = 1; r <= rounds; r++) if (playRound(content, state, r, events, rng) !== 'ongoing') break;
  state.rng = rng.getState();
  return events;
}

/** Enemies that take hits without dying or hitting back. */
function sturdy(state: RunState): RunState {
  for (const e of state.enemies) {
    e.hp = e.maxHp = 999;
    e.atk = 0;
    e.armor = 0;
  }
  return state;
}

const perch = (state: RunState, familiarId: string, host: number, stars = 1): RunState => {
  const owned: OwnedFamiliar = { familiarId, stars, host };
  state.familiars = [...familiarsOf(state).filter((f) => f.familiarId !== familiarId), owned];
  return state;
};

describe('familiars at the altar', () => {
  it('crafts onto a chosen hero for the dust cost, one craft offer per free hero, without taking a helper place', () => {
    const base = dusted(20);
    const [a, b] = base.team.map((u) => u.uid);
    if (a === undefined || b === undefined) throw new Error('team of two expected');
    const offers = legalActions(content, base).filter((x) => x.type === 'craftFamiliar' && x.familiarId === 'ember_wisp');
    expect(offers).toEqual([{ type: 'craftFamiliar', familiarId: 'ember_wisp', uid: a }, { type: 'craftFamiliar', familiarId: 'ember_wisp', uid: b }]);
    // Two helpers fill the helper places; a familiar does not need one.
    const full = { ...base, helpers: [{ helperId: 'stone_pup', stars: 1 }, { helperId: 'grave_imp', stars: 1 }] };
    const { state, events } = act(full, { type: 'craftFamiliar', familiarId: 'ember_wisp', uid: b });
    expect(familiarsOf(state)).toEqual([{ familiarId: 'ember_wisp', stars: 1, host: b }]);
    expect(dustOf(state).iron).toBe(20 - (rows.ember_wisp?.cost.iron ?? 0));
    expect(eventsOf(events, 'FamiliarCrafted')).toEqual([{ type: 'FamiliarCrafted', familiarId: 'ember_wisp', stars: 1, uid: b, spent: rows.ember_wisp?.cost }]);
    // b holds one now: the next familiar can only go on a.
    expect(legalActions(content, state).filter((x) => x.type === 'craftFamiliar' && x.familiarId === 'gale_hawk').map((x) => 'uid' in x && x.uid)).toEqual([a]);
    expect(() => act(state, { type: 'craftFamiliar', familiarId: 'gale_hawk', uid: b })).toThrow(IllegalActionError);
    expect(() => act(state, { type: 'craftHelper', helperId: 'gale_hawk' })).toThrow(IllegalActionError);
  });

  it('stars up with no hero named, up to the cap; a third kind waits when every hero holds one', () => {
    let state = dusted(100);
    const [a, b] = state.team.map((u) => u.uid);
    state = act(state, { type: 'craftFamiliar', familiarId: 'dew_sprite', uid: a ?? 0 }).state;
    expect(() => act(state, { type: 'craftFamiliar', familiarId: 'dew_sprite', uid: b ?? 0 })).toThrow(IllegalActionError);
    for (let s = 2; s <= content.helpers.maxStars; s++) {
      const step = act(state, { type: 'craftFamiliar', familiarId: 'dew_sprite', uid: null });
      expect(eventsOf(step.events, 'FamiliarCrafted')[0]).toMatchObject({ stars: s, uid: a });
      state = step.state;
    }
    expect(() => act(state, { type: 'craftFamiliar', familiarId: 'dew_sprite', uid: null })).toThrow(IllegalActionError);
    state = act(state, { type: 'craftFamiliar', familiarId: 'gale_hawk', uid: b ?? 0 }).state;
    expect(legalActions(content, state).some((x) => x.type === 'craftFamiliar' && x.familiarId === 'ember_wisp')).toBe(false);
  });

  it('moves for free; the familiar already on that hero swaps places, or waits at the altar if the mover had no hero', () => {
    const base = dusted(0);
    const [a, b] = base.team.map((u) => u.uid ?? 0) as [number, number];
    let state = perch(perch(base, 'ember_wisp', a), 'gale_hawk', b);
    const moved = act(state, { type: 'attachFamiliar', familiarId: 'ember_wisp', uid: b });
    expect(familiarsOf(moved.state)).toEqual([{ familiarId: 'ember_wisp', stars: 1, host: b }, { familiarId: 'gale_hawk', stars: 1, host: a }]);
    expect(moved.events).toEqual([{ type: 'FamiliarAttached', familiarId: 'ember_wisp', uid: b, from: a }, { type: 'FamiliarAttached', familiarId: 'gale_hawk', uid: a, from: b }]);
    expect(dustOf(moved.state)).toEqual(dustOf(state));
    state = perch(moved.state, 'dew_sprite', -1);
    state.familiars = familiarsOf(state).map((f) => (f.familiarId === 'dew_sprite' ? { ...f, host: null } : f));
    const placed = act(state, { type: 'attachFamiliar', familiarId: 'dew_sprite', uid: a });
    expect(eventsOf(placed.events, 'FamiliarDetached')).toEqual([{ type: 'FamiliarDetached', familiarId: 'gale_hawk', from: a }]);
    expect(familiarsOf(placed.state).find((f) => f.familiarId === 'gale_hawk')?.host).toBeNull();
    expect(() => act(placed.state, { type: 'attachFamiliar', familiarId: 'dew_sprite', uid: a })).toThrow(IllegalActionError);
    expect(() => act(placed.state, { type: 'attachFamiliar', familiarId: 'dew_sprite', uid: 999 })).toThrow(IllegalActionError);
  });

  it('a familiar whose hero is gone from the team waits at the altar when the next fight opens', () => {
    const state = perch(sturdy(arena('normal', ['warrior'], ['sand_wolf'])), 'ember_wisp', 77);
    const events = fight(state);
    expect(eventsOf(events, 'FamiliarDetached')).toEqual([{ type: 'FamiliarDetached', familiarId: 'ember_wisp', from: 77 }]);
    expect(familiarsOf(state)[0]?.host).toBeNull();
    expect(eventsOf(events, 'FamiliarProc')).toEqual([]);
  });
});

describe('familiars in battle', () => {
  it('ember wisp: every host hit deals its fire share more and poisons the target', () => {
    const plain = sturdy(arena('normal', ['warrior'], ['sand_wolf']));
    const raw = teamAttack(content, plain, plain.team[0] ?? (() => { throw new Error('unit'); })());
    const lit = perch(structuredClone(plain), 'ember_wisp', 1);
    const events = fight(lit);
    const hit = eventsOf(events, 'UnitAttacked').find((e) => e.source === 1);
    const star = emberStar(1);
    expect(hit?.damage).toBe(Math.round(raw * (1 + star.firePct / 100)));
    expect(eventsOf(events, 'FamiliarProc')).toEqual([{ type: 'FamiliarProc', familiarId: 'ember_wisp', hostUid: 1, kind: 'ember', targets: [hit?.target], amount: Math.round((raw * star.firePct) / 100), first: false }]);
    expect(eventsOf(events, 'PoisonApplied').map((e) => e.uid)).toEqual([hit?.target]);
    clearFamiliars(lit);
    expect(lit.familiarField).toBeUndefined();
  });

  it('ember wisp on a mage: poison on each enemy of an area hit; higher stars use their row', () => {
    const state = perch(sturdy(arena('normal', ['mage'], ['sand_wolf', 'sand_wolf', 'sand_wolf'])), 'ember_wisp', 1, 3);
    const events = fight(state);
    const procs = eventsOf(events, 'FamiliarProc');
    expect(procs.map((p) => p.targets[0])).toEqual(state.enemies.map((e) => e.uid));
    // Poison ticks down at the end of the round, so read what each hit applied.
    expect(eventsOf(events, 'PoisonApplied').map((e) => e.stacks)).toEqual(state.enemies.map(() => emberStar(3).poisonStacks));
  });

  it('dew sprite: once after each attack that hit, heals the lowest-HP ally by its share of that ally\'s max HP', () => {
    const state = perch(sturdy(arena('normal', ['warrior', 'mage', 'knight'], ['sand_wolf', 'sand_wolf'])), 'dew_sprite', 2);
    const knight = state.team[2];
    if (!knight) throw new Error('knight');
    knight.hp = 5;
    const events = fight(state);
    const procs = eventsOf(events, 'FamiliarProc');
    const dew = rows.dew_sprite;
    const pct = dew?.kind === 'dew' ? (dew.stars[0]?.healPct ?? 0) : 0;
    const amount = Math.round((maxHp(content, state, knight) * pct) / 100);
    // The mage's plain attack hits both wolves: one heal.
    expect(procs).toEqual([{ type: 'FamiliarProc', familiarId: 'dew_sprite', hostUid: 2, kind: 'dew', targets: [knight.uid], amount, first: false }]);
    expect(eventsOf(events, 'UnitHealed')).toContainEqual({ type: 'UnitHealed', source: 2, target: knight.uid, amount });
  });

  it('dew sprite does nothing after an action that hit no one (a cleric\'s heal) or when nobody is hurt', () => {
    const healer = perch(sturdy(arena('normal', ['cleric', 'warrior'], ['sand_wolf'])), 'dew_sprite', 1);
    const warrior = healer.team[1];
    if (!warrior) throw new Error('warrior');
    warrior.hp = 10;
    expect(eventsOf(fight(healer), 'FamiliarProc')).toEqual([]);
    const fresh = perch(sturdy(arena('normal', ['warrior'], ['sand_wolf'])), 'dew_sprite', 1);
    expect(eventsOf(fight(fresh), 'FamiliarProc')).toEqual([]);
  });

  it('gale hawk: the first attack of each fight is a crit on every target, later crits deal more', () => {
    const state = perch(sturdy(arena('normal', ['mage'], ['sand_wolf', 'sand_wolf'])), 'gale_hawk', 1);
    const mage = state.team[0];
    if (!mage) throw new Error('mage');
    const raw = teamAttack(content, state, mage) * (content.units.mage?.aoeShare ?? 1);
    const events = fight(state, 2);
    const hits = eventsOf(events, 'UnitAttacked').filter((e) => e.source === 1);
    expect(hits.map((e) => e.crit === true)).toEqual([true, true, false, false]);
    const def = rows.gale_hawk;
    const pct = def?.kind === 'hawk' ? (def.stars[0]?.critDmgPct ?? 0) : 0;
    const crit = raw * content.items.critMultiplier;
    expect(hits[0]?.damage).toBe(Math.round(crit * (1 + pct / 100)));
    expect(eventsOf(events, 'FamiliarProc')).toEqual([{ type: 'FamiliarProc', familiarId: 'gale_hawk', hostUid: 1, kind: 'hawk', targets: state.enemies.map((e) => e.uid), amount: Math.round(((crit * pct) / 100) * 2), first: true }]);
    // A new fight brings a new sure crit.
    clearFamiliars(state);
    expect(eventsOf(fight(state), 'UnitAttacked').find((e) => e.source === 1)?.crit).toBe(true);
  });

  it('a familiar whose hero is down when the fight opens sits it out', () => {
    const state = perch(sturdy(arena('normal', ['warrior', 'archer'], ['sand_wolf'])), 'gale_hawk', 2);
    const archer = state.team[1];
    if (!archer) throw new Error('archer');
    archer.hp = 0;
    const events = fight(state);
    expect(state.familiarField).toBeUndefined();
    expect(eventsOf(events, 'UnitAttacked').some((e) => e.crit)).toBe(false);
  });

  it('turn fights field and clear them: nothing of the fight is left in the saved state', () => {
    const base = structuredClone(start(4));
    const state = perch({ ...base, phase: 'upgrade' as const }, 'ember_wisp', base.team[0]?.uid ?? 0);
    const step = applyAction(content, state, { type: 'skipUpgrade' });
    expect(eventsOf(step.events, 'FamiliarProc').length).toBeGreaterThan(0);
    expect(step.state.familiarField).toBeUndefined();
    expect(JSON.parse(JSON.stringify(step.state))).toEqual(step.state);
  });
});

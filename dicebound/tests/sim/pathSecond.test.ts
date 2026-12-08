import { describe, expect, it } from 'vitest';
import { migrateRun } from '../../src/app/save';
import type { Content } from '../../src/data/content';
import { applyAction, IllegalActionError, legalActions } from '../../src/sim/apply';
import { monsterRoles, pickActivePath } from '../../src/sim/bots/pathSense';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { runLaps } from '../../src/sim/difficulty';
import { pathsFightStart, primePathSynergies } from '../../src/sim/pathField';
import { classPaths } from '../../src/sim/pathSwitch';
import { raiseSkill } from '../../src/sim/skillLevels';
import { recruit } from '../../src/sim/team';
import type { Action, GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, noPaths, phaseActions, play, start } from './helpers';

const SECOND_LEVEL = content.paths.tiers.secondPath;
const MAX_ACTIONS = 12000;
const LONG_TEST_MS = 120_000;
/** A classic Normal seed whose smart-bot run takes a class to the second path level (was 25 before the Bone Chip tree v2 gated the pools). */
const SECOND_PATH_SEED = 3;
type Switch = Extract<Action, { type: 'setActivePath' }>;

/** A fresh run (no action applied yet) where class `unitId` walks `first`, at class level `level`. */
function walking(unitId: string, first: string, level: number, using: Content = content): RunState {
  const state = structuredClone(start(1, using));
  recruit(using, state, unitId, []);
  while ((state.skillLevels[unitId] ?? 1) < content.paths.tiers.skill) raiseSkill(using, state, unitId, 'shop', []);
  const offered = play(state, [{ type: 'roll' }], using);
  let walked = play(offered.state, [{ type: 'choosePath', pathId: first }], using).state;
  walked = structuredClone(walked);
  while ((walked.skillLevels[unitId] ?? 1) < level) raiseSkill(using, walked, unitId, 'shop', []);
  return walked;
}

/** Reaches the second-path offer (the action after the level-up opens it) and learns `second`. */
function learnSecond(state: RunState, second: string): { state: RunState; events: GameEvent[]; offer: GameEvent[] } {
  const offered = play(state, [{ type: 'move' }]);
  expect(offered.state.phase).toBe('path');
  const learned = play(offered.state, [{ type: 'choosePath', pathId: second }]);
  return { ...learned, offer: offered.events };
}

const switches = (state: RunState, using: Content = content): Switch[] => legalActions(using, state).filter((a): a is Switch => a.type === 'setActivePath');

describe('second skill path', () => {
  it('lives at its own level in paths.json, at or past every tier', () => {
    const { skill, trait, empowered, ultimate, secondPath } = content.paths.tiers;
    expect(secondPath).toBe(5);
    expect(secondPath).toBeGreaterThanOrEqual(Math.max(skill, trait, empowered, ultimate));
  });

  it(`is offered at Lv${SECOND_LEVEL} from the paths not yet learned, titled as a second path`, () => {
    const below = walking('mage', 'cinderseer', SECOND_LEVEL - 1);
    expect(below.pendingPathChoices).toEqual([]);
    const state = walking('mage', 'cinderseer', SECOND_LEVEL);
    expect(state.pendingPathChoices).toEqual(['mage']);
    const { state: after, events, offer } = learnSecond(state, 'rimeweaver');
    const [offered] = eventsOf(offer, 'PathOffered');
    expect(offered).toMatchObject({ unitId: 'mage', second: true, level: SECOND_LEVEL });
    expect(offered?.options.map((o) => o.pathId)).toEqual(['rimeweaver', 'thunderwright']);
    expect(eventsOf(events, 'PathChosen')[0]).toMatchObject({ unitId: 'mage', pathId: 'rimeweaver', second: true });
    // Every tier of the new path comes unlocked; the first path stays the active one.
    expect(eventsOf(events, 'PathTierUnlocked').map((e) => e.tier)).toEqual(['skill', 'trait', 'empowered', 'ultimate']);
    expect(after.pathByClass).toEqual({ mage: 'cinderseer' });
    expect(after.learnedPaths).toEqual({ mage: ['cinderseer', 'rimeweaver'] });
    expect(after.team.find((u) => u.unitId === 'mage')?.pathSkill).toBe('twin_kindled_comet');
    expect(after.pendingPathChoices).toEqual([]);
  });

  it('is a single card for the cleric, still taken through the path screen', () => {
    const state = walking('cleric', 'sunbrand', SECOND_LEVEL);
    const offered = play(state, [{ type: 'move' }]);
    expect(phaseActions(offered.state)).toEqual([{ type: 'choosePath', pathId: 'lanternkeeper' }]);
    expect(eventsOf(offered.events, 'PathOffered')[0]?.options.map((o) => o.pathId)).toEqual(['lanternkeeper']);
    const learned = play(offered.state, [{ type: 'choosePath', pathId: 'lanternkeeper' }]).state;
    expect(classPaths(content, learned, 'cleric')).toEqual({ learned: ['sunbrand', 'lanternkeeper'], active: 'sunbrand', secondPathLevel: SECOND_LEVEL, canLearnSecond: false });
  });

  it('follows the first choice at once for a class that arrives past both levels', () => {
    const state = structuredClone(start(1));
    state.skillLevels['mage'] = SECOND_LEVEL;
    recruit(content, state, 'mage', []);
    const first = play(state, [{ type: 'roll' }]);
    expect(eventsOf(first.events, 'PathOffered')[0]).toMatchObject({ unitId: 'mage', second: false });
    const second = play(first.state, [{ type: 'choosePath', pathId: 'thunderwright' }]);
    expect(second.state.phase).toBe('path');
    expect(eventsOf(second.events, 'PathOffered')[0]).toMatchObject({ unitId: 'mage', second: true });
    const done = play(second.state, [{ type: 'choosePath', pathId: 'cinderseer' }]);
    expect(done.state.phase).toBe('decide');
    expect(done.state.learnedPaths).toEqual({ mage: ['thunderwright', 'cinderseer'] });
    expect(done.state.pathByClass).toEqual({ mage: 'thunderwright' });
  });

  it('classPaths reads learned, active and the second path level', () => {
    const before = walking('mage', 'cinderseer', 3);
    expect(classPaths(content, before, 'mage')).toEqual({ learned: ['cinderseer'], active: 'cinderseer', secondPathLevel: SECOND_LEVEL, canLearnSecond: true });
    expect(classPaths(content, before, 'cleric')).toEqual({ learned: [], active: null, secondPathLevel: SECOND_LEVEL, canLearnSecond: false });
    expect(classPaths(noPaths(), before, 'mage')).toMatchObject({ learned: [], active: null, canLearnSecond: false });
  });
});

describe('switching the active path', () => {
  const twoPaths = (): RunState => learnSecond(walking('mage', 'cinderseer', SECOND_LEVEL), 'rimeweaver').state;

  it('is a free, listed action that swaps the skill and keeps the ultimate gauge', () => {
    const state = structuredClone(twoPaths());
    const mage = state.team.find((u) => u.unitId === 'mage')!;
    state.ultGauge[String(mage.uid)] = 2;
    const gold = state.gold;
    expect(switches(state)).toEqual([{ type: 'setActivePath', classId: 'mage', pathId: 'rimeweaver' }]);
    const step = applyAction(content, state, { type: 'setActivePath', classId: 'mage', pathId: 'rimeweaver' });
    expect(eventsOf(step.events, 'PathSwitched')).toEqual([{ type: 'PathSwitched', classId: 'mage', from: 'cinderseer', to: 'rimeweaver' }]);
    expect(step.state.pathByClass).toEqual({ mage: 'rimeweaver' });
    expect(step.state.phase).toBe(state.phase);
    expect(step.state.gold).toBe(gold);
    expect(step.state.ultGauge[String(mage.uid)]).toBe(2);
    expect(step.state.team.find((u) => u.unitId === 'mage')?.pathSkill).toBe(content.paths.byId['rimeweaver']?.empowered.id);
    expect(switches(step.state)).toEqual([{ type: 'setActivePath', classId: 'mage', pathId: 'cinderseer' }]);
  });

  it('is not open for an unlearned or active path, in the path choice, or once the run has ended', () => {
    const state = twoPaths();
    for (const pathId of ['thunderwright', 'cinderseer']) expect(() => applyAction(content, state, { type: 'setActivePath', classId: 'mage', pathId })).toThrow(IllegalActionError);
    expect(switches(walking('mage', 'cinderseer', 4))).toEqual([]);
    const choosing = structuredClone(state);
    choosing.phase = 'path';
    choosing.pendingPathChoices = ['cleric'];
    expect(switches(choosing)).toEqual([]);
    expect(() => applyAction(content, choosing, { type: 'setActivePath', classId: 'mage', pathId: 'rimeweaver' })).toThrow(IllegalActionError);
    const ended = { ...structuredClone(state), phase: 'ended' as const };
    expect(switches(ended)).toEqual([]);
  });

  it('a primed dice synergy fires only if its path is active as the fight opens', () => {
    const state = structuredClone(twoPaths());
    const events: GameEvent[] = [];
    primePathSynergies(content, state, 6, null, events);
    expect(state.pathPrimed).toEqual({ cinderseer: 50 });
    const switched = applyAction(content, state, { type: 'setActivePath', classId: 'mage', pathId: 'rimeweaver' }).state;
    const fight: GameEvent[] = [];
    pathsFightStart(content, switched, false, fight);
    expect(fight.filter((e) => e.type === 'PathSynergy')).toEqual([]);
    expect(switched.pathField?.echo).toEqual([]);
    expect(switched.pathPrimed).toEqual({});
  });
});

describe('the smart bot and second paths', () => {
  it('switches to the learned path that reads best against the gate, then stays put', () => {
    // Cinderseer is strong against tanks, Thunderwright is not: the lap's gate (a tank) calls for Cinderseer.
    const state = learnSecond(walking('mage', 'thunderwright', SECOND_LEVEL), 'cinderseer').state;
    const gate = runLaps(content, state)[state.lap - 1]?.gate.monsters ?? [];
    expect(gate.map((id) => monsterRoles(content, content.monsters[id]!, 1)).flat()).toContain('tank');
    const pick = pickActivePath(content, state, switches(state));
    expect(pick).toEqual({ type: 'setActivePath', classId: 'mage', pathId: 'cinderseer' });
    const after = applyAction(content, state, pick!).state;
    expect(pickActivePath(content, after, switches(after))).toBeNull();
    expect(pickActivePath(content, state, [])).toBeNull();
  });

  it('learns a second path in a smart-bot run that gets a class to the second path level', () => {
    let second = 0;
    playRun(content, SECOND_PATH_SEED, smartBot, MAX_ACTIONS, (events) => {
      second += eventsOf(events, 'PathChosen').filter((e) => e.second).length;
    });
    expect(second).toBeGreaterThan(0);
  }, LONG_TEST_MS);
});

describe('run save 13 -> 14', () => {
  it('turns the one path each class walked into its learned list and its active path', () => {
    const plain = structuredClone(walking('mage', 'cinderseer', 3)) as unknown as Record<string, unknown>;
    delete plain['learnedPaths'];
    const loaded = migrateRun({ saveVersion: 13, state: plain as unknown as RunState });
    expect(loaded?.learnedPaths).toEqual({ mage: ['cinderseer'] });
    expect(loaded?.pathByClass).toEqual({ mage: 'cinderseer' });
    expect(classPaths(content, loaded!, 'mage')).toMatchObject({ learned: ['cinderseer'], active: 'cinderseer' });
    const older = structuredClone(plain);
    for (const key of ['pathByClass', 'pendingPathChoices', 'pathResume', 'ultGauge', 'pathPrimed']) delete older[key];
    expect(migrateRun({ saveVersion: 12, state: older as unknown as RunState })).toMatchObject({ pathByClass: {}, learnedPaths: {} });
  });
});

import { describe, expect, it } from 'vitest';
import { migrateRun } from '../../src/app/save';
import type { Content } from '../../src/data/content';
import { applyAction, legalActions } from '../../src/sim/apply';
import { playRun } from '../../src/sim/bots/randomBot';
import { smartBot } from '../../src/sim/bots/smartBot';
import { raiseSkill } from '../../src/sim/skillLevels';
import { gainUnitXp, recruit } from '../../src/sim/team';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, noPaths, phaseActions, play, start } from './helpers';

const MAX_ACTIONS = 12000;
const MAGE_PATHS = ['cinderseer', 'rimeweaver', 'thunderwright'];

/** A fresh run with `count` mages recruited and the mage class raised to `level` (draft: no action applied yet). */
function withMages(count: number, level: number, using: Content = content): RunState {
  const state = structuredClone(start(1, using));
  const events: GameEvent[] = [];
  for (let i = 0; i < count; i++) recruit(using, state, 'mage', events);
  while ((state.skillLevels['mage'] ?? 1) < level) raiseSkill(using, state, 'mage', 'shop', events);
  return state;
}

const mages = (state: RunState): RunState['team'] => state.team.filter((u) => u.unitId === 'mage');

describe('skill path choice', () => {
  it('is offered the first time a class reaches Lv2, and the pick hands the phase back', () => {
    const before = withMages(1, 2);
    expect(before.pendingPathChoices).toEqual(['mage']);
    const offered = play(before, [{ type: 'roll' }]);
    expect(offered.state.phase).toBe('path');
    const [offer] = eventsOf(offered.events, 'PathOffered');
    expect(offer?.unitId).toBe('mage');
    expect(offer?.level).toBe(2);
    expect(offer?.options.map((o) => o.pathId)).toEqual(MAGE_PATHS);
    expect(phaseActions(offered.state)).toEqual(MAGE_PATHS.map((pathId) => ({ type: 'choosePath', pathId })));
    const chosen = play(offered.state, [{ type: 'choosePath', pathId: 'cinderseer' }]);
    expect(chosen.state.phase).toBe('decide');
    expect(chosen.state.pathByClass).toEqual({ mage: 'cinderseer' });
    expect(chosen.state.pendingPathChoices).toEqual([]);
    expect(mages(chosen.state)[0]?.pathSkill).toBe('kindled_comet');
    expect(eventsOf(chosen.events, 'PathTierUnlocked').map((e) => e.tier)).toEqual(['skill']);
    // Lv3 opens the trait, Lv4 the empowered skill (which replaces the cast).
    const events: GameEvent[] = [];
    const later = structuredClone(chosen.state);
    raiseSkill(content, later, 'mage', 'shop', events);
    raiseSkill(content, later, 'mage', 'shop', events);
    expect(eventsOf(events, 'PathTierUnlocked').map((e) => [e.tier, e.id])).toEqual([['trait', 'hearthbrand'], ['ultimate', 'starfall_of_six_pips'], ['empowered', 'twin_kindled_comet']]);
    expect(mages(later)[0]?.pathSkill).toBe('twin_kindled_comet');
  });

  it('opens on a landing before the fight, then the turn goes on', () => {
    const rolled = play(start(1), [{ type: 'roll' }]).state;
    const draft = structuredClone(rolled);
    gainUnitXp(content, draft, 'mage', 1, []);
    draft.skillLevels['mage'] = 2;
    const moved = play(draft, [{ type: 'move' }]);
    expect(moved.state.phase).toBe('path');
    expect(moved.state.pathResume).toBe('continue');
    const chosen = play(moved.state, [{ type: 'choosePath', pathId: 'rimeweaver' }]);
    expect(chosen.state.phase).not.toBe('path');
    expect(chosen.state.pathResume).toBeNull();
    // The landing went on to the shop, the upgrade or the fight.
    expect(chosen.state.phase === 'roll' ? eventsOf(chosen.events, 'RoundStarted').length > 0 : ['shop', 'upgrade'].includes(chosen.state.phase)).toBe(true);
  });

  it('is offered at once to a class recruited past Lv2, with every tier its level reached', () => {
    const state = structuredClone(start(1));
    state.skillLevels['mage'] = 3;
    gainUnitXp(content, state, 'mage', 1, []);
    expect(state.pendingPathChoices).toEqual(['mage']);
    const offered = play(state, [{ type: 'roll' }]);
    expect(eventsOf(offered.events, 'PathOffered')[0]?.level).toBe(3);
    const chosen = play(offered.state, [{ type: 'choosePath', pathId: 'thunderwright' }]);
    expect(eventsOf(chosen.events, 'PathTierUnlocked').map((e) => e.tier)).toEqual(['skill', 'trait', 'ultimate']);
  });

  it('is shared by every hero of the class, a later recruit included', () => {
    const offered = play(withMages(2, 2), [{ type: 'roll' }]);
    const chosen = play(offered.state, [{ type: 'choosePath', pathId: 'thunderwright' }]);
    const [pick] = eventsOf(chosen.events, 'PathChosen');
    expect(pick?.uids).toEqual(mages(chosen.state).map((u) => u.uid));
    expect(mages(chosen.state).map((u) => u.pathSkill)).toEqual(['branching_bolt', 'branching_bolt']);
    const draft = structuredClone(chosen.state);
    recruit(content, draft, 'mage', []);
    expect(mages(draft)).toHaveLength(3);
    expect(mages(draft)[2]?.pathSkill).toBe('branching_bolt');
    expect(draft.pendingPathChoices).toEqual([]);
  });

  it('queues two classes and offers them one after the other', () => {
    const state = withMages(1, 2);
    gainUnitXp(content, state, 'cleric', 1, []);
    raiseSkill(content, state, 'cleric', 'shop', []);
    const first = play(state, [{ type: 'roll' }]);
    expect(eventsOf(first.events, 'PathOffered')[0]).toMatchObject({ unitId: 'mage', queued: ['cleric'] });
    const second = play(first.state, [{ type: 'choosePath', pathId: 'cinderseer' }]);
    expect(second.state.phase).toBe('path');
    expect(eventsOf(second.events, 'PathOffered')[0]?.options.map((o) => o.pathId)).toEqual(['lanternkeeper', 'sunbrand']);
    expect(play(second.state, [{ type: 'choosePath', pathId: 'sunbrand' }]).state.phase).toBe('decide');
  });

  it('never appears with paths.json switched off: the class keeps its Lv1 skill', () => {
    const off = noPaths();
    const state = withMages(1, 3, off);
    expect(state.pendingPathChoices).toEqual([]);
    const rolled = play(state, [{ type: 'roll' }], off);
    expect(rolled.state.phase).toBe('decide');
    expect(legalActions(off, rolled.state).some((a) => a.type === 'choosePath')).toBe(false);
    expect(mages(rolled.state)[0]?.pathSkill).toBeUndefined();
    const summary = playRun(off, 3, smartBot, MAX_ACTIONS);
    expect(summary.state.pathByClass).toEqual({});
    expect(summary.state.ultGauge).toEqual({});
  });

  it('a version 12 save loads with no paths, and a class already at Lv2 is offered its path on the next action', () => {
    const plain = structuredClone(withMages(1, 2)) as unknown as Record<string, unknown>;
    for (const key of ['pathByClass', 'pendingPathChoices', 'pathResume', 'ultGauge', 'pathPrimed']) delete plain[key];
    for (const unit of plain['team'] as Array<Record<string, unknown>>) delete unit['pathSkill'];
    const loaded = migrateRun({ saveVersion: 12, state: plain as unknown as RunState });
    expect(loaded).toMatchObject({ pathByClass: {}, pendingPathChoices: [], pathResume: null, ultGauge: {}, pathPrimed: {} });
    const step = applyAction(content, loaded!, { type: 'roll' });
    expect(step.state.phase).toBe('path');
    expect(eventsOf(step.events, 'PathOffered')[0]?.unitId).toBe('mage');
  });

  it('bots finish runs that pick paths, and meet the path events', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) {
      const summary = playRun(content, seed, smartBot, MAX_ACTIONS, (events) => {
        for (const e of events) seen.add(e.type);
      });
      expect(summary.result).not.toBeNull();
    }
    for (const type of ['PathOffered', 'PathChosen', 'PathTierUnlocked', 'UltGaugeChanged', 'UltimateFired', 'PathStatusApplied', 'PathSynergy']) expect([type, seen.has(type)]).toEqual([type, true]);
  });
});

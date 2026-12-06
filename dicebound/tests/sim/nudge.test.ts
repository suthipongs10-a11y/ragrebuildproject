import { describe, expect, it } from 'vitest';
import { applyAction, IllegalActionError } from '../../src/sim/apply';
import { chainTargets } from '../../src/sim/chain';
import { startLapCharms } from '../../src/sim/charms';
import { comboPreview } from '../../src/sim/combos';
import { nudgeOptions } from '../../src/sim/nudge';
import { omenRarity } from '../../src/sim/rarity';
import { createRng } from '../../src/sim/rng';
import { createRun } from '../../src/sim/run';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, phaseActions, play, start } from './helpers';

/** A state in 'decide' with the pending roll set to `roll` (no special face, no crit). */
function decideWith(roll: number, extra: Partial<RunState> = {}, seed = 1): RunState {
  const rolled = play(start(seed), [{ type: 'roll' }]).state;
  return { ...rolled, ...extra, turnState: { ...rolled.turnState, roll, face: null, warp: false, crit: false, tileBoost: 1 } };
}

const nudgeDirs = (state: RunState): number[] => phaseActions(state).flatMap((a) => (a.type === 'nudge' ? [a.dir] : []));

describe('nudge', () => {
  it('starts each run with rules.nudge.perLap nudges', () => {
    expect(start().nudges).toBe(content.rules.nudge.perLap);
    expect(createRun(content, 1).state.nudges).toBe(content.rules.nudge.perLap);
  });

  it('offers both directions in the middle of the die and clamps at its ends', () => {
    expect(nudgeDirs(decideWith(3)).sort()).toEqual([-1, 1]);
    expect(nudgeDirs(decideWith(content.rules.die.max))).toEqual([-1]);
    expect(nudgeDirs(decideWith(content.rules.die.min))).toEqual([1]);
  });

  it('needs a nudge in hand, the decide phase, and no warp face', () => {
    expect(nudgeDirs(decideWith(3, { nudges: 0 }))).toEqual([]);
    const warp = decideWith(3);
    expect(nudgeOptions(content, { ...warp, turnState: { ...warp.turnState, warp: true } })).toEqual([]);
    expect(nudgeOptions(content, start())).toEqual([]);
    expect(() => applyAction(content, decideWith(3, { nudges: 0 }), { type: 'nudge', dir: 1 })).toThrow(IllegalActionError);
    expect(() => applyAction(content, decideWith(content.rules.die.max), { type: 'nudge', dir: 1 })).toThrow(IllegalActionError);
  });

  it('shifts the roll by one, spends a nudge, announces it and moves with the new value', () => {
    const state = decideWith(3);
    const { state: after, events } = applyAction(content, state, { type: 'nudge', dir: 1 });
    expect(eventsOf(events, 'RollNudged')).toEqual([{ type: 'RollNudged', from: 3, to: 4, left: state.nudges - 1 }]);
    expect(eventsOf(events, 'PawnMoved')[0]).toMatchObject({ from: state.position, steps: 4 });
    expect(after.nudges).toBe(state.nudges - 1);
    expect(after.rollHistory.slice(-1)).toEqual([4]);
  });

  it('keeps the omens drawn with the roll', () => {
    const state = decideWith(3);
    const { events } = applyAction(content, state, { type: 'nudge', dir: -1 });
    // The landing drop is read from the unchanged omens, exactly as the preview said.
    const dropped = eventsOf(events, 'ItemDropped').find((e) => e.source !== 'charm' && e.tileIndex !== undefined);
    expect(dropped?.item.rarity ?? null).toBe(omenRarity(content, state, (state.position + 2) % state.board.length, 2));
  });

  it('counts as the nudged value for combos: a nudge can complete a pair', () => {
    const state = decideWith(3, { rollHistory: [4] });
    expect(comboPreview(content, state, 3)).toBeNull();
    const { events } = applyAction(content, state, { type: 'nudge', dir: 1 });
    expect(eventsOf(events, 'RollCombo').map((e) => e.kind)).toEqual(['pair']);
  });

  it('gives up the crit of a natural six: the landed tile gives its plain value', () => {
    const state = decideWith(6, { position: 0 });
    const crit = { ...state, turnState: { ...state.turnState, crit: true, tileBoost: content.rules.die.critMultiplier } };
    const landing = crit.board[5];
    const effect = landing ? content.tiles[landing.tileId]?.effect : undefined;
    if (!effect || effect.kind !== 'team_atk_pct') throw new Error('classic board: tile 5 should be an attack buff');
    const { events } = applyAction(content, crit, { type: 'nudge', dir: -1 });
    expect(eventsOf(events, 'BuffApplied').find((e) => e.kind === 'team_atk_pct')?.value).toBe(effect.values[0]);
  });

  it('previews exactly what each nudge does (combo, chain, drop) over many seeds', () => {
    let checked = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const rolled = play(start(seed), [{ type: 'roll' }]).state;
      const state = { ...rolled, rollHistory: [seed % 6 + 1], nudges: 1 };
      for (const option of nudgeOptions(content, state)) {
        const combo = comboPreview(content, state, option.value);
        const chain = chainTargets(content, state, option.tileIndex).map((link) => link.index);
        const rarity = omenRarity(content, state, option.tileIndex, option.value);
        const { events } = applyAction(content, state, { type: 'nudge', dir: option.dir });
        expect(eventsOf(events, 'PawnMoved')[0]?.to).toBe(option.tileIndex);
        expect(eventsOf(events, 'RollCombo')[0]?.kind ?? null).toBe(combo);
        expect(eventsOf(events, 'TileChained').map((e) => e.to)).toEqual(chain);
        expect(landingRarity(events, option.tileIndex)).toBe(rarity);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(40);
  });

  it('refills each lap, and unused nudges lapse', () => {
    const state = { ...start(), nudges: 0 };
    startLapCharms(content, state, createRng(state.rng), []);
    expect(state.nudges).toBe(content.rules.nudge.perLap);
    const spare = { ...start(), nudges: 3 };
    startLapCharms(content, spare, createRng(spare.rng), []);
    expect(spare.nudges).toBe(content.rules.nudge.perLap);
  });
});

/** Rarity of the item the landing itself dropped (tile or combo), or null. */
function landingRarity(events: GameEvent[], index: number): string | null {
  const drop = eventsOf(events, 'ItemDropped').find((e) => (e.source === 'tile' || e.source === 'combo') && e.tileIndex === index);
  return drop?.item.rarity ?? null;
}

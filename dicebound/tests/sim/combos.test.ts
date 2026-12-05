import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { comboPreview } from '../../src/sim/combos';
import { omenRarity } from '../../src/sim/rarity';
import { maxHp } from '../../src/sim/team';
import type { Combo, GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, forceMove, play, start } from './helpers';

const { rollCombos } = content.rules;

/** Plants a move history, then moves with a force die showing `face`. */
function moveWith(state: RunState, history: number[], face: number): { state: RunState; events: GameEvent[] } {
  return forceMove({ ...state, rollHistory: history }, face);
}

/** Several force-die moves in a row, putting the run back in the roll phase between them. */
function walk(state: RunState, faces: number[]): { state: RunState; events: GameEvent[] } {
  const events: GameEvent[] = [];
  let current = state;
  for (const face of faces) {
    const step = forceMove(current, face);
    events.push(...step.events);
    current = { ...step.state, phase: 'roll', shop: [], rewardOptions: [], pendingTile: null, pendingFace: null };
  }
  return { state: current, events };
}

const comboOf = (events: GameEvent[]): Combo | null => eventsOf(events, 'RollCombo')[0]?.kind ?? null;

/** Gold the landed tile itself paid (the GoldChanged right after TileLanded). */
function tileGold(events: GameEvent[]): number {
  const landed = events.findIndex((e) => e.type === 'TileLanded');
  const next = events[landed + 1];
  if (next?.type !== 'GoldChanged') throw new Error('tile paid no gold');
  return next.delta;
}

/** The classic board has a 1-star gold mine two steps from the start. */
const GOLD_STEPS = 2;
const goldValue = (): number => {
  const effect = content.tiles.gold_mine?.effect;
  if (effect?.kind !== 'gold') throw new Error('gold mine pays no gold');
  return effect.values[0] ?? 0;
};

describe('roll history', () => {
  it('starts empty and remembers the last moves, a force die counting with its face', () => {
    expect(start(1).rollHistory).toEqual([]);
    const { state } = walk(start(1), [1, 3, 5, 1]);
    expect(state.rollHistory).toEqual([3, 5, 1].slice(-rollCombos.history));
  });

  it('counts the final value after a reroll, not the first one', () => {
    let seed = 1;
    for (; seed < 200; seed++) {
      const rolled = applyAction(content, start(seed), { type: 'roll' }).state;
      const rerolled = applyAction(content, rolled, { type: 'reroll' }).state;
      if (rolled.turnState.roll !== rerolled.turnState.roll) break;
    }
    const rolled = applyAction(content, start(seed), { type: 'roll' }).state;
    const rerolled = applyAction(content, rolled, { type: 'reroll' }).state;
    const first = rolled.turnState.roll ?? 0;
    const final = rerolled.turnState.roll ?? 0;
    expect(first).not.toBe(final);
    const hit = play({ ...rerolled, rollHistory: [final, final] }, [{ type: 'move' }]);
    expect(eventsOf(hit.events, 'RollCombo')).toEqual([{ type: 'RollCombo', kind: 'triple', values: [final, final, final] }]);
    const miss = play({ ...rerolled, rollHistory: [first, first] }, [{ type: 'move' }]);
    expect(comboOf(miss.events)).toBeNull();
  });

  it('ignores a warp: no combo, and the history is kept as it was', () => {
    const rolled = applyAction(content, start(3), { type: 'roll' }).state;
    const warping = { ...rolled, rollHistory: [3, 3], turnState: { ...rolled.turnState, warp: true } };
    const { state, events } = play(warping, [{ type: 'warp', face: 3 }]);
    expect(comboOf(events)).toBeNull();
    expect(state.rollHistory).toEqual([3, 3]);
    expect(comboPreview(content, warping, null)).toBeNull();
  });
});

describe('roll combos', () => {
  it('pair: doubles what the landed tile gives and keeps the history', () => {
    const plain = moveWith(start(1), [], GOLD_STEPS);
    const paired = moveWith(start(1), [GOLD_STEPS], GOLD_STEPS);
    expect(eventsOf(paired.events, 'RollCombo')).toEqual([{ type: 'RollCombo', kind: 'pair', values: [GOLD_STEPS, GOLD_STEPS] }]);
    expect(tileGold(plain.events)).toBe(goldValue());
    expect(tileGold(paired.events)).toBe(goldValue() * rollCombos.pairMultiplier);
    expect(paired.state.rollHistory).toEqual([GOLD_STEPS, GOLD_STEPS]);
  });

  it('triple: pays the jackpot gold before the tile, does not double the tile, and resets', () => {
    const { state, events } = moveWith(start(1), [GOLD_STEPS, GOLD_STEPS], GOLD_STEPS);
    const at = events.findIndex((e) => e.type === 'RollCombo');
    expect(events[at]).toEqual({ type: 'RollCombo', kind: 'triple', values: [GOLD_STEPS, GOLD_STEPS, GOLD_STEPS] });
    expect(events[at + 1]).toMatchObject({ type: 'GoldChanged', delta: rollCombos.tripleGold });
    expect(at).toBeLessThan(events.findIndex((e) => e.type === 'TileLanded'));
    expect(tileGold(events)).toBe(goldValue());
    expect(state.rollHistory).toEqual([]);
  });

  it('straight, up or down: shields every living unit for a share of its max HP, and resets', () => {
    for (const [history, face] of [[[2, 3], 4], [[4, 3], 2]] as const) {
      // Rich enough to stop at the upgrade offer, before the fight clears shields.
      const before = { ...start(2), gold: 1000 };
      const { state, events } = moveWith(before, [...history], face);
      expect(eventsOf(events, 'RollCombo')).toEqual([{ type: 'RollCombo', kind: 'straight', values: [...history, face] }]);
      const expected = before.team.filter((u) => u.hp > 0).map((u) => ({ uid: u.uid, amount: Math.round(maxHp(content, before, u) * rollCombos.straightShieldShare) }));
      expect(eventsOf(events, 'TeamShielded')).toEqual([{ type: 'TeamShielded', amounts: expected }]);
      for (const { uid, amount } of expected) expect(state.team.find((u) => u.uid === uid)?.shield).toBeGreaterThanOrEqual(amount);
      expect(state.rollHistory).toEqual([]);
    }
  });

  it('fires nothing for an unpatterned history', () => {
    const { state, events } = moveWith(start(1), [6, 1, 3], 5);
    expect(comboOf(events)).toBeNull();
    expect(state.rollHistory).toEqual([1, 3, 5]);
  });

  it('a pair grows into a triple', () => {
    const { state, events } = walk(start(4), [4, 4, 4]);
    expect(eventsOf(events, 'RollCombo').map((e) => e.kind)).toEqual(['pair', 'triple']);
    expect(state.rollHistory).toEqual([]);
  });

  it('the preview names exactly the combo the move fires', () => {
    const rolled = applyAction(content, start(6), { type: 'roll' }).state;
    for (const history of [[], [2], [2, 2], [1, 2], [3, 2], [5, 1], [4, 4, 1]]) {
      for (let face = 1; face <= 6; face++) {
        const state = { ...rolled, rollHistory: history, forceDice: rolled.forceDice + 1 };
        const preview = comboPreview(content, state, face);
        expect(comboOf(play(state, [{ type: 'forceDie', face }]).events)).toBe(preview);
      }
    }
  });

  it('is deterministic for the same seed and moves', () => {
    expect(walk(start(9), [2, 2, 3, 4, 5])).toEqual(walk(start(9), [2, 2, 3, 4, 5]));
  });
});

describe('a triple raises the omen', () => {
  const KNIGHT = 4;
  const solo = (): RunState => {
    const base = start(7);
    return { ...base, team: base.team.filter((u) => u.unitId === 'warrior') };
  };

  it('the preview shows the raised level for the completing value only, and the landing grants it', () => {
    const state = { ...solo(), omen: 0, rollHistory: [KNIGHT, KNIGHT] };
    expect(state.board[KNIGHT]?.tileId).toBe('recruit_knight');
    expect(omenRarity(content, state, KNIGHT, KNIGHT - 1)).toBe('common');
    expect(omenRarity(content, state, KNIGHT, KNIGHT)).toBe('advanced');
    expect(omenRarity(content, { ...state, turnState: { ...state.turnState, roll: KNIGHT } }, KNIGHT)).toBe('advanced');
    const rolled = applyAction(content, state, { type: 'roll' }).state;
    const { state: after, events } = play({ ...rolled, omen: 0, forceDice: 1 }, [{ type: 'forceDie', face: KNIGHT }]);
    const recruited = eventsOf(events, 'UnitRecruited')[0];
    expect(after.team.find((u) => u.uid === recruited?.uid)?.rarity).toBe('advanced');
  });

  it('never rolls past the highest rollable level, but still awakens a unit at the awakening gate', () => {
    const top = { ...solo(), omen: 0.9999, rollHistory: [KNIGHT, KNIGHT] };
    expect(omenRarity(content, top, KNIGHT, KNIGHT)).toBe('legendary');
    const { from } = content.rules.rarity.awaken;
    const base = start(7);
    const knight = base.team.find((u) => u.unitId === 'knight');
    if (!knight) throw new Error('captain starts with a knight');
    // A rare omen raised one level meets a legendary knight: the awakening rule still applies.
    const rareOmen = 0.97;
    const legendaryKnight = { ...base, omen: rareOmen, rollHistory: [KNIGHT, KNIGHT], team: base.team.map((u) => (u.uid === knight.uid ? { ...u, rarity: from } : u)) };
    expect(omenRarity(content, legendaryKnight, KNIGHT, KNIGHT - 1)).toBe('rare');
    expect(omenRarity(content, legendaryKnight, KNIGHT, KNIGHT)).toBe(content.rules.rarity.awaken.to);
  });
});

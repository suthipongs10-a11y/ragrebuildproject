import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { comboPreview } from '../../src/sim/combos';
import { omenRarity } from '../../src/sim/rarity';
import { maxHp } from '../../src/sim/team';
import type { Combo, GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, forceMove, noSpirits, play, start } from './helpers';
import type { Content } from '../../src/data/content';

const { rollCombos } = content.rules;

/** Plants a move history, then moves with a force die showing `face`. */
function moveWith(state: RunState, history: number[], face: number, using: Content = content): { state: RunState; events: GameEvent[] } {
  return forceMove({ ...state, rollHistory: history }, face, using);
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
    // Spirits off: with them on, the fanfare and the spirit check come between the combo and its gold (spirits.test.ts).
    const { state, events } = moveWith(start(1), [GOLD_STEPS, GOLD_STEPS], GOLD_STEPS, noSpirits());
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

describe('a triple lifts the drop', () => {
  const KNIGHT = 4;
  /** No drop from the tile itself: only a combo can make this landing drop. */
  const NO_DROP = 0.9999;

  it('the preview shows a sure, lifted drop for the completing value only, and the landing gives it', () => {
    const state = { ...start(7), omen: 0, dropOmen: NO_DROP, rollHistory: [KNIGHT, KNIGHT] };
    expect(state.board[KNIGHT]?.tileId).toBe('recruit_knight');
    expect(omenRarity(content, state, KNIGHT, KNIGHT - 1)).toBeNull();
    expect(omenRarity(content, state, KNIGHT, KNIGHT)).toBe('advanced');
    expect(omenRarity(content, { ...state, turnState: { ...state.turnState, roll: KNIGHT } }, KNIGHT)).toBe('advanced');
    const rolled = applyAction(content, state, { type: 'roll' }).state;
    const { events } = play({ ...rolled, omen: 0, dropOmen: NO_DROP, forceDice: 1 }, [{ type: 'forceDie', face: KNIGHT }]);
    expect(eventsOf(events, 'ItemDropped').map((e) => [e.item.rarity, e.source, e.tileIndex])).toEqual([['advanced', 'combo', KNIGHT]]);
  });

  it('can lift all the way to the top level', () => {
    const top = { ...start(7), omen: 0.9999, rollHistory: [KNIGHT, KNIGHT] };
    expect(omenRarity(content, top, KNIGHT, KNIGHT)).toBe('mythic');
  });

  it('a pair adds its bonus chance on any tile (past the plain-find band)', () => {
    const base = start(7);
    const chance = content.items.drops.tiles.recruit_knight?.[0] ?? 0;
    const justOver = { ...base, omen: 0, dropOmen: chance + (content.items.drops.pairBonus + content.items.drops.plainFindChance) / 2, rollHistory: [KNIGHT] };
    expect(omenRarity(content, justOver, KNIGHT, KNIGHT - 1)).toBeNull();
    expect(omenRarity(content, justOver, KNIGHT, KNIGHT)).toBe('common');
  });
});

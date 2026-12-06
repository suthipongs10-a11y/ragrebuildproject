import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { chainTargets } from '../../src/sim/chain';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, contentWith, eventsOf, forceMove, play, start } from './helpers';
import { RAW_CONTENT } from '../../src/data/content';

// Fixed chain rules, so these tests pin the geometry and not whatever the balance pass settles on.
const FIRST = 0.5;
const SECOND = 0.4;
const REACH = 3;
const MAX_LINKS = 2;
const CHAIN = { ...content.rules.chain, reach: REACH, maxLinksPerSide: MAX_LINKS, shares: [FIRST, SECOND] };
const withChain = (chain: Record<string, unknown>) => contentWith({ rules: { ...(RAW_CONTENT.rules as Record<string, unknown>), chain: { ...CHAIN, ...chain } } });
const using = withChain({});
const FILLER = 'fate_deck';
const SIZE = 16;

/** A board of filler with the given tiles at the given indices (the gate stays at 0 unless overridden). */
function onBoard(state: RunState, tiles: Record<number, string>, extra: Partial<RunState> = {}): RunState {
  const board = Array.from({ length: SIZE }, (_, i) => ({ tileId: tiles[i] ?? (i === 0 ? 'gate' : FILLER), stars: 1, hazard: null as string | null }));
  return { ...state, board, ...extra };
}

const begin = (seed = 1) => start(seed, using);
const targets = (state: RunState, index: number) => chainTargets(using, state, index);
const move = (state: RunState, face: number) => forceMove(state, face, using);

function value(tileId: string, stars = 1): number {
  const effect = content.tiles[tileId]?.effect;
  if (!effect || !('values' in effect)) throw new Error(`${tileId} has no values`);
  return effect.values[stars - 1] ?? 0;
}

/** Gold deltas from the tile and its links, in order. */
const tileGolds = (events: GameEvent[]): number[] => eventsOf(events, 'GoldChanged').filter((e) => e.reason === 'tile').map((e) => e.delta);

const GOLD_ROW = { 1: 'heal_campfire', 2: 'gold_mine', 3: 'gold_mine', 4: 'treasure_vault', 5: 'gold_mine', 6: 'gold_mine' };

describe('chainTargets', () => {
  it('jumps to the nearest tile of the same type within reach on each side, skipping tiles in between', () => {
    const state = onBoard(begin(), { 2: 'gold_mine', 4: 'gold_mine', 5: 'buff_attack', 6: 'heal_campfire', 7: 'treasure_vault' });
    expect(targets(state, 4)).toEqual([
      { index: 7, share: FIRST },
      { index: 2, share: FIRST },
    ]);
  });

  it('hops again from each linked tile, alternating sides, nearer hops first', () => {
    const state = onBoard(begin(), { 1: 'gold_mine', 3: 'gold_mine', 5: 'gold_mine', 7: 'gold_mine', 10: 'gold_mine', 13: 'gold_mine' });
    expect(targets(state, 7)).toEqual([
      { index: 10, share: FIRST },
      { index: 5, share: FIRST },
      { index: 13, share: SECOND },
      { index: 3, share: SECOND },
    ]);
  });

  it('reaches no further than rules.chain.reach from the tile it jumps from', () => {
    const state = onBoard(begin(), { 4: 'gold_mine', [4 + REACH]: 'gold_mine', [4 + REACH + REACH + 1]: 'gold_mine' });
    expect(targets(state, 4)).toEqual([{ index: 4 + REACH, share: FIRST }]);
    const far = onBoard(begin(), { 4: 'gold_mine', [4 + REACH + 1]: 'gold_mine' });
    expect(targets(far, 4)).toEqual([]);
    expect(chainTargets(withChain({ reach: REACH + 1 }), far, 4)).toEqual([{ index: 4 + REACH + 1, share: FIRST }]);
  });

  it('never crosses the gate', () => {
    const state = onBoard(begin(), { 1: 'gold_mine', 15: 'gold_mine', 14: 'gold_mine' });
    expect(targets(state, 1)).toEqual([]);
    expect(targets(state, 15).map((l) => l.index)).toEqual([14]);
    const midGate = onBoard(begin(), { 4: 'gold_mine', 5: 'gate', 6: 'gold_mine', 0: FILLER });
    expect(targets(midGate, 4)).toEqual([]);
  });

  it('stops at maxLinksPerSide', () => {
    const state = onBoard(begin(), { 4: 'gold_mine', 5: 'gold_mine', 6: 'gold_mine', 7: 'gold_mine', 8: 'gold_mine', 9: 'gold_mine' });
    expect(targets(state, 6).map((l) => l.index)).toEqual([7, 5, 8, 4]);
    expect(targets(state, 6)).toHaveLength(MAX_LINKS * 2);
  });

  it('never links a tile twice nor back to the landed tile on a small ring', () => {
    const tiny = { ...onBoard(begin(), {}), board: Array.from({ length: 3 }, () => ({ tileId: 'gold_mine', stars: 1, hazard: null })) };
    expect(targets(tiny, 0).map((l) => l.index)).toEqual([1, 2]);
    const pair = { ...tiny, board: tiny.board.slice(0, 2) };
    expect(targets(pair, 0).map((l) => l.index)).toEqual([1]);
  });

  it('links any tile of the same type, not only the same tile', () => {
    const state = onBoard(begin(), { 4: 'buff_shield', 5: 'buff_attack', 6: 'mana_crystal', 7: 'gold_mine' });
    expect(targets(state, 5).map((l) => l.index)).toEqual([6, 4]);
    expect(targets(state, 7)).toEqual([]);
  });

  it('never starts from, nor links into, a tile whose kind does not chain, but jumps over it', () => {
    const state = onBoard(begin(), { 2: 'gold_mine', 3: 'bazaar', 4: 'gold_mine', 5: 'supply_cache', 6: 'gold_mine' });
    expect(targets(state, 4).map((l) => l.index)).toEqual([6, 2]);
    expect(targets(state, 3)).toEqual([]);
  });

  it('never chains risk tiles', () => {
    const state = onBoard(begin(), { 3: 'risk_trap', 4: 'risk_ambush', 5: 'risk_trap' });
    expect(targets(state, 4)).toEqual([]);
  });

  it('skips a tile under a blocking hazard as a target, starts nowhere from one, and passes a harmless one', () => {
    const base = onBoard(begin(), { 2: 'gold_mine', 3: 'gold_mine', 4: 'gold_mine', 5: 'gold_mine' });
    const cursed = { ...base, board: base.board.map((t, i) => (i === 4 ? { ...t, hazard: 'curse' } : t)) };
    expect(targets(cursed, 3).map((l) => l.index)).toEqual([5, 2]);
    const cursedHere = { ...base, board: base.board.map((t, i) => (i === 3 ? { ...t, hazard: 'curse' } : t)) };
    expect(targets(cursedHere, 3)).toEqual([]);
    const swamp = { ...base, board: base.board.map((t, i) => (i === 4 ? { ...t, hazard: 'swamp' } : t)) };
    expect(targets(swamp, 3)).toEqual(targets(base, 3));
  });

  it('skips a target whose share rounds to nothing and looks on past it', () => {
    const QUARTER = 0.25;
    const quarter = withChain({ shares: [FIRST, QUARTER] });
    // A 1-star recruit tile gives 1 XP: half of it rounds up to 1, a quarter of it is nothing.
    expect(Math.round(value('recruit_archer') * QUARTER)).toBe(0);
    const state = onBoard(start(1, quarter), { 2: 'recruit_knight', 3: 'recruit_warrior', 4: 'recruit_archer' });
    const twoStar = { ...state, board: state.board.map((t, i) => (i === 4 ? { ...t, stars: 2 } : t)) };
    expect(chainTargets(quarter, state, 2).map((l) => l.index)).toEqual([3]);
    expect(chainTargets(quarter, twoStar, 2)).toEqual([{ index: 3, share: FIRST }, { index: 4, share: QUARTER }]);
  });
});

describe('chains on the starting boards', () => {
  it('recruit tiles on the starting boards chain with the default rules once they are upgraded', () => {
    const UPGRADED = 2;
    for (const board of Object.values(content.boards)) {
      const base = start(1);
      const state = { ...base, board: board.tiles.map((tileId) => ({ tileId, stars: content.tiles[tileId]?.type === 'recruit' ? UPGRADED : 1, hazard: null })) };
      const recruits = state.board.flatMap((t, i) => (content.tiles[t.tileId]?.type === 'recruit' ? [i] : []));
      expect(recruits.filter((i) => chainTargets(content, state, i).length > 0).length).toBeGreaterThan(1);
    }
  });

  it('every share gives at least 1 from a 1-star tile worth 2', () => {
    const TWO = 2;
    for (const share of content.rules.chain.shares) expect(Math.round(TWO * share)).toBeGreaterThanOrEqual(1);
  });
});

describe('landing on a chained tile', () => {
  it('applies each link at its own value times its share, announcing it from the tile it jumped from; the preview matches', () => {
    const state = onBoard(begin(), { 2: 'gold_mine', 5: 'treasure_vault', 7: 'gold_mine', 15: FILLER });
    const preview = targets(state, 2);
    expect(preview).toEqual([
      { index: 5, share: FIRST },
      { index: 7, share: SECOND },
    ]);
    const { events } = move(state, 2);
    expect(eventsOf(events, 'TileChained')).toEqual([
      { type: 'TileChained', from: 2, to: 5, share: FIRST },
      { type: 'TileChained', from: 5, to: 7, share: SECOND },
    ]);
    expect(tileGolds(events)).toEqual([value('gold_mine'), Math.round(value('treasure_vault') * FIRST), Math.round(value('gold_mine') * SECOND)]);
    const firstLink = events.findIndex((e) => e.type === 'TileChained');
    expect(events[firstLink + 1]).toMatchObject({ type: 'GoldChanged', reason: 'tile' });
  });

  it('wraps around the ring when landing', () => {
    const state = onBoard(begin(), { 0: 'gold_mine', 8: 'gate', 13: 'gold_mine', 15: 'gold_mine' }, { position: 12 });
    const { events } = move(state, 3);
    expect(eventsOf(events, 'TileChained').map((e) => [e.from, e.to])).toEqual([[15, 0], [15, 13]]);
  });

  it('a pair and a crit boost only the landed tile', () => {
    const state = onBoard(begin(), GOLD_ROW);
    const linkGolds = [Math.round(value('treasure_vault') * FIRST), Math.round(value('gold_mine') * FIRST), Math.round(value('gold_mine') * SECOND)];
    const paired = move({ ...state, rollHistory: [3] }, 3);
    expect(tileGolds(paired.events)).toEqual([value('gold_mine') * content.rules.rollCombos.pairMultiplier, ...linkGolds]);
    const rolled = applyAction(using, state, { type: 'roll' }).state;
    const crit = { ...rolled, turnState: { ...rolled.turnState, roll: 3, crit: true, tileBoost: content.rules.die.critMultiplier } };
    expect(tileGolds(play(crit, [{ type: 'move' }], using).events)).toEqual([value('gold_mine') * content.rules.die.critMultiplier, ...linkGolds]);
  });

  it('a chained recruit tile only gives XP: no new recruit, no revive, no rarity', () => {
    const base = begin(7);
    const warrior = base.team.find((u) => u.unitId === 'warrior');
    if (!warrior) throw new Error('no starting warrior');
    // Rich, so the turn stops at the upgrade offer before any fight.
    // Two-star links, so a share of their XP is still something.
    const LINK_STARS = 2;
    const board = onBoard({ ...base, team: [warrior], omen: 0.9999, gold: 1000 }, { 2: 'recruit_knight', 4: 'recruit_archer', 5: 'recruit_warrior' });
    const state = { ...board, board: board.board.map((t, i) => (i === 4 || i === 5 ? { ...t, stars: LINK_STARS } : t)) };
    const gained = Math.round(value('recruit_warrior', LINK_STARS) * SECOND);
    expect(gained).toBeGreaterThan(0);
    const { state: after, events } = move(state, 2);
    expect(eventsOf(events, 'TileChained').map((e) => [e.from, e.to])).toEqual([[2, 4], [4, 5]]);
    expect(eventsOf(events, 'UnitRecruited').map((e) => e.unitId)).toEqual(['knight']);
    expect(after.team.find((u) => u.uid === warrior.uid)).toMatchObject({ rarity: 'common', xp: warrior.xp + gained });
    expect(eventsOf(events, 'UnitRarityUp').every((e) => e.uid !== warrior.uid)).toBe(true);

    const fallenBoard = onBoard({ ...base, team: [{ ...warrior, hp: 0 }], gold: 1000 }, { 2: 'recruit_knight', 4: 'recruit_warrior' });
    const fallen = { ...fallenBoard, board: fallenBoard.board.map((t, i) => (i === 4 ? { ...t, stars: LINK_STARS } : t)) };
    const revived = move(fallen, 2);
    expect(eventsOf(revived.events, 'TileChained').map((e) => e.to)).toEqual([4]);
    expect(eventsOf(revived.events, 'UnitRevived')).toEqual([]);
    expect(revived.state.team.find((u) => u.uid === warrior.uid)).toMatchObject({ hp: 0, xp: warrior.xp });
  });

  it('team buffs chain at their own values', () => {
    const state = onBoard(begin(), { 4: 'buff_shield', 5: 'buff_attack', 7: 'mana_crystal' }, { gold: 1000 });
    const { events } = move(state, 5);
    expect(eventsOf(events, 'BuffApplied').map((e) => [e.kind, e.value])).toEqual([
      ['team_atk_pct', value('buff_attack')],
      ['team_atk_pct', Math.round(value('mana_crystal') * FIRST)],
      ['team_shield', Math.round(value('buff_shield') * FIRST)],
    ]);
  });

  it('is deterministic', () => {
    const state = onBoard(start(5, using), GOLD_ROW);
    expect(move(state, 3)).toEqual(move(state, 3));
  });
});

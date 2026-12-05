import { describe, expect, it } from 'vitest';
import { applyAction } from '../../src/sim/apply';
import { chainTargets } from '../../src/sim/chain';
import type { GameEvent, RunState } from '../../src/sim/types';
import { content, contentWith, eventsOf, forceMove, play, start } from './helpers';
import { RAW_CONTENT } from '../../src/data/content';

const { chain } = content.rules;
const [FIRST = 0, SECOND = 0] = chain.shares;
const FILLER = 'fate_deck';
const SIZE = 16;

/** A board of filler with the given tiles at the given indices (the gate stays at 0 unless overridden). */
function onBoard(state: RunState, tiles: Record<number, string>, extra: Partial<RunState> = {}): RunState {
  const board = Array.from({ length: SIZE }, (_, i) => ({ tileId: tiles[i] ?? (i === 0 ? 'gate' : FILLER), stars: 1, hazard: null as string | null }));
  return { ...state, board, ...extra };
}

function value(tileId: string, stars = 1): number {
  const effect = content.tiles[tileId]?.effect;
  if (!effect || !('values' in effect)) throw new Error(`${tileId} has no values`);
  return effect.values[stars - 1] ?? 0;
}

/** Gold deltas from the tile and its links, in order. */
const tileGolds = (events: GameEvent[]): number[] => eventsOf(events, 'GoldChanged').filter((e) => e.reason === 'tile').map((e) => e.delta);

const GOLD_ROW = { 1: 'heal_campfire', 2: 'gold_mine', 3: 'gold_mine', 4: 'treasure_vault', 5: 'gold_mine', 6: 'gold_mine' };

describe('chainTargets', () => {
  it('arcs outward both ways, nearest first, with decaying shares, stopping at another type', () => {
    const state = onBoard(start(1), GOLD_ROW);
    expect(chainTargets(content, state, 3)).toEqual([
      { index: 4, share: FIRST },
      { index: 2, share: FIRST },
      { index: 5, share: SECOND },
    ]);
  });

  it('stops at maxLinksPerSide', () => {
    const state = onBoard(start(1), { 4: 'gold_mine', 5: 'gold_mine', 6: 'gold_mine', 7: 'gold_mine', 8: 'gold_mine', 9: 'gold_mine' });
    expect(chainTargets(content, state, 6).map((l) => l.index)).toEqual([7, 5, 8, 4]);
    expect(chainTargets(content, state, 6)).toHaveLength(chain.maxLinksPerSide * 2);
  });

  it('wraps around the ring and never links a tile twice', () => {
    const state = onBoard(start(1), { 0: 'gold_mine', 1: 'gold_mine', 8: 'gate', 15: 'gold_mine' });
    expect(chainTargets(content, state, 0)).toEqual([
      { index: 1, share: FIRST },
      { index: 15, share: FIRST },
    ]);
    const tiny = { ...state, board: state.board.slice(0, 3).map((t) => ({ ...t, tileId: 'gold_mine' })) };
    expect(chainTargets(content, tiny, 0).map((l) => l.index)).toEqual([1, 2]);
  });

  it('links any tile of the same type, not only the same tile', () => {
    const state = onBoard(start(1), { 4: 'buff_shield', 5: 'buff_attack', 6: 'mana_crystal', 7: 'gold_mine' });
    expect(chainTargets(content, state, 5).map((l) => l.index)).toEqual([6, 4]);
    expect(chainTargets(content, state, 7)).toEqual([]);
  });

  it('is stopped by a tile that opens a choice or gives force dice, and never starts from one', () => {
    const state = onBoard(start(1), { 2: 'gold_mine', 3: 'bazaar', 4: 'gold_mine', 5: 'supply_cache', 6: 'gold_mine' });
    expect(chainTargets(content, state, 4)).toEqual([]);
    expect(chainTargets(content, state, 3)).toEqual([]);
  });

  it('never chains risk tiles', () => {
    const state = onBoard(start(1), { 3: 'risk_trap', 4: 'risk_ambush', 5: 'risk_trap' });
    expect(chainTargets(content, state, 4)).toEqual([]);
  });

  it('is stopped by a hazard that blocks a tile, starts nowhere from one, and passes a harmless one', () => {
    const base = onBoard(start(1), GOLD_ROW);
    const cursed = { ...base, board: base.board.map((t, i) => (i === 4 ? { ...t, hazard: 'curse' } : t)) };
    expect(chainTargets(content, cursed, 3).map((l) => l.index)).toEqual([2]);
    const cursedHere = { ...base, board: base.board.map((t, i) => (i === 3 ? { ...t, hazard: 'curse' } : t)) };
    expect(chainTargets(content, cursedHere, 3)).toEqual([]);
    const swamp = { ...base, board: base.board.map((t, i) => (i === 4 ? { ...t, hazard: 'swamp' } : t)) };
    expect(chainTargets(content, swamp, 3)).toEqual(chainTargets(content, base, 3));
  });

  it('skips a link whose share rounds to nothing but lets the arc run on', () => {
    const HALF = 0.5;
    const QUARTER = 0.25;
    const rules = { ...(RAW_CONTENT.rules as Record<string, unknown>), chain: { ...chain, maxLinksPerSide: 3, shares: [HALF, QUARTER, HALF] } };
    const using = contentWith({ rules });
    // A 1-star recruit tile gives 1 XP: half of it rounds up to 1, a quarter of it is nothing.
    const state = onBoard(start(1, using), { 2: 'recruit_knight', 3: 'recruit_warrior', 4: 'recruit_archer', 5: 'recruit_mage' });
    expect(Math.round(value('recruit_archer') * QUARTER)).toBe(0);
    expect(chainTargets(using, state, 2).map((l) => l.index)).toEqual([3, 5]);
  });

  it('leaves out a 1-star recruit link whose share of 1 XP rounds to nothing', () => {
    const state = onBoard(start(1), { 2: 'recruit_knight', 3: 'recruit_warrior' });
    const expected = Math.round(value('recruit_warrior') * FIRST) > 0 ? [3] : [];
    expect(chainTargets(content, state, 2).map((l) => l.index)).toEqual(expected);
  });
});

describe('landing on a chained tile', () => {
  it('applies each link at its own value times its share, announcing it first; the preview matches', () => {
    const state = onBoard(start(1), GOLD_ROW);
    const preview = chainTargets(content, state, 3);
    const { events } = forceMove(state, 3);
    expect(eventsOf(events, 'TileChained')).toEqual(preview.map((l) => ({ type: 'TileChained', from: 3, to: l.index, share: l.share })));
    expect(tileGolds(events)).toEqual([value('gold_mine'), Math.round(value('treasure_vault') * FIRST), Math.round(value('gold_mine') * FIRST), Math.round(value('gold_mine') * SECOND)]);
    const firstLink = events.findIndex((e) => e.type === 'TileChained');
    expect(events[firstLink + 1]).toMatchObject({ type: 'GoldChanged', reason: 'tile' });
  });

  it('wraps around the ring when landing', () => {
    const state = onBoard(start(1), { 0: 'gold_mine', 8: 'gate', 14: 'gold_mine', 15: 'gold_mine' }, { position: 12 });
    const { events } = forceMove(state, 3);
    expect(eventsOf(events, 'TileChained').map((e) => e.to)).toEqual([0, 14]);
  });

  it('a pair and a crit boost only the landed tile', () => {
    const state = onBoard(start(1), GOLD_ROW);
    const linkGolds = [Math.round(value('treasure_vault') * FIRST), Math.round(value('gold_mine') * FIRST), Math.round(value('gold_mine') * SECOND)];
    const paired = forceMove({ ...state, rollHistory: [3] }, 3);
    expect(tileGolds(paired.events)).toEqual([value('gold_mine') * content.rules.rollCombos.pairMultiplier, ...linkGolds]);
    const rolled = applyAction(content, state, { type: 'roll' }).state;
    const crit = { ...rolled, turnState: { ...rolled.turnState, roll: 3, crit: true, tileBoost: content.rules.die.critMultiplier } };
    expect(tileGolds(play(crit, [{ type: 'move' }]).events)).toEqual([value('gold_mine') * content.rules.die.critMultiplier, ...linkGolds]);
  });

  it('a chained recruit tile only gives XP: no new recruit, no revive, no rarity', () => {
    const base = start(7);
    const warrior = base.team.find((u) => u.unitId === 'warrior');
    if (!warrior) throw new Error('no starting warrior');
    // Rich, so the turn stops at the upgrade offer before any fight.
    // Two-star neighbours, so a share of their XP is still something.
    const LINK_STARS = 2;
    const board = onBoard({ ...base, team: [warrior], omen: 0.9999, gold: 1000 }, { 1: 'recruit_archer', 2: 'recruit_knight', 3: 'recruit_warrior' });
    const state = { ...board, board: board.board.map((t, i) => (i === 1 || i === 3 ? { ...t, stars: LINK_STARS } : t)) };
    const gained = Math.round(value('recruit_warrior', LINK_STARS) * FIRST);
    expect(gained).toBeGreaterThan(0);
    const { state: after, events } = forceMove(state, 2);
    expect(eventsOf(events, 'TileChained').map((e) => e.to)).toEqual([3, 1]);
    expect(eventsOf(events, 'UnitRecruited').map((e) => e.unitId)).toEqual(['knight']);
    expect(after.team.find((u) => u.uid === warrior.uid)).toMatchObject({ rarity: 'common', xp: warrior.xp + gained });
    expect(eventsOf(events, 'UnitRarityUp').every((e) => e.uid !== warrior.uid)).toBe(true);

    const fallenBoard = onBoard({ ...base, team: [{ ...warrior, hp: 0 }], gold: 1000 }, { 2: 'recruit_knight', 3: 'recruit_warrior' });
    const fallen = { ...fallenBoard, board: fallenBoard.board.map((t, i) => (i === 3 ? { ...t, stars: LINK_STARS } : t)) };
    const revived = forceMove(fallen, 2);
    expect(eventsOf(revived.events, 'TileChained').map((e) => e.to)).toEqual([3]);
    expect(eventsOf(revived.events, 'UnitRevived')).toEqual([]);
    expect(revived.state.team.find((u) => u.uid === warrior.uid)).toMatchObject({ hp: 0, xp: warrior.xp });
  });

  it('team buffs chain at their own values', () => {
    const state = onBoard(start(1), { 4: 'buff_shield', 5: 'buff_attack', 6: 'mana_crystal' }, { gold: 1000 });
    const { events } = forceMove(state, 5);
    expect(eventsOf(events, 'BuffApplied').map((e) => [e.kind, e.value])).toEqual([
      ['team_atk_pct', value('buff_attack')],
      ['team_atk_pct', Math.round(value('mana_crystal') * FIRST)],
      ['team_shield', Math.round(value('buff_shield') * FIRST)],
    ]);
  });

  it('is deterministic', () => {
    const state = onBoard(start(5), GOLD_ROW);
    expect(forceMove(state, 3)).toEqual(forceMove(state, 3));
  });
});

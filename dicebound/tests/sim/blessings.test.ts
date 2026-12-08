import { describe, expect, it } from 'vitest';
import { drawBlessings, grantBlessing } from '../../src/sim/blessings';
import { dustOf } from '../../src/sim/forge';
import { createRng } from '../../src/sim/rng';
import type { Blessing, GameEvent, RunState } from '../../src/sim/types';
import { content, eventsOf, start } from './helpers';

const S = content.spirits;

function grant(blessing: Blessing, state: RunState = start(4)): { state: RunState; events: GameEvent[] } {
  const next = structuredClone(state);
  const events: GameEvent[] = [];
  grantBlessing(content, next, createRng(1), blessing, events);
  return { state: next, events };
}

const offerOf = (state: RunState, spirit: 'spirit_triple' | 'spirit_straight' | 'spirit_jackpot', seed = 1): Blessing[] => drawBlessings(content, structuredClone(state), createRng(seed), spirit);

describe('blessing grants', () => {
  it('gold, force dice, rerolls, nudges', () => {
    const base = start(4);
    expect(grant({ blessingId: 'b', kind: 'gold', value: 30 }).state.gold).toBe(base.gold + 30);
    expect(grant({ blessingId: 'b', kind: 'force_die', value: 2 }).state.forceDice).toBe(base.forceDice + 2);
    expect(grant({ blessingId: 'b', kind: 'rerolls', value: 3 }).state.rerollsLeft).toBe(base.rerollsLeft + 3);
    const nudged = grant({ blessingId: 'b', kind: 'nudges', value: 2 });
    expect(nudged.state.nudges).toBe(base.nudges + 2);
    expect(eventsOf(nudged.events, 'NudgesChanged')).toEqual([{ type: 'NudgesChanged', delta: 2, total: base.nudges + 2 }]);
  });

  it('team heal and team xp', () => {
    const hurt = start(4);
    for (const unit of hurt.team) unit.hp = 1;
    const healed = grant({ blessingId: 'b', kind: 'heal_pct', value: 25 }, hurt);
    expect(healed.state.team.every((u) => u.hp > 1)).toBe(true);
    const xp = grant({ blessingId: 'b', kind: 'xp_all', value: 2 });
    expect(xp.state.team.every((u, i) => u.xp === (start(4).team[i]?.xp ?? 0) + 2)).toBe(true);
  });

  it('skill levels on the named classes, dust of the named kind', () => {
    const unitId = start(4).team[0]?.unitId ?? '';
    const raised = grant({ blessingId: 'b', kind: 'skill_level', value: 2, classes: [unitId] });
    expect(raised.state.skillLevels[unitId]).toBe((start(4).skillLevels[unitId] ?? 1) + 2);
    expect(eventsOf(raised.events, 'SkillLevelUp').every((e) => e.source === 'spirit')).toBe(true);
    const dust = grant({ blessingId: 'b', kind: 'dust', dust: 'gem', value: 4 });
    expect(dustOf(dust.state).gem).toBe(4);
    expect(eventsOf(dust.events, 'DustGained')).toEqual([{ type: 'DustGained', dust: 'gem', amount: 4, source: 'spirit' }]);
  });

  it('an item of the blessed rarity', () => {
    const { events } = grant({ blessingId: 'b', kind: 'item', rarity: 'legendary' });
    expect(eventsOf(events, 'ItemDropped')[0]).toMatchObject({ source: 'gift', item: { rarity: 'legendary' } });
  });

  it('tile stars (one per listed index, never past the top), and the die face on its side', () => {
    const { state, events } = grant({ blessingId: 'b', kind: 'tile_upgrade', tiles: [1, 1, 1] });
    expect(state.board[1]?.stars).toBe(content.rules.maxStars);
    expect(eventsOf(events, 'TileUpgraded')).toHaveLength(content.rules.maxStars - 1);
    const face = grant({ blessingId: 'b', kind: 'die_face', faceId: 'gold', face: 2 });
    expect(face.state.dieFaces[2 - content.rules.die.min]).toBe('gold');
    expect(eventsOf(face.events, 'FacePlaced')).toEqual([{ type: 'FacePlaced', face: 2, faceId: 'gold' }]);
  });

  it('a heart, or its gold when the hearts are full; a relic; a charm', () => {
    const base = start(4);
    const low = { ...base, hearts: base.hearts - 1 };
    expect(grant({ blessingId: 'b', kind: 'heart', value: 1, gold: 80, full: false }, low).state.hearts).toBe(base.hearts);
    const full = grant({ blessingId: 'b', kind: 'heart', value: 1, gold: 80, full: true });
    expect([full.state.hearts, full.state.gold]).toEqual([base.hearts, base.gold + 80]);
    expect(grant({ blessingId: 'b', kind: 'relic', relicId: 'war_drum' }).state.relics).toEqual(['war_drum']);
    expect(grant({ blessingId: 'b', kind: 'charm', charmId: 'echo_bell' }).state.charms).toEqual(['echo_bell']);
  });
});

describe('blessing offers', () => {
  it('draw the offer size from the pool without repeats, at the lap band values', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const offer = offerOf(start(4), 'spirit_triple', seed);
      expect(offer).toHaveLength(S.triple.offer);
      expect(new Set(offer.map((b) => b.blessingId)).size).toBe(offer.length);
      expect(offerOf(start(4), 'spirit_jackpot', seed)).toHaveLength(S.jackpotSpirit.offer);
    }
    const late = { ...start(4), lap: 5 };
    const gold = (lapState: RunState): number | undefined => {
      for (let seed = 1; seed <= 50; seed++) {
        const b = offerOf(lapState, 'spirit_triple', seed).find((x) => x.kind === 'gold');
        if (b && b.kind === 'gold') return b.value;
      }
      return undefined;
    };
    const pool = S.triple.pool.find((b) => b.kind === 'gold');
    const values = pool && 'values' in pool ? pool.values : [];
    expect([gold(start(4)), gold(late)]).toEqual([values[0], values[1]]);
  });

  it('skip blessings with nothing to give: no blank side, no relic left, no tile below the top star, hearts full', () => {
    const state = start(4);
    state.dieFaces = state.dieFaces.map(() => 'star');
    state.relics = Object.keys(content.relics);
    for (const tile of state.board) tile.stars = content.rules.maxStars;
    for (let seed = 1; seed <= 20; seed++) {
      const kinds = offerOf(state, 'spirit_jackpot', seed).map((b) => b.kind);
      expect(kinds).not.toContain('die_face');
      expect(kinds).not.toContain('relic');
      expect(kinds).not.toContain('tile_upgrade');
      const heart = offerOf(state, 'spirit_jackpot', seed).find((b) => b.kind === 'heart');
      if (heart?.kind === 'heart') expect(heart.full).toBe(true);
    }
  });

  it('a die face goes on the lowest blank side that is not the crit side', () => {
    const state = start(4);
    state.dieFaces[0] = 'gold';
    for (let seed = 1; seed <= 30; seed++) {
      const face = offerOf(state, 'spirit_triple', seed).find((b) => b.kind === 'die_face');
      if (face?.kind === 'die_face') expect(face.face).toBe(2);
    }
  });
});

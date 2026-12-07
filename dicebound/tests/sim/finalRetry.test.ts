import { describe, expect, it } from 'vitest';
import { RAW_CONTENT } from '../../src/data/content';
import type { RunState } from '../../src/sim/types';
import { makeEnemy } from '../../src/sim/waves';
import { content, contentWith, eventsOf, forceMove, start } from './helpers';

const GOLD_TILE = 2;
const ATK_PCT = 20;
const HP_PCT = 30;
const PERCENT = 100;
/** The base stat is itself rounded, so a scaled value may differ by one from the exact product. */
const ROUNDING = 1;
const GUARDIAN = 'dice_demon';
const FORM = 'dice_demon_awakened';

const withRetry = (atkPctPerRetry: number, hpPctPerRetry: number) =>
  contentWith({ rules: { ...(RAW_CONTENT.rules as Record<string, unknown>), finalGateRetry: { atkPctPerRetry, hpPctPerRetry } } });
const scaledContent = withRetry(ATK_PCT, HP_PCT);

/** A team that dies at once, standing on the last lap's gate with every heart. */
function doomedAtFinalGate(using = scaledContent): RunState {
  const base = start(1, using);
  return { ...base, lap: using.laps.length, position: base.board.length - 1, hearts: 3, team: base.team.map((u) => ({ ...u, hp: 1 })) };
}

describe('final gate retries make the guardian stronger', () => {
  it('ships a positive scaling for both stats', () => {
    expect(content.rules.finalGateRetry.atkPctPerRetry).toBeGreaterThan(0);
    expect(content.rules.finalGateRetry.hpPctPerRetry).toBeGreaterThan(0);
  });

  it('retry n adds n times the percentage to the guardian (cumulative, not compounding)', () => {
    const state: RunState = { ...start(1, scaledContent), lap: scaledContent.laps.length };
    const first = makeEnemy(scaledContent, state, GUARDIAN);
    for (const retry of [1, 2, 3]) {
      const later = makeEnemy(scaledContent, { ...state, gateRetry: retry }, GUARDIAN);
      expect(Math.abs(later.hp - first.hp * (1 + (retry * HP_PCT) / PERCENT))).toBeLessThanOrEqual(ROUNDING);
      expect(Math.abs(later.atk - first.atk * (1 + (retry * ATK_PCT) / PERCENT))).toBeLessThanOrEqual(ROUNDING);
    }
  });

  it('the second fight has a tougher guardian than the first, the third than the second', () => {
    const { state, events } = forceMove(doomedAtFinalGate(), GOLD_TILE, scaledContent);
    const fights = eventsOf(events, 'GateFightStarted');
    expect(fights).toHaveLength(3);
    const hp = fights.map((f) => f.enemies.find((e) => e.monsterId === GUARDIAN)?.hp ?? 0);
    expect(hp[0]).toBeGreaterThan(0);
    expect(hp[1]).toBeGreaterThan(hp[0] ?? Infinity);
    expect(hp[2]).toBeGreaterThan(hp[1] ?? Infinity);
    expect(Math.abs((hp[1] ?? 0) - (hp[0] ?? 0) * (1 + HP_PCT / PERCENT))).toBeLessThanOrEqual(ROUNDING);
    expect(Math.abs((hp[2] ?? 0) - (hp[0] ?? 0) * (1 + (2 * HP_PCT) / PERCENT))).toBeLessThanOrEqual(ROUNDING);
    expect(state.gateRetry).toBeUndefined();
  });

  it('the event carries the retry number and the percentages applied', () => {
    const { events } = forceMove(doomedAtFinalGate(), GOLD_TILE, scaledContent);
    expect(eventsOf(events, 'FinalGateRetry')).toEqual([
      { type: 'FinalGateRetry', hearts: 2, retry: 1, atkPct: ATK_PCT, hpPct: HP_PCT },
      { type: 'FinalGateRetry', hearts: 1, retry: 2, atkPct: 2 * ATK_PCT, hpPct: 2 * HP_PCT },
    ]);
  });

  it('a form or summon made during a retry is scaled too', () => {
    const state: RunState = { ...start(1, scaledContent), lap: scaledContent.laps.length };
    const plain = makeEnemy(scaledContent, state, FORM);
    const retried = makeEnemy(scaledContent, { ...state, gateRetry: 2 }, FORM);
    expect(Math.abs(retried.hp - plain.hp * (1 + (2 * HP_PCT) / PERCENT))).toBeLessThanOrEqual(ROUNDING);
    expect(Math.abs(retried.atk - plain.atk * (1 + (2 * ATK_PCT) / PERCENT))).toBeLessThanOrEqual(ROUNDING);
  });

  it('a lost gate on an earlier lap is never scaled and never retried', () => {
    const base = start(1, scaledContent);
    const weak: RunState = { ...base, lap: 1, position: base.board.length - 1, hearts: 3, team: base.team.map((u) => ({ ...u, hp: 1 })) };
    const { state, events } = forceMove(weak, GOLD_TILE, scaledContent);
    expect(eventsOf(events, 'FinalGateRetry')).toHaveLength(0);
    expect(eventsOf(events, 'GateFightStarted')).toHaveLength(1);
    expect(state.gateRetry).toBeUndefined();
    expect(makeEnemy(scaledContent, { ...base, lap: 1 }, 'sand_wolf')).toEqual(makeEnemy(withRetry(0, 0), { ...base, lap: 1 }, 'sand_wolf'));
  });

  it('with both percentages at 0 every retry fights the same guardian', () => {
    const flat = withRetry(0, 0);
    const fights = eventsOf(forceMove(doomedAtFinalGate(flat), GOLD_TILE, flat).events, 'GateFightStarted');
    expect(fights).toHaveLength(3);
    expect(new Set(fights.map((f) => JSON.stringify(f.enemies.map((e) => e.hp)))).size).toBe(1);
  });
});

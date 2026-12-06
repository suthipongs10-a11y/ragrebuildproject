import { describe, expect, it } from 'vitest';
import { SaveService } from '../../src/app/save';
import { migrateSpireSave, parseSpireSave, serializeSpireSave, SPIRE_RUN_FILE, SPIRE_SAVE_VERSION } from '../../src/app/spireSave';
import { loadSpireContent } from '../../src/data/spireContent';
import { MemoryStore } from '../../src/platform/storage';
import { createRng } from '../../src/sim/rng';
import { applySpireAction, createSpireRun } from '../../src/sim/spire/apply';
import { smartSpireBot } from '../../src/sim/spire/bot';
import type { SpireState } from '../../src/sim/spire/types';

const content = loadSpireContent();
const ACTIONS = 40;

/** Plays a run forward with the bot, returning the state after each applied action. */
function play(from: SpireState, actions: number, seed = 7): SpireState[] {
  const rng = createRng(seed);
  const out: SpireState[] = [];
  let state = from;
  while (out.length < actions && state.phase !== 'ended') {
    for (const action of smartSpireBot(content, state, rng)) {
      state = applySpireAction(content, state, action).state;
      out.push(state);
      if (out.length >= actions || state.phase === 'ended') break;
    }
  }
  return out;
}

const fresh = (): SpireState => createSpireRun(content, 123).state;
const file = (mutate: (s: Record<string, unknown>) => void, version = SPIRE_SAVE_VERSION): string => {
  const state = structuredClone(fresh()) as unknown as Record<string, unknown>;
  mutate(state);
  return JSON.stringify({ saveVersion: version, state });
};

describe('spire save round trip', () => {
  it('restores the exact state and continues identically', () => {
    const states = play(fresh(), ACTIONS);
    const mid = states[ACTIONS - 1] as SpireState;
    const loaded = parseSpireSave(content, serializeSpireSave(mid));
    expect(loaded).toEqual(mid);
    // Same bot seed on both branches: the saved rng makes the futures identical.
    const unsaved = play(mid, ACTIONS, 99);
    const resumed = play(loaded as SpireState, ACTIONS, 99);
    expect(resumed).toEqual(unsaved);
  });

  it('accepts every mid-run state the bot passes through', () => {
    for (const state of play(fresh(), ACTIONS)) {
      if (state.phase !== 'ended') expect(parseSpireSave(content, serializeSpireSave(state))).toEqual(state);
    }
  });

  it('never offers a finished run', () => {
    const ended = { ...fresh(), phase: 'ended' as const };
    expect(parseSpireSave(content, serializeSpireSave(ended))).toBeNull();
  });

  it('migration from version 1 is the identity', () => {
    const state = fresh();
    expect(migrateSpireSave({ saveVersion: 1, state })).toBe(state);
  });
});

describe('damaged spire saves are "no save"', () => {
  const good = serializeSpireSave(fresh());
  const cases: Array<[string, string | null]> = [
    ['missing', null],
    ['empty string', ''],
    ['empty object', '{}'],
    ['not json', 'hello'],
    ['truncated', good.slice(0, good.length / 2)],
    ['wrong mode', file((s) => { s['mode'] = 'board'; })],
    ['unknown phase', file((s) => { s['phase'] = 'nope'; })],
    ['team not an array', file((s) => { s['team'] = 'x'; })],
    ['unknown hero', file((s) => { (s['team'] as Array<Record<string, unknown>>)[0]!['id'] = 'ghost'; })],
    ['unknown item', file((s) => { (s['team'] as Array<Record<string, unknown>>)[0]!['item'] = 'ghost_item'; })],
    ['unknown die', file((s) => { (s['dice'] as Array<Record<string, unknown>>)[0]!['type'] = 'ghost_die'; })],
    ['unknown relic', file((s) => { s['relics'] = ['ghost_relic']; })],
    ['unknown enemy', file((s) => { ((s['combat'] as Record<string, unknown>)['enemies'] as Array<Record<string, unknown>>)[0]!['id'] = 'ghost_foe'; })],
    ['combat phase without a fight', file((s) => { s['combat'] = null; })],
    ['future version', file(() => undefined, SPIRE_SAVE_VERSION + 1)],
    ['version 0', file(() => undefined, 0)],
  ];
  it.each(cases)('%s', (_name, text) => {
    expect(() => parseSpireSave(content, text)).not.toThrow();
    expect(parseSpireSave(content, text)).toBeNull();
  });

  it('SaveService reads, clears and ignores garbage without throwing', async () => {
    const store = new MemoryStore();
    const save = new SaveService(store);
    const state = fresh();
    await save.saveSpireRun(state);
    expect(store.files.has(SPIRE_RUN_FILE)).toBe(true);
    expect(await save.loadSpireRun(content)).toEqual(state);
    store.files.set(SPIRE_RUN_FILE, '}{');
    expect(await save.loadSpireRun(content)).toBeNull();
    await save.saveSpireRun(state);
    await save.clearSpireRun();
    expect(await save.loadSpireRun(content)).toBeNull();
  });
});

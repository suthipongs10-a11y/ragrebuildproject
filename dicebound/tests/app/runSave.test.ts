import { describe, expect, it } from 'vitest';
import { migrateRun, RUN_SAVE_VERSION, SaveService } from '../../src/app/save';
import { loadContent } from '../../src/data/content';
import { MemoryStore } from '../../src/platform/storage';
import { applyAction } from '../../src/sim/apply';
import { createRun } from '../../src/sim/run';
import type { RunState } from '../../src/sim/types';

const content = loadContent();
const ROAMER_FIELDS = ['bounty', 'wanderers', 'hareLap', 'giftOffer', 'giftPicks'] as const;
const LAST_VERSION_WITHOUT_ROAMERS = 9;

/** A run as the build before the purse and the wanderers saved it: the same state without their fields. */
function oldRun(): Record<string, unknown> {
  const state = structuredClone(createRun(content, 5, { startCharmOffer: false }).state) as unknown as Record<string, unknown>;
  for (const key of ROAMER_FIELDS) delete state[key];
  return state;
}

async function load(text: string): Promise<RunState | null> {
  const store = new MemoryStore();
  store.files.set('run.json', text);
  return new SaveService(store).loadRun();
}

describe('run save migration', () => {
  it(`brings a version ${LAST_VERSION_WITHOUT_ROAMERS} run up with no purse and no wanderers, and it plays on`, async () => {
    const loaded = await load(JSON.stringify({ saveVersion: LAST_VERSION_WITHOUT_ROAMERS, state: oldRun() }));
    expect(loaded).not.toBeNull();
    expect(loaded).toMatchObject({ bounty: null, wanderers: [], hareLap: 0, giftOffer: [], giftPicks: 0 });
    expect(() => applyAction(content, loaded!, { type: 'roll' })).not.toThrow();
  });

  it('brings a version 10 run up without spirits (made at its next combo) and keeps an open hare gift a hare gift', async () => {
    const plain = structuredClone(createRun(content, 5, { startCharmOffer: false }).state) as unknown as Record<string, unknown>;
    delete plain['spirits'];
    delete plain['giftSource'];
    const loaded = await load(JSON.stringify({ saveVersion: 10, state: plain }));
    expect(loaded).toMatchObject({ spirits: null, giftSource: null });
    // A triple on the loaded run makes the spirit state from the run seed.
    const rolled = applyAction(content, loaded!, { type: 'roll' }).state;
    const value = rolled.turnState.roll ?? 1;
    const moved = applyAction(content, { ...rolled, rollHistory: [value, value] }, { type: 'move' }).state;
    expect(moved.spirits).not.toBeNull();
    const hare = { ...plain, phase: 'gift', giftOffer: [{ kind: 'force_die', value: 1 }], giftPicks: 1 };
    expect(migrateRun({ saveVersion: 10, state: hare as unknown as RunState })).toMatchObject({ giftSource: 'hare' });
  });

  it('round-trips a current run unchanged', async () => {
    const store = new MemoryStore();
    const saves = new SaveService(store);
    const state = createRun(content, 9, { startCharmOffer: false }).state;
    await saves.saveRun(state);
    expect(await saves.loadRun()).toEqual(state);
    expect(JSON.parse(store.files.get('run.json') ?? '{}').saveVersion).toBe(RUN_SAVE_VERSION);
  });

  it('drops runs too old to migrate, from a newer build, or not runs at all', () => {
    expect(migrateRun({ saveVersion: LAST_VERSION_WITHOUT_ROAMERS - 1, state: oldRun() as unknown as RunState })).toBeNull();
    expect(migrateRun({ saveVersion: RUN_SAVE_VERSION + 1, state: oldRun() as unknown as RunState })).toBeNull();
    expect(migrateRun({ saveVersion: RUN_SAVE_VERSION })).toBeNull();
    expect(migrateRun({})).toBeNull();
  });
});

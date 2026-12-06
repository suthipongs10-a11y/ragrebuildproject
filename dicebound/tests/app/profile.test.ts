import { describe, expect, it } from 'vitest';
import { available, defaultProfile, migrateProfile, recordRun, recordSeen, SAVE_VERSION } from '../../src/app/profile';
import { SaveService } from '../../src/app/save';
import { loadContent } from '../../src/data/content';
import { MemoryStore } from '../../src/platform/storage';
import { createRun } from '../../src/sim/run';

const content = loadContent();

describe('unlocks', () => {
  it('a fresh profile has one leader, one board and a starter reward pool', () => {
    const profile = defaultProfile();
    expect(available(content, profile, 'leader')).toEqual(['captain']);
    expect(available(content, profile, 'board')).toEqual(['classic']);
    expect(available(content, profile, 'face')).toEqual(['star', 'gold', 'double']);
    expect(available(content, profile, 'tile')).not.toContain('grimoire');
  });

  it('reaching act 2 unlocks the gambler, and says so once', () => {
    const profile = defaultProfile();
    const first = recordRun(content, profile, { won: false, lap: 4, ascension: 0 });
    expect(first.unlocked.map((u) => u.id)).toEqual(['leader_gambler', 'tile_mana_crystal', 'face_warp']);
    expect(available(content, profile, 'leader')).toContain('gambler');
    expect(recordRun(content, profile, { won: false, lap: 4, ascension: 0 }).unlocked).toEqual([]);
  });

  it('a win unlocks everything gated on winning and opens the next ascension', () => {
    const profile = defaultProfile();
    const result = recordRun(content, profile, { won: true, lap: 10, ascension: 0 });
    expect(result.ascensionUp).toBe(true);
    expect(profile.ascensionUnlocked).toBe(1);
    expect(available(content, profile, 'board')).toContain('crossroads');
    // Winning below your top level does not open another one.
    expect(recordRun(content, profile, { won: true, lap: 10, ascension: 0 }).ascensionUp).toBe(false);
  });

  it('unlocks never change numbers: a run only takes pools and options from the profile', () => {
    const plain = createRun(content, 5).state;
    const limited = createRun(content, 5, { rewardTiles: ['gold_mine'], rewardFaces: ['star'] }).state;
    expect(limited.team).toEqual(plain.team);
    expect(limited.gold).toBe(plain.gold);
    expect(limited.rewardTiles).toEqual(['gold_mine']);
  });
});

describe('ascension', () => {
  it('stacks every level up to the chosen one', () => {
    const normal = createRun(content, 9).state;
    const hard = createRun(content, 9, { ascension: 4 }).state;
    expect(hard.gold).toBe(normal.gold - 15);
    expect(hard.rerollsLeft).toBe(normal.rerollsLeft - 1);
    expect(hard.enemies[0]?.maxHp).toBeGreaterThan(normal.enemies[0]?.maxHp ?? 0);
    expect(createRun(content, 9, { ascension: 10 }).state.hearts).toBe(normal.hearts - 1);
  });
});

describe('collection book', () => {
  it('records monsters and tiles the player has met', () => {
    const profile = defaultProfile();
    const { state, events } = createRun(content, 3);
    expect(recordSeen(profile, events, state.board.map((t) => t.tileId))).toBe(true);
    expect(profile.seen.monsters.length).toBeGreaterThan(0);
    expect(profile.seen.tiles).toContain('gate');
    expect(recordSeen(profile, events, state.board.map((t) => t.tileId))).toBe(false);
  });
});

describe('save files', () => {
  it('round-trips the profile and a run in progress', async () => {
    const save = new SaveService(new MemoryStore());
    const profile = { ...defaultProfile(), wins: 3 };
    await save.saveProfile(profile);
    expect((await save.loadProfile()).wins).toBe(3);
    const { state } = createRun(content, 11);
    await save.saveRun(state);
    expect(await save.loadRun()).toEqual(state);
    await save.clearRun();
    expect(await save.loadRun()).toBeNull();
  });

  it('survives a corrupt profile by starting fresh, and flags it', async () => {
    const store = new MemoryStore();
    store.files.set('profile.json', '{ this is not json');
    const save = new SaveService(store);
    expect(await save.loadProfile()).toEqual(defaultProfile());
    expect(save.profileWasReset).toBe(true);
  });

  it('ignores a corrupt or finished run instead of offering it', async () => {
    const store = new MemoryStore();
    store.files.set('run.json', '}}');
    expect(await new SaveService(store).loadRun()).toBeNull();
    const ended = { ...createRun(content, 1).state, phase: 'ended' as const };
    await new SaveService(store).saveRun(ended);
    expect(await new SaveService(store).loadRun()).toBeNull();
  });

  it('fills in fields a newer build added and refuses saves from the future', () => {
    const old = { saveVersion: SAVE_VERSION, wins: 2, settings: { masterVolume: 0.1 } };
    const migrated = migrateProfile(old);
    expect(migrated.wins).toBe(2);
    expect(migrated.settings.masterVolume).toBe(0.1);
    expect(migrated.settings.sfxVolume).toBe(defaultProfile().settings.sfxVolume);
    expect(() => migrateProfile({ saveVersion: SAVE_VERSION + 1 })).toThrow(/newer build/);
  });
});

describe('chip tree perks', () => {
  it('a save from before the tree gets an empty perk list, and the array is copied', () => {
    const old = { ...defaultProfile(), saveVersion: SAVE_VERSION } as Record<string, unknown>;
    delete old['perks'];
    expect(migrateProfile(old).perks).toEqual([]);
    const source = { ...defaultProfile(), perks: ['dice_1'] };
    const copy = migrateProfile(source);
    expect(copy.perks).toEqual(['dice_1']);
    expect(copy.perks).not.toBe(source.perks);
  });
});

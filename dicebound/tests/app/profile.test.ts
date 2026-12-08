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
  it('a current save missing the tree fields gets empty ones, and the arrays are copied', () => {
    const old = { ...defaultProfile(), saveVersion: SAVE_VERSION } as Record<string, unknown>;
    delete old['perks'];
    delete old['forks'];
    expect(migrateProfile(old).perks).toEqual([]);
    expect(migrateProfile(old).forks).toEqual({});
    const source = { ...defaultProfile(), perks: ['dice_hands'], forks: { dice_hands: 'b' as const } };
    const copy = migrateProfile(source);
    expect(copy.perks).toEqual(['dice_hands']);
    expect(copy.perks).not.toBe(source.perks);
    expect(copy.forks).toEqual({ dice_hands: 'b' });
    expect(copy.forks).not.toBe(source.forks);
  });
});

describe('profile v3 -> v4: the rebuilt Bone Chip tree', () => {
  const v3 = (perks: unknown, shards = 7): Record<string, unknown> => ({ saveVersion: 3, runs: 5, wins: 1, bestLap: 9, shards, perks, mapWins: { classic: { normal: 1 } }, seen: { monsters: [], relics: [], tiles: [], faces: [] }, tips: [], settings: {} });

  it('refunds the full cost of every old perk, clears them and sets up forks', () => {
    // dice_1 5 + dice_2 10 + dice_3 18 + team_1 5 + fort_6 60 = 98
    const profile = migrateProfile(v3(['dice_1', 'dice_2', 'dice_3', 'team_1', 'fort_6']));
    expect(profile.saveVersion).toBe(SAVE_VERSION);
    expect(profile.shards).toBe(7 + 98);
    expect(profile.chipRefund).toBe(98);
    expect(profile.perks).toEqual([]);
    expect(profile.forks).toEqual({});
    expect(profile.mapWins).toEqual({ classic: { normal: 1 } });
  });

  it('a full v1 tree refunds all 644 chips', () => {
    const all = ['dice', 'team', 'loot', 'fort'].flatMap((b) => [1, 2, 3, 4, 5, 6].map((n) => `${b}_${n}`));
    expect(migrateProfile(v3(all, 0)).shards).toBe(644);
  });

  it('nothing bought: no refund and no notice', () => {
    const profile = migrateProfile(v3([]));
    expect(profile.shards).toBe(7);
    expect(profile.chipRefund).toBe(0);
    expect(migrateProfile(v3(undefined)).chipRefund).toBe(0);
  });

  it('ignores ids it does not know and junk in the list', () => {
    expect(migrateProfile(v3(['dice_1', 'nope', 42])).chipRefund).toBe(5);
  });

  it('an older save walks through every step and lands on v4 with no refund', () => {
    const v2 = { saveVersion: 2, runs: 1, wins: 0, bestLap: 3, shards: 12, seen: { monsters: [], relics: [], tiles: [], faces: [] }, tips: [], settings: {} };
    const profile = migrateProfile(v2);
    expect(profile.shards).toBe(12);
    expect(profile.chipRefund).toBe(0);
    expect(profile.forks).toEqual({});
  });

  it('a v4 save is not refunded twice', () => {
    const once = migrateProfile(v3(['dice_1']));
    const again = migrateProfile(JSON.parse(JSON.stringify({ ...once, chipRefund: 0 })));
    expect(again.shards).toBe(once.shards);
    expect(again.chipRefund).toBe(0);
  });
});

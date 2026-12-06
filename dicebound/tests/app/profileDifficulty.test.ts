import { describe, expect, it } from 'vitest';
import { defaultProfile, migrateProfile, recordRun, SAVE_VERSION } from '../../src/app/profile';
import { loadContent } from '../../src/data/content';
import { difficultyUnlocked, runShards } from '../../src/sim/difficulty';

const content = loadContent();

describe('difficulty progress in the profile', () => {
  it('migrates a v1 profile without losing anything; its wins count as Normal wins', () => {
    const v1 = { saveVersion: 1, runs: 9, wins: 2, bestLap: 11, ascensionUnlocked: 2, seen: { monsters: ['bat'], relics: [], tiles: [], faces: [] }, tips: ['roll'], settings: { language: 'th' } };
    const profile = migrateProfile(v1);
    expect(profile.saveVersion).toBe(SAVE_VERSION);
    expect(profile).toMatchObject({ runs: 9, wins: 2, bestLap: 11, ascensionUnlocked: 2, tips: ['roll'], shards: 0, difficultyWins: { normal: 2 } });
    expect(profile.seen.monsters).toEqual(['bat']);
    expect(profile.settings.language).toBe('th');
    expect(difficultyUnlocked(content, profile, 'hard')).toBe(true);
    expect(difficultyUnlocked(content, migrateProfile({ ...v1, wins: 0 }), 'hard')).toBe(false);
  });

  it('banks shards for every run and opens the next level on a win', () => {
    const profile = defaultProfile();
    const lost = recordRun(content, profile, { won: false, lap: 5, ascension: 0 });
    expect(lost.shards).toBe(runShards(content, 'normal', false, 5).shards);
    expect(lost.difficultyUnlocked).toBeNull();
    const won = recordRun(content, profile, { won: true, lap: 10, ascension: 0, difficulty: 'normal' });
    expect(won.difficultyUnlocked).toBe('hard');
    expect(profile.shards).toBe(lost.shards + won.shards);
    expect(recordRun(content, profile, { won: true, lap: 10, ascension: 0 }).difficultyUnlocked).toBeNull();
    const hard = recordRun(content, profile, { won: true, lap: 15, ascension: 0, difficulty: 'hard' });
    expect(hard.difficultyUnlocked).toBe('hell');
    expect(profile.difficultyWins).toEqual({ normal: 2, hard: 1 });
  });
});

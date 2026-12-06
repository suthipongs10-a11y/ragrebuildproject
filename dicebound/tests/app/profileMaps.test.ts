import { describe, expect, it } from 'vitest';
import { available, defaultProfile, migrateProfile, recordRun, SAVE_VERSION } from '../../src/app/profile';
import { loadContent } from '../../src/data/content';
import { mapUnlocked } from '../../src/sim/maps';

const content = loadContent();

describe('maps in the profile', () => {
  it('migrates a v2 profile: its wins were all on the original map', () => {
    const v2 = { saveVersion: 2, runs: 4, wins: 1, bestLap: 11, ascensionUnlocked: 1, difficultyWins: { normal: 1 }, shards: 30, seen: { monsters: [], relics: [], tiles: [], faces: [] }, tips: [], settings: {} };
    const profile = migrateProfile(v2);
    expect(profile.saveVersion).toBe(SAVE_VERSION);
    expect(profile.mapWins).toEqual({ classic: { normal: 1 } });
    expect(profile).toMatchObject({ runs: 4, wins: 1, shards: 30, difficultyWins: { normal: 1 } });
    expect(mapUnlocked(content, profile, 'gale_road')).toBe(true);
    expect(mapUnlocked(content, migrateProfile({ ...v2, wins: 0, difficultyWins: {} }), 'gale_road')).toBe(false);
  });

  it('Gale Road opens with the first Normal win on the original map, and only that', () => {
    const profile = defaultProfile();
    expect(mapUnlocked(content, profile, 'classic')).toBe(true);
    expect(mapUnlocked(content, profile, 'gale_road')).toBe(false);
    expect(recordRun(content, profile, { won: false, lap: 10, ascension: 0 }).mapsUnlocked).toEqual([]);
    const won = recordRun(content, profile, { won: true, lap: 10, ascension: 0, difficulty: 'normal' });
    expect(won.mapsUnlocked).toEqual(['gale_road']);
    expect(mapUnlocked(content, profile, 'gale_road')).toBe(true);
    expect(recordRun(content, profile, { won: true, lap: 10, ascension: 0 }).mapsUnlocked).toEqual([]);
    recordRun(content, profile, { won: true, lap: 10, ascension: 0, map: 'gale_road' });
    expect(profile.mapWins).toEqual({ classic: { normal: 2 }, gale_road: { normal: 1 } });
  });

  it('the Gale Road board comes with its map, never with the board picker', () => {
    const veteran = { ...defaultProfile(), wins: 5, bestLap: 11 };
    expect(available(content, veteran, 'board')).not.toContain('gale_road');
  });
});

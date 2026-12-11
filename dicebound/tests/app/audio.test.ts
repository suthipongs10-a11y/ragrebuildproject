import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AudioManifest } from '../../src/app/audioManifest';
import { MUSIC_TUNING, SFX_TUNING } from '../../src/app/audioTuning';
import { creditPages } from '../../src/app/credits';
import { setLocale } from '../../src/app/i18n';
import { boardTrack, fightTrack, settledTrack } from '../../src/app/musicDirector';
import { loadContent } from '../../src/data/content';
import { runLaps } from '../../src/sim/difficulty';
import { createRun } from '../../src/sim/run';

const content = loadContent();
const manifest = JSON.parse(readFileSync(new URL('../../assets/audio/audio.json', import.meta.url), 'utf8')) as AudioManifest;
const synth = JSON.parse(readFileSync(new URL('../../assets/audio/index.json', import.meta.url), 'utf8')) as string[];

describe('audio manifest', () => {
  it('has a file (or a synthesised fallback) for every sound the game asks for', () => {
    const asked = [...Object.values(SFX_TUNING.attack), SFX_TUNING.teamAttack, SFX_TUNING.enemyAttack, SFX_TUNING.areaAttack, SFX_TUNING.blocked, 'victory', 'defeat', 'boss_roar', 'sword_draw', 'monster_die', 'ultimate', 'skill_cast', 'equip', 'reward'];
    for (const id of asked) expect(id in manifest.sfx || synth.includes(id), id).toBe(true);
    for (const [id, fallback] of Object.entries(SFX_TUNING.fallback)) {
      expect(id in manifest.sfx, id).toBe(true);
      expect(synth, `${id} falls back to ${fallback}`).toContain(fallback);
    }
    // Every placeholder has a licensed replacement now.
    for (const id of synth) expect(id in manifest.sfx, id).toBe(true);
  });

  it('loops every track inside its own file and credits every pack it uses', () => {
    for (const [id, track] of Object.entries(manifest.music)) {
      expect(track.loopStart, id).toBeDefined();
      expect(track.loopEnd! - track.loopStart!, id).toBeGreaterThan(10);
      expect(track.loopEnd!, id).toBeLessThan(track.duration);
    }
    const tracks = [...Object.values(MUSIC_TUNING.tracks), ...Object.values(MUSIC_TUNING.maps).flatMap((m) => Object.values(m))];
    for (const id of tracks) expect(manifest.music, id).toHaveProperty(id);
    for (const credit of manifest.credits) expect(['CC0', 'CC-BY 3.0', 'CC-BY 4.0', 'OGA-BY 3.0']).toContain(credit.licence);
  });
});

describe('music director', () => {
  it('gives every act of every map a board track and the last lap the final theme', () => {
    for (const mapId of content.maps.order) {
      const { state } = createRun(content, 1, { mapId });
      const laps = runLaps(content, state).length;
      for (let lap = 1; lap <= laps; lap++) {
        const track = boardTrack(content, { ...state, lap });
        expect(manifest.music, `${mapId} lap ${lap}`).toHaveProperty(track);
        if (lap === laps) expect(track).toBe(MUSIC_TUNING.tracks.final);
      }
    }
  });

  it('plays the tavern tune in the shop and the right theme for each gate fight', () => {
    const { state } = createRun(content, 1, {});
    expect(settledTrack(content, { ...state, phase: 'shop' })).toBe(MUSIC_TUNING.tracks.shop);
    expect(settledTrack(content, { ...state, lap: 4 })).toBe('map_swamp');
    expect(fightTrack(content, state, 'elite')).toBe(MUSIC_TUNING.tracks.elite);
    expect(fightTrack(content, state, 'boss')).toBe(MUSIC_TUNING.tracks.boss);
    expect(fightTrack(content, { ...state, lap: runLaps(content, state).length }, 'boss')).toBe(MUSIC_TUNING.tracks.finalBoss);
  });
});

describe('credits', () => {
  it('names every track the way its composer asks and lists every sound pack', () => {
    setLocale('en');
    const pages = creditPages(manifest.credits).join('\n');
    expect(pages).toContain('“A Dream of First Flight”');
    expect(pages).toContain('Composed by Jonathan Shaw (www.jshaw.co.uk)');
    for (const credit of manifest.credits) expect(pages).toContain(credit.title);
  });
});

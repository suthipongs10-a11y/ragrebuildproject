import { describe, expect, it } from 'vitest';
import { defaultProfile } from '../../src/app/profile';
import { loadContent } from '../../src/data/content';
import { REALM_ORDER, TITLE } from '../../src/game/anim/titleTuning';
import { buildStops } from '../../src/game/title/realms';
import { backdropLife, beatAt, cameraAt, revealPhase } from '../../src/game/title/timeline';

const content = loadContent();

describe('title tour data', () => {
  it('reads each realm final boss from its laps, and ends on the Ashen Abyss teaser', () => {
    const stops = buildStops(content, defaultProfile());
    expect(stops.map((s) => s.id)).toEqual([...REALM_ORDER]);
    expect(stops.map((s) => s.bossNameKey)).toEqual(['monster.dice_demon.name', 'monster.storm_tyrant.name', 'monster.kaldrith.name', 'monster.hollow_bell.name', null]);
    expect(stops[2]?.portraitIds[0]).toBe('boss_kaldrith_portrait');
    expect(stops[4]?.kind).toBe('abyss');
  });

  it('locks realms the profile has not opened, with the first always open', () => {
    expect(buildStops(content, defaultProfile()).map((s) => s.kind)).toEqual(['open', 'locked', 'locked', 'locked', 'abyss']);
    const all = { mapWins: { classic: { normal: 1 }, gale_road: { normal: 1 } } };
    expect(buildStops(content, all).map((s) => s.kind)).toEqual(['open', 'open', 'open', 'open', 'abyss']);
  });
});

describe('title timeline', () => {
  const slot = TITLE.holdMs + TITLE.moveMs;

  it('holds, then glides to the next stop, and loops', () => {
    expect(beatAt(0, 5)).toMatchObject({ stop: 0, next: 0, glide: 0 });
    const mid = beatAt(TITLE.holdMs + TITLE.moveMs / 2, 5);
    expect(mid).toMatchObject({ stop: 0, next: 1 });
    expect(mid.glide).toBeCloseTo(0.5);
    expect(beatAt(slot * 4 + 10, 5).stop).toBe(4);
    expect(beatAt(slot * 5 + 10, 5).stop).toBe(0);
  });

  it('crossfades backdrops without a pop: alphas of neighbours sum to one mid-glide, and frame one is fully shown', () => {
    expect(backdropLife(0, 0, 5).alpha).toBe(1);
    const t = TITLE.holdMs + TITLE.moveMs / 2;
    expect(backdropLife(t, 0, 5).alpha + backdropLife(t, 1, 5).alpha).toBeCloseTo(1);
    let last = backdropLife(0, 0, 5).alpha;
    for (let ms = 0; ms < slot * 5; ms += 20) {
      const a = backdropLife(ms, 0, 5).alpha;
      expect(Math.abs(a - last)).toBeLessThan(0.1);
      last = a;
    }
  });

  it('moves the camera between realm centres and ends the reveal before the glide', () => {
    const centres = REALM_ORDER.map((id) => TITLE.realms[id]);
    expect(cameraAt(beatAt(0, 5), centres)).toMatchObject(TITLE.realms.classic);
    const arrived = cameraAt(beatAt(slot, 5), centres);
    expect(arrived.x).toBeCloseTo(TITLE.realms.gale_road.x);
    expect(revealPhase(TITLE.holdMs).outP).toBe(1);
    expect(revealPhase(0).inP).toBe(0);
  });
});

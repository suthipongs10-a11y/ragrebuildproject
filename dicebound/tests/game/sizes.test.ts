import { describe, expect, it } from 'vitest';
import { MONSTER_CLASS } from '../../src/game/anim/monsterClasses';
import { FORMATION_TUNING } from '../../src/game/anim/formationTuning';
import { SIZE_PANEL_HEIGHT, SIZE_TUNING } from '../../src/game/anim/sizeTuning';
import { TUNING } from '../../src/game/anim/tuning';
import { LAYOUT } from '../../src/game/layout';
import { artHeight, fitScale, monsterTarget } from '../../src/game/sizeFit';
import { monsterPrefix } from '../../src/game/unitLook';
import { bossSpot, enemyRowSpot, teamRowSpots } from '../../src/game/views/formationRows';
import { content } from '../sim/helpers';

const monsters = Object.values(content.monsters);
const elite = TUNING.difficulty.elite.scale;

describe('fighter sizes', () => {
  it('gives every monster a size class, or falls back to the default one', () => {
    for (const def of monsters) {
      const target = monsterTarget(def.id, def.traits.includes('boss'));
      expect(target, def.id).toBeGreaterThan(0);
      if (!def.traits.includes('boss')) expect(MONSTER_CLASS[def.id] ?? SIZE_TUNING.fallbackClass, def.id).toBeDefined();
    }
    expect(monsterTarget('no_such_monster', false)).toBe(SIZE_TUNING.classes[SIZE_TUNING.fallbackClass]);
    // The class map names only real monsters.
    for (const id of Object.keys(MONSTER_CLASS)) expect(content.monsters[id], id).toBeDefined();
  });

  it('keeps every target inside the panel, an elite and a flyer included', () => {
    const tallest = Math.max(SIZE_TUNING.hero, SIZE_TUNING.boss, ...Object.values(SIZE_TUNING.classes) .map((h) => h * elite));
    expect(tallest + SIZE_TUNING.flyLift).toBeLessThan(SIZE_PANEL_HEIGHT);
    expect(SIZE_TUNING.boss).toBeLessThan(LAYOUT.battle.ground);
    expect(SIZE_TUNING.classes.tiny).toBeLessThan(SIZE_TUNING.classes.small);
    expect(SIZE_TUNING.classes.small).toBeLessThan(SIZE_TUNING.classes.medium);
    expect(SIZE_TUNING.classes.medium).toBeLessThan(SIZE_TUNING.classes.large);
  });

  it('measured every monster and hero sprite, and scales them to their target', () => {
    for (const def of monsters) {
      const prefix = monsterPrefix(def);
      expect(artHeight(prefix), prefix).not.toBe(SIZE_TUNING.fallbackArtHeight);
      const scale = fitScale(prefix, monsterTarget(def.id, def.traits.includes('boss')));
      expect(artHeight(prefix) * scale).toBeCloseTo(Math.max(SIZE_TUNING.minScale * artHeight(prefix), monsterTarget(def.id, def.traits.includes('boss'))), 5);
    }
    for (const unit of Object.values(content.units)) for (const tier of [1, 2, 3]) expect(artHeight(`${unit.sprite}_t${tier}`)).toBeGreaterThan(0);
  });
});

describe('formation', () => {
  const barBox = (x: number, y: number, scale: number) => ({ x0: x - 42, x1: x + 42, y0: y + LAYOUT.hpBar.offsetY * scale, y1: y + (LAYOUT.hpBar.offsetY + LAYOUT.hpBar.height) * scale });

  it('never overlaps two HP bars and keeps the team inside the panel (1 to 6 heroes, any split)', () => {
    for (let n = 1; n <= 6; n++) {
      for (let front = 0; front <= n; front++) {
        const uids = Array.from({ length: n }, (_, i) => i);
        const spots = teamRowSpots(uids.slice(0, front), uids.slice(front));
        expect(spots).toHaveLength(n);
        for (const a of spots) {
          expect(a.x).toBeGreaterThan(FORMATION_TUNING.team.limit / 2);
          expect(a.x).toBeLessThan(LAYOUT.battle.width);
          for (const b of spots) {
            if (a === b) continue;
            const p = barBox(a.x, a.y, a.scale);
            const q = barBox(b.x, b.y, b.scale);
            const overlap = p.x0 < q.x1 && q.x0 < p.x1 && p.y0 < q.y1 && q.y0 < p.y1;
            expect(overlap, `${n}/${front}`).toBe(false);
          }
        }
      }
    }
  });

  it('keeps enemies inside the panel and the boss clear of the helpers line', () => {
    for (let i = 0; i < 8; i++) {
      const spot = enemyRowSpot(i, false, false);
      expect(spot.x).toBeLessThan(LAYOUT.battle.width);
      expect(spot.y).toBeLessThanOrEqual(LAYOUT.battle.ground + TUNING.depth.frontDrop);
    }
    expect(enemyRowSpot(0, false, true).air).toBe(SIZE_TUNING.flyLift);
    expect(bossSpot().x).toBeGreaterThan(enemyRowSpot(0, true, false).x);
  });
});

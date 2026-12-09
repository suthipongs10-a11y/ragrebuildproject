import { describe, expect, it } from 'vitest';
import { RARITIES } from '../../src/data/gameSchema';
import { KNIGHT_BONES, KNIGHT_DRAW_ORDER, KNIGHT_PARTS } from '../../src/game/rig/knightParts';
import { rigLookFor, rigLookForUnit } from '../../src/game/rig/rigLook';
import { CHANNELS, RigMotion } from '../../src/game/rig/RigMotion';
import { setReduceMotion, TUNING } from '../../src/game/anim/tuning';
import { duelActive, setBattleStyle } from '../../src/game/duelMode';

const BEATS = TUNING.duel.strike;

describe('knight rig skeleton', () => {
  it('lists parents before children and draws every skinned bone once', () => {
    const seen = new Set<string>();
    for (const bone of KNIGHT_BONES) {
      if (bone.parent) expect(seen.has(bone.parent)).toBe(true);
      seen.add(bone.id);
    }
    const skinned = KNIGHT_BONES.filter((b) => b.skin).map((b) => b.id).sort();
    expect([...KNIGHT_DRAW_ORDER].sort()).toEqual(skinned);
  });

  it('keeps pivots inside their parts', () => {
    for (const part of Object.values(KNIGHT_PARTS)) {
      for (const v of part.pivot) expect(v >= 0 && v <= 1).toBe(true);
    }
  });
});

describe('rig look from gear', () => {
  it('maps every rarity to a blade and grows the blade with rarity', () => {
    const order = ['sword_plain', 'sword_fine', 'sword_legend'];
    let last = 0;
    for (const rarity of RARITIES) {
      const rank = order.indexOf(rigLookFor({ baseId: 'sword', rarity }, 1).weapon);
      expect(rank).toBeGreaterThanOrEqual(last);
      last = rank;
    }
    expect(rigLookFor(null, 1).weapon).toBe('sword_plain');
    expect(rigLookFor({ baseId: 'sword', rarity: 'mythic' }, 1).weapon).toBe('sword_legend');
    expect(rigLookFor({ baseId: 'dagger', rarity: 'mythic' }, 1).weapon).toBe('dagger');
    expect(rigLookFor({ baseId: 'staff', rarity: 'rare' }, 1).weapon).toBe('sword_fine');
  });

  it('swaps the helmet by tier and only rigs the knight in the duel style', () => {
    expect(rigLookFor(null, 1).head).toBe('head_helmet');
    expect(rigLookFor(null, 2).head).toBe('head_gold');
    expect(rigLookFor(null, 3).head).toBe('head_gold');
    const knight = { unitId: 'knight', tier: 1, equipment: { weapon: null } };
    expect(rigLookForUnit(knight, true, true)).not.toBeNull();
    expect(rigLookForUnit(knight, false, true)).toBeNull();
    expect(rigLookForUnit(knight, true, false)).toBeNull();
    expect(rigLookForUnit({ ...knight, unitId: 'warrior' }, true, true)).toBeNull();
  });
});

describe('duel style gate', () => {
  it('plays on every map unless Settings pick classic or reduced motion is on', () => {
    expect('maps' in TUNING.duel).toBe(false);
    setBattleStyle('duel');
    setReduceMotion(false);
    expect(duelActive()).toBe(true);
    setBattleStyle('classic');
    expect(duelActive()).toBe(false);
    setBattleStyle('duel');
    setReduceMotion(true);
    expect(duelActive()).toBe(false);
    setReduceMotion(false);
  });
});

describe('rig motion', () => {
  const finite = (m: RigMotion): boolean => Array.from(m.out).every(Number.isFinite);

  it('plays an attack on the swing beats and hands back to the loop', () => {
    const m = new RigMotion();
    m.update(1000);
    m.play('attack', 0, BEATS);
    const strikeAt = 1000 + BEATS.crouch + BEATS.lunge;
    m.update(strikeAt);
    expect(finite(m)).toBe(true);
    const arm = CHANNELS.indexOf('armF_up');
    // At the strike the sword arm is thrown forward (pointing right: an angle near 270 = -90).
    const fromForward = (((((m.out[arm] as number) - 270) % 360) + 540) % 360) - 180;
    expect(Math.abs(fromForward)).toBeLessThan(20);
    m.update(strikeAt + BEATS.hold + BEATS.recover + 1);
    expect(m.current).toBeNull();
  });

  it('holds the fallen pose after a death and stands up on reset', () => {
    const m = new RigMotion();
    m.update(0);
    m.play('death', TUNING.death.duration);
    m.update(TUNING.death.duration * 5);
    expect(m.current).toBe('death');
    const y = m.out[CHANNELS.indexOf('y')] as number;
    expect(y).toBeGreaterThan(50);
    m.reset();
    m.update(TUNING.death.duration * 6);
    expect(m.current).toBeNull();
    expect(finite(m)).toBe(true);
  });

  it('cycles the legs while running and releases a held victory', () => {
    const m = new RigMotion();
    m.update(0);
    m.setRunning(true, 1);
    const th = CHANNELS.indexOf('legF_th');
    const seen = new Set<number>();
    for (let t = 200; t < 600; t += 40) {
      m.update(t);
      seen.add(Math.sign(m.out[th] as number));
    }
    expect(seen.has(1) && seen.has(-1)).toBe(true);
    m.setRunning(false, 1);
    m.play('victory', 0);
    m.update(5000);
    expect(m.current).toBe('victory');
    m.release();
    expect(m.current).toBeNull();
  });
});

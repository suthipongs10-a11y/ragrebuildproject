import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Rarity } from '../../src/data/gameSchema';
import { handGearSchema } from '../../src/data/handGearSchema';
import handGearJson from '../../src/data/game/handGear.json';
import { HAND_GEAR_TUNING, type HandClass } from '../../src/game/anim/handGearTuning';
import { handGearReady, handLookForUnit } from '../../src/game/handgear/handGearData';
import { arrowPiece, bareFrameId, classPieces, gradeFor, handLookFor, sameHandLook, shieldPiece, weaponPiece } from '../../src/game/handgear/handGearLook';
import { rigLookFor, rigLookForUnit } from '../../src/game/rig/rigLook';

const manifest = JSON.parse(readFileSync(new URL('../../assets/manifest.json', import.meta.url), 'utf8')) as { frames: Record<string, unknown> };
const has = (id: string): boolean => id in manifest.frames;
const art = { has };
const CLASSES = Object.keys(HAND_GEAR_TUNING.weaponByClass) as HandClass[];
const POSES = ['idle', 'attack', 'hurt', 'victory'];
const item = (baseId: string, rarity: Rarity): { baseId: string; rarity: Rarity } => ({ baseId, rarity });

describe('hand gear data (pack 27)', () => {
  const data = handGearSchema.parse(handGearJson);

  it('anchors every bare frame the battle can show, and only frames that exist', () => {
    for (const cls of CLASSES) {
      for (const tier of [1, 2, 3]) {
        for (const pose of POSES) {
          const id = `char_${cls}_t${tier}_${pose}`;
          if (has(bareFrameId(`char_${cls}_t${tier}`, pose))) expect(data.frames[id], id).toBeDefined();
        }
      }
    }
    for (const [id, frame] of Object.entries(data.frames)) {
      expect(has(id), id).toBe(true);
      const [, cls, tier, pose] = /^char_(\w+?)_(t\d)_(\w+)$/.exec(id) ?? [];
      expect(has(`char_${cls}_${tier}_bare_${pose}`), `${id} bare`).toBe(true);
      const inside = (v: number): boolean => v >= 0 && v <= data.frameSize;
      for (const held of [frame.weapon, frame.shield, frame.arrow]) if (held) expect(inside(held.x) && inside(held.y), id).toBe(true);
    }
  });

  it('lists a grip for every piece a class can show, and every piece is installed', () => {
    for (const cls of CLASSES) {
      expect(data.classes[cls], cls).toBeDefined();
      for (const piece of classPieces(cls)) {
        expect(has(piece), piece).toBe(true);
        expect(data.pieces[piece], piece).toBeDefined();
      }
    }
  });
});

describe('hand gear look', () => {
  it('grades by rarity: common/advanced plain, rare fine, legendary/mythic legend, no item plain', () => {
    expect(gradeFor(null)).toBe('plain');
    expect((['common', 'advanced', 'rare', 'legendary', 'mythic'] as Rarity[]).map(gradeFor)).toEqual(['plain', 'plain', 'fine', 'legend', 'legend']);
  });

  it('picks the class weapon, the dagger for a dagger base, and the shield from the armour', () => {
    const warrior = handLookFor('warrior', item('sword', 'rare'), item('plate', 'mythic'));
    expect(warrior && weaponPiece(warrior, 'idle')).toBe('gear_warrior_sword_fine');
    expect(warrior && shieldPiece(warrior)).toBe('gear_warrior_shield_legend');
    const stabby = handLookFor('mage', item('dagger', 'legendary'), null);
    expect(stabby && weaponPiece(stabby, 'attack')).toBe('gear_mage_dagger');
    expect(stabby?.rarity).toBe('legendary');
    expect(stabby && shieldPiece(stabby)).toBeNull();
    // A knight keeps its painted sheet or its rig.
    expect(handLookFor('knight', null, null)).toBeNull();
  });

  it('draws the bow with an arrow only in the archer attack', () => {
    const archer = handLookFor('archer', item('bow', 'common'), null);
    if (!archer) throw new Error('archer has hand gear');
    expect(weaponPiece(archer, 'attack')).toBe('gear_archer_bow_plain_drawn');
    expect(arrowPiece(archer, 'attack')).toBe(HAND_GEAR_TUNING.arrow);
    expect(weaponPiece(archer, 'idle')).toBe('gear_archer_bow_plain');
    expect(arrowPiece(archer, 'hurt')).toBeNull();
    const dagger = handLookFor('archer', item('dagger', 'common'), null);
    expect(dagger && arrowPiece(dagger, 'attack')).toBeNull();
  });

  it('is used only when the art is installed', () => {
    const unit = { unitId: 'cleric', equipment: { weapon: item('staff', 'rare'), armor: null } };
    expect(handLookForUnit(unit, 'char_cleric_t2', art)).toMatchObject({ cls: 'cleric', kind: 'staff', grade: 'fine' });
    expect(handLookForUnit(unit, 'char_cleric_t2', { has: () => false })).toBeNull();
    expect(handGearReady(null, 'char_cleric_t2', art)).toBe(false);
    const a = handLookFor('cleric', null, null);
    expect(sameHandLook(a, handLookFor('cleric', null, null))).toBe(true);
    expect(sameHandLook(a, handLookFor('cleric', item('staff', 'rare'), null))).toBe(false);
  });
});

describe('rig knight shield', () => {
  it('follows the armour grade, plain without armour', () => {
    expect(rigLookFor(null, 1).shield).toBe('shield');
    expect(rigLookFor(null, 1, item('plate', 'rare')).shield).toBe('shield_fine');
    expect(rigLookFor(null, 1, item('plate', 'mythic')).shield).toBe('shield_legend');
    const knight = { unitId: 'knight', tier: 2, equipment: { weapon: null, armor: item('plate', 'legendary') } };
    expect(rigLookForUnit(knight, true, true)?.shield).toBe('shield_legend');
    expect(has('knight_rig_shield_fine') && has('knight_rig_shield_legend')).toBe(true);
  });
});

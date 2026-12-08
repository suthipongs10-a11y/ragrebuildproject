import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { spriteAnchorsSchema } from '../../src/data/anchorSchema';
import anchorsJson from '../../src/data/game/spriteAnchors.json';
import unitsJson from '../../src/data/game/units.json';

const manifest = JSON.parse(readFileSync(new URL('../../assets/manifest.json', import.meta.url), 'utf8')) as { frames: Record<string, unknown> };
/** Poses a hero shows in battle (other names fall back to these, see Actor's POSE_FALLBACK). */
const BATTLE_POSES = ['idle', 'attack', 'hurt', 'victory'];
const TIERS = [1, 2, 3];

describe('sprite anchors', () => {
  const anchors = spriteAnchorsSchema.parse(anchorsJson);

  it('covers every hero frame the battle can show', () => {
    for (const unit of unitsJson) {
      for (const tier of TIERS) {
        for (const pose of BATTLE_POSES) {
          const id = `${unit.sprite}_t${tier}_${pose}`;
          if (id in manifest.frames) expect(anchors.frames[id], id).toBeDefined();
        }
      }
    }
  });

  it('only names frames that exist, with points inside the frame', () => {
    const inside = (v: number): boolean => v >= 0 && v <= anchors.frameSize;
    for (const [id, frame] of Object.entries(anchors.frames)) {
      expect(id in manifest.frames, id).toBe(true);
      expect(inside(frame.head.x) && inside(frame.head.y), `${id} head`).toBe(true);
      if (frame.weapon) expect(inside(frame.weapon.x) && inside(frame.weapon.y), `${id} weapon`).toBe(true);
    }
  });
});

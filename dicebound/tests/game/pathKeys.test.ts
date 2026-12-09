import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { emblemArtId, hexColor, keyOfPath, knackArt, PATH_IMAGES, portraitArtId, statusArtId } from '../../src/game/anim/pathArt';
import { PATH_TUNING } from '../../src/game/anim/pathTuning';
import { PATH_FX_DRAW } from '../../src/game/pathfx';
import { pathSkillIconId, pathTraitIconId, pathUltIconId } from '../../src/game/anim/skillIconArt';
import { parseSlice } from '../../tools/assets/manifest';
import { content } from '../sim/helpers';

const NEW = ['gatewarden', 'thornoath', 'bloodroar', 'fateblade', 'bramble', 'gale'];

/** The pack 26 manifest block of the art request, as { save_as base -> ids it produces }. */
function manifestIds(): Set<string> {
  const doc = readFileSync('docs/ART_REQUEST_26.md', 'utf8');
  const block = /## สำหรับติดตั้ง \(manifest\)[\s\S]*?```csv\n([\s\S]*?)```/.exec(doc)?.[1] ?? '';
  const ids = new Set<string>();
  for (const line of block.trim().split('\n').slice(1)) {
    const cells = line.match(/("[^"]*"|[^,]+)/g) ?? [];
    const [, , , file, , , slice] = cells.map((c) => c.replace(/^"|"$/g, ''));
    const base = (file ?? '').replace(/\.png$/, '');
    const spec = parseSlice(slice ?? '');
    if (spec.kind === 'single') ids.add(base);
    else if (spec.kind === 'grid' && spec.names) spec.names.forEach((n) => ids.add(n));
    else if (spec.kind === 'grid') for (let i = 0; i < spec.cols * spec.rows; i++) ids.add(`${base}_${i}`);
  }
  return ids;
}

describe('knight / warrior / archer path looks', () => {
  it('gives every path of paths.json its own key, colour and procedural ultimate', () => {
    const keys = new Set<string>();
    for (const path of content.paths.paths) {
      const key = keyOfPath(path.id);
      expect(PATH_TUNING.keys[path.id], path.id).toBeDefined();
      expect(PATH_TUNING.keyColor[key], path.id).toBe(hexColor(path.color));
      expect(PATH_FX_DRAW[key]).toBeTypeOf('function');
      keys.add(key);
    }
    expect(keys.size).toBe(content.paths.paths.length);
  });

  it('asks for exactly the ids the manifest section of the art request produces', () => {
    const want = new Set<string>(PATH_IMAGES.filter((id) => /knight|warrior|archer/.test(id)));
    for (const id of NEW) {
      const path = content.paths.byId[id];
      if (!path) throw new Error(id);
      const key = keyOfPath(id);
      for (let i = 0; i < 6; i++) want.add(`fx_ult_${path.class}_${key}_${i}`);
      want.add(emblemArtId(key));
      want.add(pathSkillIconId(path.skill.id));
      for (const trait of path.traits) want.add(pathTraitIconId(trait.trait.id));
      want.add(pathUltIconId(path.ultimate.id));
    }
    for (const mark of ['guard', 'thorns', 'grudge', 'bloodied', 'fate', 'crosswind'] as const) want.add(statusArtId(mark));
    for (const k of Object.values(PATH_TUNING.cue.knack)) for (let i = 0; i < 4; i++) want.add(`${k.fx}_${i}`);
    for (const cls of ['knight', 'warrior', 'archer']) expect(PATH_IMAGES).toContain(portraitArtId(cls));
    const have = manifestIds();
    // Path skills that only have a trait of the same icon id need no row twice; compare as sets.
    expect([...want].filter((id) => !have.has(id)), 'ids the code wants but the manifest lacks').toEqual([]);
    expect([...have].filter((id) => !want.has(id)), 'ids in the manifest the code never asks for').toEqual([]);
  });

  it('plays the drawn cue sheet when it is in the atlas, else a tinted existing effect', () => {
    expect(knackArt(() => true, 'bloom')).toMatchObject({ prefix: 'fx_path_bloom', tinted: false });
    expect(knackArt(() => false, 'bloom')).toMatchObject({ prefix: 'fx_poison_cloud', tinted: true });
  });
});

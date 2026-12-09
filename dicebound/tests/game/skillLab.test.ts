import { describe, expect, it } from 'vitest';
import { ultArtLook } from '../../src/game/anim/pathArt';
import { PATH_FX } from '../../src/game/anim/pathFxTuning';
import { SKILL_LAB } from '../../src/game/anim/skillLabTuning';
import { labCueEvents } from '../../src/game/skilllab/labCues';
import { labDress } from '../../src/game/skilllab/handGearLab';
import { labArena, labCast, labFight, labHero, labLevel, labUltimate } from '../../src/game/skilllab/labSim';
import type { GameEvent } from '../../src/sim/types';
import { content } from '../sim/helpers';

const types = (events: GameEvent[]): string[] => events.map((e) => e.type);

describe('Skill Lab (dev page) on the real sim', () => {
  it('lists every path once, and only real ones', () => {
    expect([...SKILL_LAB.order].sort()).toEqual(Object.keys(content.paths.byId).sort());
  });

  it.each([...SKILL_LAB.order])('%s: skill, empowered skill and ultimate come from the sim without touching the input', (pathId) => {
    const arena = labArena(content, pathId, false);
    const before = JSON.stringify(arena);
    const hero = labHero(content, arena, pathId);
    const path = content.paths.byId[pathId];
    expect(hero.pathSkill).toBe(path?.skill.id);
    const cast = labCast(content, arena, pathId);
    expect(cast.events.find((e) => e.type === 'SkillCast')).toMatchObject({ source: hero.uid, skillId: path?.skill.id });
    const strong = labLevel(content, arena, pathId, true);
    expect(labCast(content, strong, pathId).events.find((e) => e.type === 'SkillCast')).toMatchObject({ skillId: path?.empowered.id });
    const ult = labUltimate(content, arena, pathId);
    expect(ult.events.find((e) => e.type === 'UltimateFired')).toMatchObject({ uid: hero.uid, ultimateId: path?.ultimate.id });
    // A second press on the field it left fires again (the lab clears the once-a-fight mark).
    expect(types(labUltimate(content, ult.state, pathId).events)).toContain('UltimateFired');
    expect(JSON.stringify(arena)).toBe(before);
  });

  it('a real fight shows each new path its own cue', () => {
    const seen = (pathId: string): string[] => labFight(content, labArena(content, pathId, false), pathId).flatMap((s) => types(s.events));
    expect(seen('gatewarden')).toContain('Intercepted');
    expect(seen('thornoath')).toContain('ThornsDamage');
    expect(seen('bramble')).toContain('PoisonBloomed');
    for (const pathId of SKILL_LAB.order) expect(seen(pathId)).toContain('UltimateFired');
  });

  it('every cue button builds events', () => {
    for (const pathId of SKILL_LAB.order) {
      const arena = labArena(content, pathId, false);
      for (const cue of SKILL_LAB.cues[pathId] ?? []) expect(labCueEvents(content, arena, pathId, cue).length).toBeGreaterThan(0);
    }
  });
});

describe('ultimate sheet placement', () => {
  it('a look without changes plays with the shared values; one with changes keeps the rest', () => {
    expect(ultArtLook('fire')).toEqual(PATH_FX.art);
    expect(ultArtLook('thorn')).toEqual({ ...PATH_FX.art, groundAt: PATH_FX.artLook.thorn?.groundAt });
  });
});

describe('Skill Lab hand-gear dressing', () => {
  it('dresses every hero on a clone, at the asked tier and grades', () => {
    const arena = labArena(content, SKILL_LAB.order[0], false);
    const before = JSON.stringify(arena);
    const dressed = labDress(content, arena, { tier: 3, weapon: 'legend', armour: 'fine' });
    expect(JSON.stringify(arena)).toBe(before);
    for (const unit of dressed.team) {
      expect(unit.tier).toBe(3);
      expect(unit.equipment.weapon?.rarity).toBe('legendary');
      expect(unit.equipment.armor?.rarity).toBe('rare');
      expect(unit.hp).toBeGreaterThan(0);
    }
    const bare = labDress(content, arena, { tier: 1, weapon: 'none', armour: 'none' });
    expect(bare.team.every((u) => u.equipment.weapon === null && u.equipment.armor === null)).toBe(true);
    expect(labDress(content, arena, { tier: 1, weapon: 'dagger', armour: 'none' }).team[0]?.equipment.weapon?.baseId).toBe('dagger');
  });
});

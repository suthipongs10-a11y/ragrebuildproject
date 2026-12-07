import { describe, expect, it } from 'vitest';
import { setLocale, t } from '../../src/app/i18n';
import type { UnitSkillDef } from '../../src/data/skillSchema';
import { skillValues } from '../../src/game/skillText';
import { content } from '../sim/helpers';

function skillOf(unitId: string, skillId: string): UnitSkillDef {
  const skill = content.units[unitId]?.skills.find((s) => s.id === skillId);
  if (!skill) throw new Error(`no ${skillId}`);
  return skill;
}

describe('skill text values', () => {
  it('fills {n} with the target cap of a capped damage effect (Chain Lightning)', () => {
    const chain = skillOf('mage', 'chain_lightning');
    expect(skillValues(chain, 1)).toEqual({ dmg: 90, n: 3 });
    setLocale('en');
    expect(t(`skill.${chain.id}.desc`, skillValues(chain, 1))).toBe('Lightning jumps through 3 enemies for 90% attack each.');
  });

  it('keeps {n} for the poison stacks of a skill that also deals damage', () => {
    expect(skillValues(skillOf('archer', 'piercing_shot'), 1)).toEqual({ dmg: 180, n: 3 });
  });
});

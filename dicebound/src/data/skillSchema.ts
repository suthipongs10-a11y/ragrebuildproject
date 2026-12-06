import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * Skill targets seen from the caster. `foe_front`: whom a plain attack would hit (a taunt pulls it);
 * `foe_rest`: foes the first damage missed; `foe_least_hp`: the foe closest to death;
 * `ally_weakest`: the living ally with the lowest share of its max HP.
 */
const allyTarget = z.enum(['self', 'ally_all', 'ally_weakest']);
const foeTarget = z.enum(['foe_front', 'foe_back', 'foe_all', 'foe_most_hp', 'foe_least_hp', 'foe_rest']);
/** `maxTargets` keeps only the first N foes the target reaches (front to back), e.g. a chain that jumps three times. */
export const damageFx = z.object({ kind: z.literal('damage'), target: foeTarget, atkPct: z.number().positive(), maxTargets: z.number().int().positive().optional() });
export const healFx = z.object({ kind: z.literal('heal'), target: allyTarget, maxHpPct: z.number().positive() });
/** Poison stacks on the foes reached (units poison monsters too: a stack deals 1 damage a round, then fades by one). */
export const poisonFx = z.object({ kind: z.literal('poison'), target: foeTarget, stacks: z.number().int().positive() });
/** A shield on the allies reached, worth a share of each one's max HP (it soaks damage before HP does). */
export const shieldFx = z.object({ kind: z.literal('shield'), target: allyTarget, maxHpPct: z.number().positive() });
/** Skill building blocks, each one an existing battle mechanic; percentages scale with the skill level. Units and monsters own different ones. */
const unitSkillEffect = z.discriminatedUnion('kind', [
  damageFx, healFx, poisonFx, shieldFx,
  /** Cleanse washes poison off every living ally; taunt draws the next `attacks` single-target enemy attacks this turn. */
  z.object({ kind: z.literal('cleanse') }),
  z.object({ kind: z.literal('taunt'), attacks: z.number().int().positive() }),
]);
/**
 * Enrage is the existing once-per-monster enrage, at this attack bonus; empower raises attack again on every
 * cast. flip_wind turns the lap's wind around (on a wind map); drain_charge empties the gauges of the foes
 * reached; summon calls each helper while fewer than `max` of
 * that kind are alive (the field cap still applies).
 */
const monsterSkillEffect = z.discriminatedUnion('kind', [
  damageFx, healFx, poisonFx,
  z.object({ kind: z.literal('enrage'), target: allyTarget, atkPct: z.number().positive() }),
  z.object({ kind: z.literal('empower'), target: allyTarget, atkPct: z.number().positive() }),
  z.object({ kind: z.literal('flip_wind') }),
  z.object({ kind: z.literal('drain_charge'), target: foeTarget }),
  z.object({ kind: z.literal('summon'), monsters: z.array(id).min(1), max: z.number().int().positive() }),
]);
export type SkillEffect = z.infer<typeof unitSkillEffect> | z.infer<typeof monsterSkillEffect>;
const skillBase = {
  /** Locale key stem: `skill.<id>.name` / `.desc`. Monsters may share an id (each keeps its own numbers). */
  id,
  /** Gauge size: the skill fires on the caster's first action with this much charge. */
  charge: z.number().int().positive(),
  /** 'hurt' holds a full gauge until a heal has someone to heal (or a cleanse someone poisoned). */
  castWhen: z.enum(['always', 'hurt']).default('always'),
};
/**
 * A class skill: `powerByLevel` multiplies every percentage (index 0 = level 1); a caster holding a
 * legendary weapon adds `legendary`, one holding a mythic weapon `mythic` instead.
 */
export const unitSkillSchema = z.object({
  ...skillBase,
  effects: z.array(unitSkillEffect).min(1),
  powerByLevel: z.array(z.number().positive()).min(1),
  legendary: z.array(unitSkillEffect),
  mythic: z.array(unitSkillEffect),
});
export const monsterSkillSchema = z.object({ ...skillBase, effects: z.array(monsterSkillEffect).min(1) });
export type UnitSkillDef = z.infer<typeof unitSkillSchema>;
export type MonsterSkillDef = z.infer<typeof monsterSkillSchema>;
export type SkillDef = UnitSkillDef | MonsterSkillDef;

import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * Skill targets seen from the caster. `foe_front`: whom a plain attack would hit (a taunt pulls it);
 * `foe_rest`: foes the first damage missed; `foe_least_hp`: the foe closest to death;
 * `ally_weakest`: the living ally with the lowest share of its max HP.
 */
const allyTarget = z.enum(['self', 'ally_all', 'ally_weakest']);
/**
 * `foe_most_charge`: the foe with the fullest skill gauge (helpers have none). `foe_last`: the rearmost foe (a taunt
 * does not pull it); `foe_rear`: every foe, back to front (pair it with `maxTargets`); `foe_most_atk`: the hardest hitter;
 * `foe_other_atk`: the hardest hitter the first damage missed, else the rearmost foe (a second comet).
 */
const foeTarget = z.enum(['foe_front', 'foe_back', 'foe_all', 'foe_most_hp', 'foe_least_hp', 'foe_rest', 'foe_most_charge', 'foe_last', 'foe_rear', 'foe_most_atk', 'foe_other_atk']);
/** Monsters may also reach `ally_boss`: the living boss on their side (healers that tend their master). */
const monsterAllyTarget = z.enum(['self', 'ally_all', 'ally_weakest', 'ally_boss']);
/** `maxTargets` keeps only the first N foes the target reaches (front to back), e.g. a chain that jumps three times. */
export const damageFx = z.object({ kind: z.literal('damage'), target: foeTarget, atkPct: z.number().positive(), maxTargets: z.number().int().positive().optional() });
export const healFx = z.object({ kind: z.literal('heal'), target: allyTarget, maxHpPct: z.number().positive() });
/** Poison stacks on the foes reached (units poison monsters too: a stack deals 1 damage a round, then fades by one). */
export const poisonFx = z.object({ kind: z.literal('poison'), target: foeTarget, stacks: z.number().int().positive() });
/** A shield on the allies reached, worth a share of each one's max HP (it soaks damage before HP does). */
export const shieldFx = z.object({ kind: z.literal('shield'), target: allyTarget, maxHpPct: z.number().positive() });
const count = z.number().int().positive();
const share = z.number().positive().max(100);
/**
 * Blocks of the knight, warrior and archer paths. intercept: the caster holds `pips` (guard_chill, a weapon add-on,
 * Chills each attacker it catches); gate: for `rounds` every single-target monster attack lands on the caster at
 * `cutPct`% less; thorns: for `rounds` each direct monster attack on the caster costs the attacker `atkPct`% of the
 * caster's attack (`shielded`: a hit the shield took whole counts too, `poison` stacks on the attacker, `burn`: past armor
 * and shields); debt: hits each foe reached for `pct`% of the damage the caster took this fight (at most `capAtkPct`% of
 * its attack); leech: heals the caster `maxHpPct`% for each foe reached (at most `maxHits`); bloodied_spin: damage that
 * only lands while the caster is Bloodied; fate_advance: the caster's Fate Die steps `steps` faces; fated_first (an
 * add-on): the cast's first hit is Fated; bloom: each poisoned foe reached takes `atkPct`% attack per poison stack (up
 * to `maxStacks`) past armor, then keeps `keepPct`% of its stacks.
 */
const classPathEffects = [
  z.object({ kind: z.literal('intercept'), pips: count }),
  z.object({ kind: z.literal('guard_chill'), pct: share, rounds: count }),
  z.object({ kind: z.literal('gate'), rounds: count, cutPct: share }),
  z.object({ kind: z.literal('thorns'), atkPct: z.number().positive(), rounds: count, shielded: z.boolean().optional(), poison: count.optional(), burn: z.boolean().optional() }),
  z.object({ kind: z.literal('debt'), target: foeTarget, pct: share, capAtkPct: z.number().positive() }),
  z.object({ kind: z.literal('leech'), target: foeTarget, maxHpPct: z.number().positive(), maxHits: count }),
  z.object({ kind: z.literal('bloodied_spin'), target: foeTarget, atkPct: z.number().positive() }),
  z.object({ kind: z.literal('fate_advance'), steps: count }),
  z.object({ kind: z.literal('fated_first') }),
  z.object({ kind: z.literal('bloom'), target: foeTarget, atkPct: z.number().positive(), maxStacks: count, keepPct: z.number().min(0).max(100) }),
] as const;
/**
 * Blocks opened to heroes for skill paths (paths.json); the monster blocks of the same name stay as they were.
 * Chill, mark and drain_charge work on monsters as they do on units; burn takes `bossMaxHpPct` off a boss or elite
 * instead; surge raises the allies' attack. Scorch (a burn that ticks at round ends), freeze (Frozen: the next action
 * is skipped, bosses and elites take the `boss*` stand-ins) and brand (heals turn into damage) are new. A bolt jumps
 * across distinct foes from the front (bolt_jumps / bolt_charge are weapon add-ons to it); a barrage throws `hits`
 * hits down the line or at random foes.
 */
const heroEffects = [
  /** `bossPct`: a boss or elite is Chilled by this much instead. */
  z.object({ kind: z.literal('chill'), target: foeTarget, pct: z.number().positive().max(100), rounds: z.number().int().positive(), bossPct: z.number().positive().max(100).optional() }),
  z.object({ kind: z.literal('mark'), target: foeTarget, pct: z.number().positive(), rounds: z.number().int().positive() }),
  z.object({ kind: z.literal('burn'), target: foeTarget, maxHpPct: z.number().positive(), bossMaxHpPct: z.number().positive().optional() }),
  z.object({ kind: z.literal('surge'), target: allyTarget, atkPct: z.number().positive(), rounds: z.number().int().positive() }),
  z.object({ kind: z.literal('drain_charge'), target: foeTarget, bossCharge: z.number().int().positive().optional(), bossPct: z.number().positive().max(100).optional() }),
  z.object({ kind: z.literal('scorch'), target: foeTarget, pct: z.number().positive(), rounds: z.number().int().positive() }),
  z.object({
    kind: z.literal('freeze'),
    target: foeTarget,
    bossDrain: z.number().int().positive().optional(),
    bossChill: z.object({ pct: z.number().positive().max(100), rounds: z.number().int().positive() }).optional(),
  }),
  z.object({ kind: z.literal('brand'), target: foeTarget, rounds: z.number().int().positive() }),
  z.object({ kind: z.literal('bolt'), jumps: z.number().int().positive(), atkPct: z.number().positive(), critPct: z.number().min(0).max(100), forkAtkPct: z.number().positive().optional() }),
  z.object({ kind: z.literal('bolt_jumps'), jumps: z.number().int().positive() }),
  z.object({ kind: z.literal('bolt_charge'), perCrit: z.number().int().positive(), max: z.number().int().positive() }),
  z.object({
    kind: z.literal('barrage'),
    hits: z.number().int().positive(),
    atkPct: z.number().positive(),
    pick: z.enum(['line', 'random', 'top']),
    critPct: z.number().min(0).max(100).optional(),
    loneFoePct: z.number().positive().max(100).optional(),
    /** Every hit is a Fated Strike of the caster's Fate Die (the die does not move). */
    fated: z.boolean().optional(),
  }),
  ...classPathEffects,
] as const;
/** Skill building blocks, each one an existing battle mechanic; percentages scale with the skill level. Units and monsters own different ones. */
const unitSkillEffect = z.discriminatedUnion('kind', [
  damageFx, healFx, poisonFx, shieldFx,
  /** Cleanse washes poison off every living ally; taunt draws the next `attacks` single-target enemy attacks this turn. */
  z.object({ kind: z.literal('cleanse') }),
  z.object({ kind: z.literal('taunt'), attacks: z.number().int().positive() }),
  ...heroEffects,
]);
/**
 * Enrage is the existing once-per-monster enrage, at this attack bonus; empower raises attack again on every
 * cast. flip_wind turns the lap's wind around (on a wind map); drain_charge empties the gauges of the foes
 * reached; summon calls each helper while fewer than `max` of
 * that kind are alive (the field cap still applies).
 */
const monsterSkillEffect = z.discriminatedUnion('kind', [
  damageFx, poisonFx,
  z.object({ kind: z.literal('heal'), target: monsterAllyTarget, maxHpPct: z.number().positive() }),
  z.object({ kind: z.literal('enrage'), target: allyTarget, atkPct: z.number().positive() }),
  /** Chill: the foes reached gain `pct`% less skill charge for the rest of this round and the next `rounds`. */
  z.object({ kind: z.literal('chill'), target: foeTarget, pct: z.number().positive().max(100), rounds: z.number().int().positive() }),
  /** Rally: an additive attack bonus on the allies reached, `atkPct` per cast, never above `maxPct` in all. */
  z.object({ kind: z.literal('rally'), target: monsterAllyTarget, atkPct: z.number().positive(), maxPct: z.number().positive() }),
  /** Burn: the foes reached lose `maxHpPct`% of their max HP, past armor and shields. */
  z.object({ kind: z.literal('burn'), target: foeTarget, maxHpPct: z.number().positive() }),
  /**
   * Blast: a damage hit that grows `perMoltenPct`% for every unused molten tile counted as the gate fight began
   * (never past `maxBonusPct`), and lands at `shieldedPct`% on a unit that has any shield up.
   */
  z.object({ kind: z.literal('blast'), target: foeTarget, atkPct: z.number().positive(), perMoltenPct: z.number().nonnegative(), maxBonusPct: z.number().nonnegative(), shieldedPct: z.number().positive().max(100) }),
  z.object({ kind: z.literal('empower'), target: allyTarget, atkPct: z.number().positive() }),
  /** Mark: the foes reached take `pct`% more damage from hits for the rest of this round and the next `rounds`. */
  z.object({ kind: z.literal('mark'), target: foeTarget, pct: z.number().positive(), rounds: z.number().int().positive() }),
  /**
   * Surge: the allies reached hit `atkPct`% harder for the rest of this round and the next `rounds` (refreshed, never
   * stacked); `floodAtkPct` instead when the fight is fought at flood (tide maps).
   */
  z.object({ kind: z.literal('surge'), target: monsterAllyTarget, atkPct: z.number().positive(), floodAtkPct: z.number().positive().optional(), rounds: z.number().int().positive() }),
  /** Reorder the foes' line for the rest of the fight: swap the first and the last, or pull the last to the front. */
  z.object({ kind: z.literal('reorder'), mode: z.enum(['swap_ends', 'last_to_front']) }),
  z.object({ kind: z.literal('flip_wind') }),
  z.object({ kind: z.literal('drain_charge'), target: foeTarget }),
  z.object({ kind: z.literal('summon'), monsters: z.array(id).min(1), max: z.number().int().positive() }),
  /** Ward: a shield on the monsters reached, `maxHpPct`% of each one's max HP; it tops a shield up to that size, never stacks past it. */
  z.object({ kind: z.literal('ward'), target: monsterAllyTarget, maxHpPct: z.number().positive() }),
]);
export type SkillEffect = z.infer<typeof unitSkillEffect> | z.infer<typeof monsterSkillEffect>;
export type UnitSkillEffect = z.infer<typeof unitSkillEffect>;
export { unitSkillEffect };
export type MonsterSkillEffect = z.infer<typeof monsterSkillEffect>;
export { monsterSkillEffect };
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

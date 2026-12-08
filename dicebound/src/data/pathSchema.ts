import { z } from 'zod';
import { unitSkillEffect, unitSkillSchema, type UnitSkillDef } from './skillSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');
const pct = z.number().min(0).max(100);
const level = z.number().int().positive();
const face = z.number().int().positive();

/**
 * Passive traits of a path (Lv3, and the Lv4 extra). hearthbrand: a plain hit on a Scorched foe adds a burn;
 * rimekiss: plain hits chill and hit chilled foes harder; static_pips: plain hits can crit, the first crit of an action
 * adds charge; watchful_wick: every plain action shields the weakest ally (and wakes Vigil); tithe: the plain action
 * becomes an attack that heals the weakest ally, more (and harder) against a branded foe; wildfire: a Scorched foe's
 * death passes its Scorch on.
 */
export const traitSchema = z.discriminatedUnion('kind', [
  z.object({ id, kind: z.literal('hearthbrand'), burnPct: pct, bossBurnPct: pct }).strict(),
  z.object({ id, kind: z.literal('rimekiss'), chillPct: pct, rounds: level, bonusPct: pct }).strict(),
  z.object({ id, kind: z.literal('static_pips'), critPct: pct, charge: level }).strict(),
  z.object({ id, kind: z.literal('watchful_wick'), shieldPct: pct }).strict(),
  z.object({ id, kind: z.literal('tithe'), healPct: pct, brandedHealPct: pct, brandedBonusPct: pct }).strict(),
  z.object({ id, kind: z.literal('wildfire') }).strict(),
]);
export type TraitDef = z.infer<typeof traitSchema>;

/**
 * The die rolls a path reads on the board (pillar 1), each paid out in the next fight. echo: a move with one of
 * `faces` makes the first path skill fire twice (the copy at `damagePct`); gauge: `pips` on the ultimate gauge;
 * crit: a pair adds `critPct` crit; lantern: each move with one of `faces` lights a lantern (up to `max`, each a
 * `shieldPct` team shield), a pair adds `pairCharge` to the skill gauge; sun: the first path skill hits `damagePct`
 * harder and brands `brandRounds` longer, a triple brands the next gate's foes for `tripleBrandRounds`.
 */
export const synergySchema = z.discriminatedUnion('kind', [
  z.object({ id, kind: z.literal('echo'), faces: z.array(face).min(1), damagePct: pct }).strict(),
  z.object({ id, kind: z.literal('gauge'), faces: z.array(face).min(1), pips: level }).strict(),
  z.object({ id, kind: z.literal('crit'), critPct: pct }).strict(),
  z.object({ id, kind: z.literal('lantern'), faces: z.array(face).min(1), max: level, shieldPct: pct, pairCharge: level }).strict(),
  z.object({ id, kind: z.literal('sun'), faces: z.array(face).min(1), damagePct: pct, brandRounds: level, tripleBrandRounds: level }).strict(),
]);
export type PathSynergyDef = z.infer<typeof synergySchema>;

/** The path's own +1 on the ultimate gauge. */
export const GAUGE_TRIGGERS = ['scorched_death', 'frozen_skip', 'crit', 'vigil', 'branded_death'] as const;
export type GaugeTrigger = (typeof GAUGE_TRIGGERS)[number];

/** Monster roles a path card and the bot read (strong / weak against). */
export const PATH_ROLES = ['swarm', 'tank', 'armored', 'flyer', 'healer', 'summoner', 'poisoner', 'exploder', 'thief', 'boss'] as const;
export type PathRole = (typeof PATH_ROLES)[number];

const ultimateSchema = z
  .object({ id, effects: z.array(unitSkillEffect).min(1), powerByLevel: z.array(z.number().positive()).min(1) })
  .strict();
export type UltimateDef = z.infer<typeof ultimateSchema>;

export const pathSchema = z
  .object({
    id,
    /** The class (units.json id) that may walk it. */
    class: id,
    /** Display only: the path colour (hex). */
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    /** Lv2 path skill; it replaces the class skill once the path is chosen. */
    skill: unitSkillSchema,
    /** Lv4 empowered skill; it replaces the Lv2 one. */
    empowered: unitSkillSchema,
    traits: z.array(z.object({ tier: z.enum(['trait', 'empowered']), trait: traitSchema }).strict()).min(1),
    ultimate: ultimateSchema,
    trigger: z.enum(GAUGE_TRIGGERS),
    synergy: synergySchema,
    strong: z.array(z.enum(PATH_ROLES)),
    weak: z.array(z.enum(PATH_ROLES)),
  })
  .strict();
export type PathDef = z.infer<typeof pathSchema>;

export const pathsFileSchema = z
  .object({
    /** false: no path is ever offered and runs play exactly as before paths existed. */
    enabled: z.boolean(),
    /**
     * The class level each tier unlocks at. `secondPath`: the level a class that walks a path is offered a second one
     * (learned whole, every tier open; only one path is active at a time).
     */
    tiers: z.object({ skill: level, trait: level, empowered: level, ultimate: level, secondPath: level }).strict(),
    /** The ultimate gauge: `max` pips; `perCast` per path-skill cast, `gateStart` as a gate fight opens, `trigger` per path trigger. */
    gauge: z.object({ max: level, perCast: level, gateStart: level, trigger: level }).strict(),
    rules: z
      .object({
        /** Scorch on a boss or elite ticks at this share. */
        bossScorchPct: pct,
        frozen: z.object({ shatterPct: pct, immuneRounds: level }).strict(),
        brand: z.object({ maxRounds: level, summonRounds: level, bossInvertPct: pct }).strict(),
        /** Crit chance from every source together never goes past this once a path adds crit. */
        critCapPct: pct,
        /** Shields a path skill lays never stack past this share of a hero's max HP. */
        shieldCapPct: pct,
      })
      .strict(),
    /** How the bot reads monster roles: armor from `armoredMin`, HP of at least `tankHpPerAct` x act, a wave of `swarmSize`+. */
    bot: z.object({ armoredMin: z.number().nonnegative(), tankHpPerAct: z.number().positive(), swarmSize: level }).strict(),
    paths: z.array(pathSchema).min(1),
  })
  .strict();
export type PathsFile = z.infer<typeof pathsFileSchema>;

export interface PathsDef extends PathsFile {
  byId: Record<string, PathDef>;
  /** Path ids by class, in data order. */
  byClass: Record<string, string[]>;
  /** Every path skill (Lv2 and Lv4) by skill id. */
  skills: Record<string, UnitSkillDef>;
}

export function indexPaths(file: PathsFile): PathsDef {
  const byClass: Record<string, string[]> = {};
  for (const path of file.paths) (byClass[path.class] ??= []).push(path.id);
  const skills = Object.fromEntries(file.paths.flatMap((path) => [[path.skill.id, path.skill], [path.empowered.id, path.empowered]]));
  return { ...file, byId: Object.fromEntries(file.paths.map((path) => [path.id, path])), byClass, skills };
}

/** Ids unique, classes real, tiers in order, every path skill sized to the level table. */
export function validatePaths(file: PathsFile, units: Record<string, { skills: Array<{ id: string }> }>, maxLevel: number): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  const unitSkills = new Set(Object.values(units).flatMap((unit) => unit.skills.map((skill) => skill.id)));
  for (const path of file.paths) {
    for (const ref of [path.id, path.skill.id, path.empowered.id, path.ultimate.id, path.synergy.id, ...path.traits.map((t) => t.trait.id)]) {
      if (seen.has(ref)) problems.push(`paths.json: duplicate id "${ref}"`);
      if (unitSkills.has(ref)) problems.push(`paths.json: "${ref}" is already a class skill id`);
      seen.add(ref);
    }
    if (!(path.class in units)) problems.push(`paths.json: ${path.id} names unknown class "${path.class}"`);
    for (const table of [path.skill.powerByLevel, path.empowered.powerByLevel, path.ultimate.powerByLevel]) {
      if (table.length !== maxLevel) problems.push(`paths.json: ${path.id} needs ${maxLevel} powerByLevel entries`);
    }
  }
  const { skill, trait, empowered, ultimate, secondPath } = file.tiers;
  if (!(skill <= trait && trait <= empowered && Math.max(skill, trait, empowered, ultimate) <= maxLevel && ultimate >= skill)) problems.push('paths.json: tiers must climb from the skill and stay within the max level');
  // A second path comes with every tier open, so it cannot come before the last tier.
  if (!(secondPath >= Math.max(skill, trait, empowered, ultimate) && secondPath <= maxLevel)) problems.push('paths.json: secondPath must be at or past every tier and within the max level');
  return problems;
}

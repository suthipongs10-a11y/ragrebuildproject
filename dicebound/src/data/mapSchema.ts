import { z } from 'zod';
import { difficultyIdSchema, type DifficultyId } from './difficultySchema';
import { lapSchema, type LapDef } from './gameSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/**
 * Wind (a board rule): every lap blows one way. A tailwind adds `tailwindSteps` to every move, a headwind
 * adds `headwindSteps` (negative), and a move never goes below `minSteps`. Each lap's wind is drawn at
 * `tailwindChance`, one lap ahead, so the next lap's wind can be forecast.
 */
export const windRuleSchema = z
  .object({
    tailwindSteps: z.number().int().positive(),
    headwindSteps: z.number().int().negative(),
    minSteps: z.number().int().positive(),
    tailwindChance: z.number().min(0).max(1),
  })
  .strict();
export type WindRuleDef = z.infer<typeof windRuleSchema>;

/**
 * Frostcrust (a board rule): as every lap begins, `frozenCount` random tiles freeze (never the gate, a bazaar,
 * or the tile under the pawn). Landing on a frozen tile skips it and shatters it for `shatterDust` dust of its
 * drop slot's kind; it turns molten until the lap ends. A molten landing gives `moltenMultiplier` times the gifts
 * and drops, then burns the front unit `moltenBurnPct`% of its max HP (never lethal). Board burns a unit takes in
 * one lap never add up past `boardBurnCapPct`%.
 */
export const frostcrustRuleSchema = z
  .object({
    frozenCount: z.number().int().positive(),
    shatterDust: z.number().int().positive(),
    moltenMultiplier: z.number().int().min(2),
    moltenBurnPct: z.number().positive(),
    boardBurnCapPct: z.number().positive(),
  })
  .strict();
export type FrostcrustRuleDef = z.infer<typeof frostcrustRuleSchema>;

/**
 * A map: the road a board-mode run is played on. The first map in maps.json is the original one, whose
 * board comes from the run setup and whose laps come from the difficulty level. Other maps may fix their
 * own board, supply their own lap list (with their own wave pools and backdrops) and switch on board rules.
 */
export const mapSchema = z
  .object({
    id,
    /** Board this map always uses; null = the board picked at setup (boards.json). */
    board: id.nullable(),
    /** Lap set this map plays (key of the map lap files); null = the difficulty level's laps. */
    laps: id.nullable(),
    /** Difficulty levels this map may be played at. */
    difficulties: z.array(difficultyIdSchema).min(1),
    /** Opened by winning a run on `map` at `difficulty`; null = always open. */
    unlockedBy: z.object({ map: id, difficulty: difficultyIdSchema }).strict().nullable(),
    wind: windRuleSchema.nullable(),
    /** Absent = no frostcrust. */
    frostcrust: frostcrustRuleSchema.optional(),
    /** Kept off the map picker (its art is not made yet); runs can still be started on it by id. */
    hidden: z.boolean().optional(),
  })
  .strict();
export type MapDef = z.infer<typeof mapSchema>;

/** A map's lap: a normal lap plus an optional backdrop (`bg_<backdrop>`) used instead of `bg_<theme>`. */
export const mapLapSchema = lapSchema.extend({ backdrop: id.optional() });
export type MapLapDef = z.infer<typeof mapLapSchema>;
export const mapLapListSchema = z.array(mapLapSchema);

export interface MapContent {
  /** In maps.json order; the first is the original map. */
  order: string[];
  byId: Record<string, MapDef>;
  /** Lap lists supplied by maps, by lap-set id. */
  laps: Record<string, MapLapDef[]>;
}

interface Refs {
  boards: Record<string, unknown>;
  monsters: Record<string, unknown>;
  wavePools: Record<string, unknown>;
  hazards: Record<string, unknown>;
  normalLaps: LapDef[];
}

/** Cross-references zod cannot see. Returns every problem found. */
export function validateMaps(maps: MapDef[], lapSets: Record<string, MapLapDef[]>, refs: Refs): string[] {
  const problems: string[] = [];
  const where = 'maps.json';
  const ids = new Set<string>();
  for (const map of maps) {
    if (ids.has(map.id)) problems.push(`${where}: duplicate id "${map.id}"`);
    ids.add(map.id);
  }
  const first = maps[0];
  if (!first) problems.push(`${where}: at least one map is required`);
  else if (first.board !== null || first.laps !== null || first.wind !== null || first.unlockedBy !== null || first.frostcrust !== undefined || first.hidden === true) problems.push(`${where}: the first map is the original one: no fixed board, laps, wind, frost, unlock or hiding`);
  for (const map of maps) {
    if (map.board !== null && !(map.board in refs.boards)) problems.push(`${where}: ${map.id} unknown board "${map.board}"`);
    if (map.laps !== null && !(map.laps in lapSets)) problems.push(`${where}: ${map.id} unknown lap set "${map.laps}"`);
    if (map.unlockedBy && !ids.has(map.unlockedBy.map)) problems.push(`${where}: ${map.id} unknown map "${map.unlockedBy.map}"`);
    if (map.unlockedBy?.map === map.id) problems.push(`${where}: ${map.id} cannot unlock itself`);
    if (map.laps !== null && map.difficulties.some((d: DifficultyId) => d !== 'normal')) problems.push(`${where}: ${map.id} has its own laps, so it can only be played on normal`);
  }
  // Board art is picked by theme: a map lap may only reuse an act/theme pair of laps.json.
  const pairs = new Set(refs.normalLaps.map((lap) => `${lap.act}:${lap.theme}`));
  for (const [set, laps] of Object.entries(lapSets)) {
    const file = `laps_${set}.json`;
    if (laps.length === 0) problems.push(`${file}: at least one lap is required`);
    laps.forEach((lap, i) => {
      if (lap.lap !== i + 1) problems.push(`${file}: entry ${i} should be lap ${i + 1}`);
      if (!pairs.has(`${lap.act}:${lap.theme}`)) problems.push(`${file}: lap ${lap.lap} act ${lap.act} / theme ${lap.theme} is not an act of laps.json`);
      if (!(lap.wavePool in refs.wavePools)) problems.push(`${file}: unknown wave pool "${lap.wavePool}"`);
      for (const m of lap.gate.monsters) if (!(m in refs.monsters)) problems.push(`${file}: unknown monster "${m}"`);
      if (lap.hazard && !(lap.hazard.kind in refs.hazards)) problems.push(`${file}: unknown hazard "${lap.hazard.kind}"`);
    });
  }
  return problems;
}

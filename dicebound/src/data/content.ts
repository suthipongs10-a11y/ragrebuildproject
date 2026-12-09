import { z } from 'zod';
import ascensionsJson from './game/ascensions.json';
import boardsJson from './game/boards.json';
import charmsJson from './game/charms.json';
import difficultiesJson from './game/difficulties.json';
import elitesJson from './game/elites.json';
import bountyJson from './game/bounty.json';
import wanderersJson from './game/wanderers.json';
import spiritsJson from './game/fortune_spirits.json';
import pathsJson from './game/paths.json';
import chipTreeJson from './game/chip_tree.json';
import lapsHardJson from './game/laps_hard.json';
import lapsHellJson from './game/laps_hell.json';
import lapsGaleJson from './game/laps_gale.json';
import lapsCinderJson from './game/laps_cinder.json';
import lapsEbbingJson from './game/laps_ebbing.json';
import mapsJson from './game/maps.json';
import facesJson from './game/faces.json';
import fatesJson from './game/fates.json';
import hazardsJson from './game/hazards.json';
import helpersJson from './game/helpers.json';
import itemsJson from './game/items.json';
import leadersJson from './game/leaders.json';
import relicsJson from './game/relics.json';
import shopJson from './game/shop.json';
import lapsJson from './game/laps.json';
import monstersJson from './game/monsters.json';
import rulesJson from './game/rules.json';
import synergiesJson from './game/synergies.json';
import tilesJson from './game/tiles.json';
import unlocksJson from './game/unlocks.json';
import unitsJson from './game/units.json';
import wavesJson from './game/waves.json';
import {
  ascensionSchema, boardSchema, faceSchema, fateSchema, hazardSchema, lapSchema, leaderSchema, relicSchema, shopItemSchema, unlockSchema, monsterSchema, rulesSchema, synergySchema, tileSchema, unitSchema, wavePoolSchema,
  type AscensionDef, type BoardDef, type FaceDef, type FateDef, type HazardDef, type LapDef, type LeaderDef, type RelicDef, type ShopItemDef, type UnlockDef, type MonsterDef, type Rules, type SynergyDef, type TileDef, type UnitDef, type WavePoolDef,
} from './gameSchema';
import { charmsFileSchema, validateCharms, type CharmDef, type CharmOfferDef, type CharmsFile } from './charmSchema';
import { difficultiesFileSchema, lapListSchema, validateDifficulties, type DifficultiesFile, type DifficultyContent, type DifficultyId } from './difficultySchema';
import { elitesFileSchema, indexElites, validateElites, type EliteContent, type ElitesFile } from './eliteSchema';
import { validateItems } from './itemRefs';
import { itemsSchema, type AffixDef, type ItemBaseDef, type ItemsDef } from './itemSchema';
import { chipTreeFileSchema, indexChipTree, validateChipTree, type ChipTreeContent, type ChipTreeFile } from './chipTreeSchema';
import { helpersFileSchema, indexHelpers, validateHelpers, type HelperContent, type HelpersFile } from './helperSchema';
import { bountyFileSchema, validateBounty, type BountyDef } from './bountySchema';
import { validateWanderers, wanderersFileSchema, type WanderersDef } from './wandererSchema';
import { spiritsFileSchema, validateSpirits, type SpiritsDef } from './spiritSchema';
import { mapLapListSchema, mapSchema, validateMaps, type MapContent, type MapDef } from './mapSchema';
import { indexPaths, pathsFileSchema, validatePaths, type PathsDef, type PathsFile } from './pathSchema';

/** Everything the sim needs to know about the game, validated and indexed by id. */
export interface Content {
  rules: Rules;
  units: Record<string, UnitDef>;
  monsters: Record<string, MonsterDef>;
  tiles: Record<string, TileDef>;
  boards: Record<string, BoardDef>;
  synergies: SynergyDef[];
  wavePools: Record<string, WavePoolDef>;
  /** In play order; laps[0] is lap 1. */
  laps: LapDef[];
  leaders: Record<string, LeaderDef>;
  relics: Record<string, RelicDef>;
  faces: Record<string, FaceDef>;
  shopItems: Record<string, ShopItemDef>;
  fates: FateDef[];
  hazards: Record<string, HazardDef>;
  /** In level order; ascensions[0] is level 1. */
  ascensions: AscensionDef[];
  unlocks: UnlockDef[];
  /** Equipment rules, drop tables and the item catalogue (items.json). */
  items: ItemsDef;
  itemBases: Record<string, ItemBaseDef>;
  affixes: Record<string, AffixDef>;
  /** Run-long rule-bending relics (charms.json), by id. */
  charms: Record<string, CharmDef>;
  /** When and how charms are offered. */
  charmOffer: CharmOfferDef;
  /** Difficulty levels, their lap lists, run modifiers and the run-end currency (difficulties.json). */
  difficulty: DifficultyContent;
  /** Elite affixes, when they appear and what they pay (elites.json). */
  elites: EliteContent;
  /** The roads a run can be played on (maps.json) and the lap lists they bring. */
  maps: MapContent;
  /** Permanent perks bought with Bone Chips (chip_tree.json). */
  chipTree: ChipTreeContent;
  /** Summoned allies crafted at the altar (helpers.json). */
  helpers: HelperContent;
  /** The Gadabout Purse, a moving bounty on the board (bounty.json). */
  bounty: BountyDef;
  /** Board wanderers: Mossbell, Tollgnaw and the Glimmerhare (wanderers.json). */
  wanderers: WanderersDef;
  /** Fortune spirits that may follow a triple, a straight or a 6-6-6 (fortune_spirits.json). */
  spirits: SpiritsDef;
  /** Skill paths a class picks once its skill reaches the path level (paths.json). */
  paths: PathsDef;
}

export interface RawContent {
  rules: unknown; units: unknown; monsters: unknown; tiles: unknown;
  boards: unknown; synergies: unknown; waves: unknown; laps: unknown;
  leaders: unknown; relics: unknown; faces: unknown; shop: unknown; fates: unknown; hazards: unknown; ascensions: unknown; unlocks: unknown; items: unknown; charms: unknown;
  difficulties: unknown;
  elites: unknown;
  /** Lap lists beyond laps.json, by lap-set id (difficulties.json `laps`). */
  extraLaps: Record<string, unknown>;
  maps: unknown;
  /** Lap lists supplied by maps, by lap-set id (maps.json `laps`). */
  mapLaps: Record<string, unknown>;
  chipTree: unknown;
  helpers: unknown;
  bounty: unknown;
  wanderers: unknown;
  spirits: unknown;
  paths: unknown;
}

export class ContentError extends Error {
  constructor(readonly problems: string[]) {
    super(`Invalid game data:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  }
}

/** Validates shapes, then ids and cross-references. Throws ContentError listing every problem. */
export function parseContent(raw: RawContent): Content {
  const problems: string[] = [];
  const parse = <T>(file: string, schema: z.ZodType<T>, value: unknown, fallback: T): T => {
    const result = schema.safeParse(value);
    if (result.success) return result.data;
    for (const issue of result.error.issues) problems.push(`${file}: ${issue.path.join('.')} ${issue.message}`);
    return fallback;
  };
  const index = <T extends { id: string }>(file: string, list: T[]): Record<string, T> => {
    const out: Record<string, T> = {};
    for (const item of list) {
      if (item.id in out) problems.push(`${file}: duplicate id "${item.id}"`);
      out[item.id] = item;
    }
    return out;
  };

  const rules = parse('rules.json', rulesSchema, raw.rules, null as unknown as Rules);
  const units = index('units.json', parse('units.json', z.array(unitSchema), raw.units, []));
  const monsters = index('monsters.json', parse('monsters.json', z.array(monsterSchema), raw.monsters, []));
  const tiles = index('tiles.json', parse('tiles.json', z.array(tileSchema), raw.tiles, []));
  const boards = index('boards.json', parse('boards.json', z.array(boardSchema), raw.boards, []));
  const synergies = parse('synergies.json', z.array(synergySchema), raw.synergies, []);
  const wavePools = index('waves.json', parse('waves.json', z.array(wavePoolSchema), raw.waves, []));
  const laps = parse('laps.json', z.array(lapSchema), raw.laps, []);
  const leaders = index('leaders.json', parse('leaders.json', z.array(leaderSchema), raw.leaders, []));
  const relics = index('relics.json', parse('relics.json', z.array(relicSchema), raw.relics, []));
  const faces = index('faces.json', parse('faces.json', z.array(faceSchema), raw.faces, []));
  const shopItems = index('shop.json', parse('shop.json', z.array(shopItemSchema), raw.shop, []));
  const fates = parse('fates.json', z.array(fateSchema), raw.fates, []);
  const ascensions = parse('ascensions.json', z.array(ascensionSchema), raw.ascensions, []);
  const unlocks = parse('unlocks.json', z.array(unlockSchema), raw.unlocks, []);
  const hazards = index('hazards.json', parse('hazards.json', z.array(hazardSchema), raw.hazards, []));
  const items = parse('items.json', itemsSchema, raw.items, null as unknown as ItemsDef);
  const charmsFile = parse('charms.json', charmsFileSchema, raw.charms, null as unknown as CharmsFile);
  const difficultyFile = parse('difficulties.json', difficultiesFileSchema, raw.difficulties, null as unknown as DifficultiesFile);
  const elitesFile = parse('elites.json', elitesFileSchema, raw.elites, null as unknown as ElitesFile);
  const extraLaps = Object.fromEntries(Object.entries(raw.extraLaps).map(([set, list]) => [set, parse(`laps_${set}.json`, lapListSchema, list, [])]));
  const maps = parse('maps.json', z.array(mapSchema), raw.maps, [] as MapDef[]);
  const mapLaps = Object.fromEntries(Object.entries(raw.mapLaps).map(([set, list]) => [set, parse(`laps_${set}.json`, mapLapListSchema, list, [])]));
  const chipTreeFile = parse('chip_tree.json', chipTreeFileSchema, raw.chipTree, null as unknown as ChipTreeFile);
  const helpersFile = parse('helpers.json', helpersFileSchema, raw.helpers, null as unknown as HelpersFile);
  const bounty = parse('bounty.json', bountyFileSchema, raw.bounty, null as unknown as BountyDef);
  const wanderers = parse('wanderers.json', wanderersFileSchema, raw.wanderers, null as unknown as WanderersDef);
  const spirits = parse('fortune_spirits.json', spiritsFileSchema, raw.spirits, null as unknown as SpiritsDef);
  const pathsFile = parse('paths.json', pathsFileSchema, raw.paths, null as unknown as PathsFile);
  if (problems.length > 0 || !rules || !items || !charmsFile || !difficultyFile || !elitesFile || !chipTreeFile || !helpersFile || !bounty || !wanderers || !spirits || !pathsFile) throw new ContentError(problems);
  const itemBases = index('items.json', items.bases);
  const affixes = index('items.json', items.affixes);

  const need = (file: string, what: string, table: Record<string, unknown>, ref: string): void => {
    if (!(ref in table)) problems.push(`${file}: unknown ${what} "${ref}"`);
  };
  index('synergies.json', synergies);
  const tierCount = rules.unitXpForTier.length;
  if (rules.upgradeCosts.length !== rules.maxStars - 1) problems.push('rules.json: upgradeCosts needs maxStars - 1 entries');
  if (rules.die.critFace < rules.die.min || rules.die.critFace > rules.die.max) problems.push('rules.json: die.critFace is not a face of the die');
  need('rules.json', 'board', boards, rules.startingBoard);
  need('rules.json', 'leader', leaders, rules.startingLeader);
  index('fates.json', fates);
  for (const leader of Object.values(leaders)) for (const unit of leader.startingUnits) need('leaders.json', 'unit', units, unit);
  if (rules.shopDiscountByStars.length !== rules.maxStars || rules.fateGoodChanceByStars.length !== rules.maxStars) problems.push('rules.json: per-star arrays need maxStars entries');
  if (!fates.some((f) => f.good) || !fates.some((f) => !f.good)) problems.push('fates.json: needs at least one good and one bad card');
  if (Object.keys(faces).length === 0 || Object.keys(relics).length === 0) problems.push('faces.json / relics.json: must not be empty');
  for (const unit of rules.startingUnits) need('rules.json', 'unit', units, unit);
  for (const unit of Object.values(units)) {
    if (unit.tiers.length !== tierCount) problems.push(`units.json: ${unit.id} needs ${tierCount} tiers`);
    if (unit.role === 'healer' && unit.tiers.some((t) => t.heal === undefined)) problems.push(`units.json: healer ${unit.id} needs "heal" on every tier`);
    if (unit.role === 'aoe' && unit.aoeShare === undefined) problems.push(`units.json: aoe unit ${unit.id} needs "aoeShare"`);
  }
  for (const monster of Object.values(monsters)) {
    if (monster.traits.includes('thief') && monster.stealGold === undefined) problems.push(`monsters.json: thief ${monster.id} needs "stealGold"`);
    const moves = [...(monster.skill?.effects ?? []), ...(monster.mechanics?.periodic ?? []).flatMap((p) => p.effects)];
    const skillSummons = moves.flatMap((e) => (e.kind === 'summon' ? e.monsters : []));
    if (monster.special && monster.signature) problems.push(`monsters.json: ${monster.id} has both "special" and "signature"`);
    if (monster.mechanics?.shelter) need('monsters.json', 'monster', monsters, monster.mechanics.shelter.monster);
    for (const ref of [...(monster.onDeath?.spawn ?? []), ...(monster.summon ? [monster.summon.monster] : []), ...skillSummons]) need('monsters.json', 'monster', monsters, ref);
  }
  for (const tile of Object.values(tiles)) {
    const effect = tile.effect;
    if ('values' in effect && effect.values.length !== rules.maxStars) problems.push(`tiles.json: ${tile.id} needs ${rules.maxStars} values`);
    if (effect.kind === 'wind_vane' && effect.nudges.length !== rules.maxStars) problems.push(`tiles.json: ${tile.id} needs ${rules.maxStars} nudges`);
    if (effect.kind === 'recruit') need('tiles.json', 'unit', units, effect.unit);
  }
  for (const board of Object.values(boards)) {
    for (const tile of board.tiles) need('boards.json', 'tile', tiles, tile);
    if (tiles[board.tiles[0] ?? '']?.type !== 'gate') problems.push(`boards.json: ${board.id} must start on a gate tile`);
    if (board.tiles.filter((t) => tiles[t]?.type === 'gate').length !== 1) problems.push(`boards.json: ${board.id} needs exactly one gate`);
    if (board.tiles.length <= rules.die.max) problems.push(`boards.json: ${board.id} must be longer than the highest die face`);
  }
  for (const synergy of synergies) {
    for (const tile of synergy.tiles) need('synergies.json', 'tile', tiles, tile);
    if (synergy.tiers.length > rules.maxStars - 1) problems.push(`synergies.json: ${synergy.id} has more tiers than star levels allow`);
  }
  for (const pool of Object.values(wavePools)) for (const wave of pool.waves) for (const m of wave) need('waves.json', 'monster', monsters, m);
  laps.forEach((lap, i) => {
    if (lap.lap !== i + 1) problems.push(`laps.json: entry ${i} should be lap ${i + 1}`);
    need('laps.json', 'wave pool', wavePools, lap.wavePool);
    for (const m of lap.gate.monsters) need('laps.json', 'monster', monsters, m);
    if (lap.hazard) need('laps.json', 'hazard', hazards, lap.hazard.kind);
  });
  if (laps.length === 0) problems.push('laps.json: at least one lap is required');
  ascensions.forEach((a, i) => {
    if (a.level !== i + 1) problems.push(`ascensions.json: entry ${i} should be level ${i + 1}`);
  });
  index('unlocks.json', unlocks);
  const unlockTables: Record<string, Record<string, unknown>> = { leader: leaders, tile: tiles, face: faces, board: boards };
  for (const unlock of unlocks) need('unlocks.json', unlock.kind, unlockTables[unlock.kind] ?? {}, unlock.target);
  problems.push(...validateItems(items, rules, units, tiles));
  problems.push(...validateCharms(charmsFile, rules, laps.length));
  problems.push(...validateDifficulties(difficultyFile, extraLaps, { monsters, wavePools, hazards, normalLaps: laps, weightRows: items.drops.weightsByStars.length }));
  problems.push(...validateElites(elitesFile, monsters));
  problems.push(...validateMaps(maps, mapLaps, { boards, tiles, monsters, wavePools, hazards, normalLaps: laps }));
  problems.push(...validateChipTree(chipTreeFile, { charms: Object.fromEntries(charmsFile.charms.map((c) => [c.id, c])), relics, fates: fates.map((f) => f.id), faces, units }));
  // A gated fate deck must still hold a good and a bad card before anything is unlocked.
  const gatedFates = new Set(chipTreeFile.nodes.flatMap((n) => (n.kind === 'unlock' ? n.fates : [])));
  const openFates = fates.filter((f) => !gatedFates.has(f.id));
  if (!openFates.some((f) => f.good) || !openFates.some((f) => !f.good)) problems.push('chip_tree.json: gating leaves the fate deck without a good or a bad card');
  problems.push(...validateHelpers(helpersFile));
  problems.push(...validateBounty(bounty, boards));
  problems.push(...validateWanderers(wanderers));
  problems.push(...validateSpirits(spirits, { faces, dieMax: rules.die.max }));
  problems.push(...validatePaths(pathsFile, units, rules.skills.maxLevel));
  if (problems.length > 0) throw new ContentError(problems);
  const charms = Object.fromEntries(charmsFile.charms.map((charm) => [charm.id, charm]));
  const elites = indexElites(elitesFile);
  const difficulty = { ...indexDifficulties(difficultyFile, laps, extraLaps), eliteTraits: elites.affixes };
  return { elites, rules, units, monsters, tiles, boards, synergies, wavePools, laps, leaders, relics, faces, shopItems, fates, hazards, ascensions, unlocks, items, itemBases, affixes, charms, charmOffer: charmsFile.offer, difficulty, maps: { order: maps.map((m) => m.id), byId: Object.fromEntries(maps.map((m) => [m.id, m])), laps: mapLaps }, chipTree: indexChipTree(chipTreeFile), helpers: indexHelpers(helpersFile), bounty, wanderers, spirits, paths: indexPaths(pathsFile) };
}

function indexDifficulties(file: DifficultiesFile, normalLaps: LapDef[], extraLaps: Record<string, LapDef[]>): DifficultyContent {
  const byId = <T extends { id: string }>(list: T[]): Record<string, T> => Object.fromEntries(list.map((item) => [item.id, item]));
  const levels = byId(file.difficulties) as DifficultyContent['levels'];
  const lapsOf = (id: DifficultyId): LapDef[] => (levels[id].laps === 'normal' ? normalLaps : (extraLaps[levels[id].laps] ?? normalLaps));
  return {
    shards: file.shards,
    minSkillCharge: file.minSkillCharge,
    skills: file.skills,
    grantedSkills: file.grantedSkills,
    bossPhases: file.bossPhases,
    eliteTraits: {},
    modifiers: byId(file.modifiers),
    levels,
    laps: { normal: lapsOf('normal'), hard: lapsOf('hard'), hell: lapsOf('hell') },
  };
}

export const RAW_CONTENT: RawContent = {
  rules: rulesJson, units: unitsJson, monsters: monstersJson, tiles: tilesJson,
  boards: boardsJson, synergies: synergiesJson, waves: wavesJson, laps: lapsJson,
  leaders: leadersJson, relics: relicsJson, faces: facesJson, shop: shopJson, fates: fatesJson, hazards: hazardsJson, ascensions: ascensionsJson, unlocks: unlocksJson, items: itemsJson, charms: charmsJson,
  difficulties: difficultiesJson, elites: elitesJson, extraLaps: { hard: lapsHardJson, hell: lapsHellJson },
  maps: mapsJson, mapLaps: { gale: lapsGaleJson, cinder: lapsCinderJson, ebbing: lapsEbbingJson }, chipTree: chipTreeJson, helpers: helpersJson, bounty: bountyJson, wanderers: wanderersJson, spirits: spiritsJson, paths: pathsJson,
};

export function loadContent(): Content {
  return parseContent(RAW_CONTENT);
}

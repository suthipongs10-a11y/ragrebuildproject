import type { Content } from '../data/content';
import type { DifficultyId } from '../data/difficultySchema';
import type { UnlockDef } from '../data/gameSchema';
import { difficultyDef, difficultyOrder, difficultyUnlocked, lapsFor, runShards } from '../sim/difficulty';
import { defaultMapId, listedMaps, mapDef, mapOwnedBoards, mapUnlocked } from '../sim/maps';
import type { GameEvent } from '../sim/types';
import { legacyPerkCost } from './legacyChipTree';

export const SAVE_VERSION = 4;

/** The only map before v3: every win booked until then was won on it. */
const V2_MAP = 'classic';

export interface Settings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  /** Locale id, or 'auto' to follow the platform language. */
  language: string;
  gameSpeed: number;
  /** Less screen shake and flashing. */
  reduceMotion: boolean;
  /** Battle choreography on the first map: standing classic or the duel (beta). */
  battleStyle: 'duel' | 'classic';
  muteWhenUnfocused: boolean;
  windowMode: 'windowed' | 'borderless' | 'fullscreen';
}

export type CodexKind = 'monsters' | 'relics' | 'tiles' | 'faces' | 'items';

/** Everything that outlives a run: stats that drive unlocks, the collection book, settings. */
export interface Profile {
  saveVersion: number;
  runs: number;
  wins: number;
  bestLap: number;
  /** Highest ascension the player may start a run at. */
  ascensionUnlocked: number;
  /** Runs won on each difficulty: a win on one opens the next (difficultyUnlocked). */
  difficultyWins: Partial<Record<DifficultyId, number>>;
  /** Runs won on each map, per difficulty: a win can open a new map (mapUnlocked). */
  mapWins: Record<string, Partial<Record<DifficultyId, number>>>;
  /** Cross-run currency banked by every finished run (difficulties.json shards); spent in the Bone Chip tree. */
  shards: number;
  /** Bone Chip tree nodes bought so far (chip_tree.json ids); every new run starts with them. */
  perks: string[];
  /** Side chosen on each bought fork node (a fork not listed plays side 'a'); switchable for free outside a run. */
  forks: Record<string, 'a' | 'b'>;
  /** Chips refunded when the tree was rebuilt (save v4); above 0 until the notice has been shown once. */
  chipRefund: number;
  seen: Record<CodexKind, string[]>;
  /** Tutorial tips already shown. */
  tips: string[];
  settings: Settings;
}

export function defaultSettings(): Settings {
  return { masterVolume: 0.8, musicVolume: 0.6, sfxVolume: 0.8, language: 'auto', gameSpeed: 1, reduceMotion: false, battleStyle: 'duel', muteWhenUnfocused: true, windowMode: 'windowed' };
}

export function defaultProfile(): Profile {
  return { saveVersion: SAVE_VERSION, runs: 0, wins: 0, bestLap: 0, ascensionUnlocked: 0, difficultyWins: {}, mapWins: {}, shards: 0, perks: [], forks: {}, chipRefund: 0, seen: { monsters: [], relics: [], tiles: [], faces: [], items: [] }, tips: [], settings: defaultSettings() };
}

/** One step per version: migrations[n] turns a version-n save into version n+1. */
const migrations: Array<(old: Record<string, unknown>) => Record<string, unknown>> = [
  // v0 (never shipped) -> v1: nothing to carry over.
  () => ({ ...defaultProfile() }),
  // v1 -> v2: difficulties and shards. Every win so far was on Normal, so those players already have Hard open.
  (old) => ({ ...old, difficultyWins: { normal: typeof old['wins'] === 'number' ? old['wins'] : 0 }, shards: 0 }),
  // v2 -> v3: wins per map. Every win so far was on the original map.
  (old) => ({ ...old, mapWins: { [V2_MAP]: { ...((old['difficultyWins'] as Record<string, number> | undefined) ?? {}) } } }),
  // v3 -> v4: the Bone Chip tree was rebuilt (choices instead of numbers). Every chip spent comes back, the old perks are
  // cleared and the menu tells the player once.
  (old) => {
    const refund = legacyPerkCost(old['perks']);
    const shards = typeof old['shards'] === 'number' ? old['shards'] : 0;
    return { ...old, shards: shards + refund, perks: [], forks: {}, chipRefund: refund };
  },
];

/** Upgrades an old save step by step, then fills in anything a newer build added. Throws on a save from the future. */
export function migrateProfile(raw: unknown): Profile {
  if (typeof raw !== 'object' || raw === null) throw new Error('profile is not an object');
  let data = raw as Record<string, unknown>;
  let version = typeof data['saveVersion'] === 'number' ? data['saveVersion'] : 0;
  if (version > SAVE_VERSION) throw new Error(`profile is from a newer build (v${version})`);
  while (version < SAVE_VERSION) {
    const step = migrations[version];
    if (!step) throw new Error(`no migration from v${version}`);
    data = step(data);
    version++;
  }
  const base = defaultProfile();
  const loaded = data as Partial<Profile>;
  return {
    ...base,
    ...loaded,
    saveVersion: SAVE_VERSION,
    seen: { ...base.seen, ...(loaded.seen ?? {}) },
    perks: [...(loaded.perks ?? [])],
    forks: { ...(loaded.forks ?? {}) },
    difficultyWins: { ...(loaded.difficultyWins ?? {}) },
    mapWins: Object.fromEntries(Object.entries(loaded.mapWins ?? {}).map(([id, wins]) => [id, { ...wins }])),
    settings: { ...base.settings, ...(loaded.settings ?? {}) },
  };
}

function conditionMet(profile: Profile, unlock: UnlockDef): boolean {
  const c = unlock.condition;
  return c.type === 'reach_lap' ? profile.bestLap >= c.lap : profile.wins >= c.count;
}

/** Ids of everything of one kind the player may use: whatever needs no unlock, plus what they have earned. */
export function available(content: Content, profile: Profile, kind: UnlockDef['kind']): string[] {
  const all: Record<UnlockDef['kind'], string[]> = {
    leader: Object.keys(content.leaders),
    // A board a map fixes for itself comes with that map, not with the board picker.
    board: Object.keys(content.boards).filter((id) => !mapOwnedBoards(content).has(id)),
    face: Object.keys(content.faces),
    tile: Object.values(content.tiles).filter((t) => t.reward).map((t) => t.id),
  };
  const locked = new Set(content.unlocks.filter((u) => u.kind === kind && !conditionMet(profile, u)).map((u) => u.target));
  return all[kind].filter((id) => !locked.has(id));
}

export function unlockedIds(content: Content, profile: Profile): string[] {
  return content.unlocks.filter((u) => conditionMet(profile, u)).map((u) => u.id);
}

/** Collection id of one item entry: a base at a rarity. */
export const itemEntryId = (baseId: string, rarity: string): string => `${baseId}:${rarity}`;

function note(list: string[], id: string | undefined): void {
  if (id && !list.includes(id)) list.push(id);
}

/** Fills the collection book from what just happened on screen. Returns true if anything was new. */
export function recordSeen(profile: Profile, events: GameEvent[], boardTiles: string[]): boolean {
  const before = JSON.stringify(profile.seen);
  for (const tileId of boardTiles) note(profile.seen.tiles, tileId);
  for (const event of events) {
    if (event.type === 'WaveSpawned' || event.type === 'GateFightStarted') for (const enemy of event.enemies) note(profile.seen.monsters, enemy.monsterId);
    if (event.type === 'MonsterSummoned') note(profile.seen.monsters, event.enemy.monsterId);
    if (event.type === 'RelicGained') note(profile.seen.relics, event.relicId);
    if (event.type === 'FacePlaced') note(profile.seen.faces, event.faceId);
    if (event.type === 'TilePlaced') note(profile.seen.tiles, event.tileId);
    // ItemDropped is raised for every item the player receives (drops and bazaar purchases alike), never for stock merely shown.
    if (event.type === 'ItemDropped') note(profile.seen.items, itemEntryId(event.item.baseId, event.item.rarity));
    // An upgraded item becomes a new codex entry (base:rarity) without ever being dropped.
    if (event.type === 'ItemUpgraded') note(profile.seen.items, itemEntryId(event.after.baseId, event.after.rarity));
  }
  return JSON.stringify(profile.seen) !== before;
}

export interface RunOutcome {
  won: boolean;
  /** Lap the run ended on (a won run counts as one past the last lap for unlock purposes). */
  lap: number;
  ascension: number;
  /** Omitted = 'normal'. */
  difficulty?: DifficultyId;
  /** Omitted = the original map. */
  map?: string;
}

/** What recordRun reports: unlocks, a new ascension, the shards banked and a difficulty the run opened. */
export interface RunRecord {
  unlocked: UnlockDef[];
  ascensionUp: boolean;
  shards: number;
  difficultyUnlocked: DifficultyId | null;
  /** Maps this run opened. */
  mapsUnlocked: string[];
}

/** Books a finished run (stats, wins per difficulty, shards) and reports what it unlocked. */
export function recordRun(content: Content, profile: Profile, outcome: RunOutcome): RunRecord {
  const before = new Set(unlockedIds(content, profile));
  const difficulty = outcome.difficulty ?? 'normal';
  const closed = difficultyOrder(content).filter((id) => !difficultyUnlocked(content, profile, id));
  const closedMaps = listedMaps(content).filter((id) => !mapUnlocked(content, profile, id));
  const map = outcome.map ?? defaultMapId(content);
  profile.runs++;
  profile.bestLap = Math.max(profile.bestLap, outcome.won ? lapsFor(content, difficulty).length + 1 : outcome.lap);
  const { shards } = runShards(content, difficulty, outcome.won, outcome.lap);
  profile.shards += shards;
  let ascensionUp = false;
  if (outcome.won) {
    profile.wins++;
    profile.difficultyWins[difficulty] = (profile.difficultyWins[difficulty] ?? 0) + 1;
    const wins = (profile.mapWins[map] ??= {});
    wins[difficulty] = (wins[difficulty] ?? 0) + 1;
    // Winning at your highest available level opens the next one.
    if (outcome.ascension >= profile.ascensionUnlocked && profile.ascensionUnlocked < content.ascensions.length) {
      profile.ascensionUnlocked++;
      ascensionUp = true;
    }
  }
  const opened = closed.find((id) => difficultyUnlocked(content, profile, id) && difficultyDef(content, id).unlockedBy === difficulty) ?? null;
  const mapsUnlocked = closedMaps.filter((id) => mapUnlocked(content, profile, id) && mapDef(content, id).unlockedBy?.map === map);
  return { unlocked: content.unlocks.filter((u) => conditionMet(profile, u) && !before.has(u.id)), ascensionUp, shards, difficultyUnlocked: opened, mapsUnlocked };
}

import type { Content } from '../data/content';
import type { DifficultyId } from '../data/difficultySchema';
import type { UnlockDef } from '../data/gameSchema';
import { difficultyDef, difficultyOrder, difficultyUnlocked, lapsFor, runShards } from '../sim/difficulty';
import type { GameEvent } from '../sim/types';

export const SAVE_VERSION = 2;

export interface Settings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  /** Locale id, or 'auto' to follow the platform language. */
  language: string;
  gameSpeed: number;
  /** Less screen shake and flashing. */
  reduceMotion: boolean;
  muteWhenUnfocused: boolean;
  windowMode: 'windowed' | 'borderless' | 'fullscreen';
}

export type CodexKind = 'monsters' | 'relics' | 'tiles' | 'faces';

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
  /** Cross-run currency banked by every finished run (difficulties.json shards); nothing spends it yet. */
  shards: number;
  seen: Record<CodexKind, string[]>;
  /** Tutorial tips already shown. */
  tips: string[];
  settings: Settings;
}

export function defaultSettings(): Settings {
  return { masterVolume: 0.8, musicVolume: 0.6, sfxVolume: 0.8, language: 'auto', gameSpeed: 1, reduceMotion: false, muteWhenUnfocused: true, windowMode: 'windowed' };
}

export function defaultProfile(): Profile {
  return { saveVersion: SAVE_VERSION, runs: 0, wins: 0, bestLap: 0, ascensionUnlocked: 0, difficultyWins: {}, shards: 0, seen: { monsters: [], relics: [], tiles: [], faces: [] }, tips: [], settings: defaultSettings() };
}

/** One step per version: migrations[n] turns a version-n save into version n+1. */
const migrations: Array<(old: Record<string, unknown>) => Record<string, unknown>> = [
  // v0 (never shipped) -> v1: nothing to carry over.
  () => ({ ...defaultProfile() }),
  // v1 -> v2: difficulties and shards. Every win so far was on Normal, so those players already have Hard open.
  (old) => ({ ...old, difficultyWins: { normal: typeof old['wins'] === 'number' ? old['wins'] : 0 }, shards: 0 }),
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
    difficultyWins: { ...(loaded.difficultyWins ?? {}) },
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
    board: Object.keys(content.boards),
    face: Object.keys(content.faces),
    tile: Object.values(content.tiles).filter((t) => t.reward).map((t) => t.id),
  };
  const locked = new Set(content.unlocks.filter((u) => u.kind === kind && !conditionMet(profile, u)).map((u) => u.target));
  return all[kind].filter((id) => !locked.has(id));
}

export function unlockedIds(content: Content, profile: Profile): string[] {
  return content.unlocks.filter((u) => conditionMet(profile, u)).map((u) => u.id);
}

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
}

/** What recordRun reports: unlocks, a new ascension, the shards banked and a difficulty the run opened. */
export interface RunRecord {
  unlocked: UnlockDef[];
  ascensionUp: boolean;
  shards: number;
  difficultyUnlocked: DifficultyId | null;
}

/** Books a finished run (stats, wins per difficulty, shards) and reports what it unlocked. */
export function recordRun(content: Content, profile: Profile, outcome: RunOutcome): RunRecord {
  const before = new Set(unlockedIds(content, profile));
  const difficulty = outcome.difficulty ?? 'normal';
  const closed = difficultyOrder(content).filter((id) => !difficultyUnlocked(content, profile, id));
  profile.runs++;
  profile.bestLap = Math.max(profile.bestLap, outcome.won ? lapsFor(content, difficulty).length + 1 : outcome.lap);
  const { shards } = runShards(content, difficulty, outcome.won, outcome.lap);
  profile.shards += shards;
  let ascensionUp = false;
  if (outcome.won) {
    profile.wins++;
    profile.difficultyWins[difficulty] = (profile.difficultyWins[difficulty] ?? 0) + 1;
    // Winning at your highest available level opens the next one.
    if (outcome.ascension >= profile.ascensionUnlocked && profile.ascensionUnlocked < content.ascensions.length) {
      profile.ascensionUnlocked++;
      ascensionUp = true;
    }
  }
  const opened = closed.find((id) => difficultyUnlocked(content, profile, id) && difficultyDef(content, id).unlockedBy === difficulty) ?? null;
  return { unlocked: content.unlocks.filter((u) => conditionMet(profile, u) && !before.has(u.id)), ascensionUp, shards, difficultyUnlocked: opened };
}

import type { SaveStore } from '../platform/storage';
import type { RunState } from '../sim/types';
import type { SpireContent } from '../data/spireContent';
import type { SpireState } from '../sim/spire/types';
import { parseSpireSave, serializeSpireSave, SPIRE_RUN_FILE } from './spireSave';
import { defaultProfile, migrateProfile, type Profile } from './profile';
import { legacyPerkMods } from './legacyChipTree';

const PROFILE_FILE = 'profile.json';
const RUN_FILE = 'run.json';

/** Bump on any RunState change, and add a step to RUN_MIGRATIONS that brings the previous version's runs up to it. */
export const RUN_SAVE_VERSION = 15;

/** Helper ids that were small flyers up to run save 11 and are familiars (same ids) since 12. */
const FORMER_FLYERS = ['ember_wisp', 'dew_sprite', 'gale_hawk'];

/** The oldest run save that can still be brought up to date; anything older is dropped. */
const OLDEST_MIGRATABLE_RUN = 9;

interface RunFile {
  saveVersion: number;
  state: RunState;
}

/** One step per version: RUN_MIGRATIONS[v] turns a version-v run into a version v+1 run (in place). */
const RUN_MIGRATIONS: Record<number, (state: Record<string, unknown>) => void> = {
  // 9 -> 10: the Gadabout Purse and the board wanderers. An old run starts with neither; the purse appears at its next lap.
  9: (state) => {
    state['bounty'] ??= null;
    state['wanderers'] ??= [];
    state['hareLap'] ??= 0;
    state['giftOffer'] ??= [];
    state['giftPicks'] ??= 0;
  },
  // 10 -> 11: fortune spirits. An open gift phase can only be a hare's; the spirit state is made at the next combo.
  10: (state) => {
    const offer = state['giftOffer'];
    state['giftSource'] ??= Array.isArray(offer) && offer.length > 0 ? 'hare' : null;
    state['spirits'] ??= null;
  },
  // 11 -> 12: the three small flyers became familiars. Each one owned keeps its stars and perches on the first hero
  // (team order) that holds none, so the run keeps what it paid for; with no hero free it waits at the altar.
  11: (state) => {
    const owned = Array.isArray(state['helpers']) ? (state['helpers'] as Array<{ helperId: string; stars: number }>) : [];
    const team = Array.isArray(state['team']) ? (state['team'] as Array<{ uid: number }>) : [];
    const familiars = Array.isArray(state['familiars']) ? (state['familiars'] as Array<{ familiarId: string; stars: number; host: number | null }>) : [];
    for (const helper of owned) {
      if (!FORMER_FLYERS.includes(helper.helperId)) continue;
      const host = team.find((unit) => !familiars.some((f) => f.host === unit.uid))?.uid ?? null;
      familiars.push({ familiarId: helper.helperId, stars: helper.stars, host });
    }
    state['helpers'] = owned.filter((helper) => !FORMER_FLYERS.includes(helper.helperId));
    state['familiars'] = familiars;
  },
  // 12 -> 13: skill paths. No class walks one yet; a class already at the path level is offered its choice after the
  // next action (paths.sweepPaths), and every gauge starts empty.
  12: (state) => {
    state['pathByClass'] ??= {};
    state['pendingPathChoices'] ??= [];
    state['pathResume'] ??= null;
    state['ultGauge'] ??= {};
    state['pathPrimed'] ??= {};
  },
  // 13 -> 14: second paths. Each class keeps the one path it walked, as its only learned path and its active one.
  13: (state) => {
    const walks = (state['pathByClass'] ?? {}) as Record<string, string>;
    state['learnedPaths'] ??= Object.fromEntries(Object.entries(walks).map(([unitId, pathId]) => [unitId, [pathId]]));
  },
  // 14 -> 15: Bone Chip tree v2. A run in progress keeps exactly what the old tree gave it: its v1 perks become frozen
  // numbers, nothing is gated (its pools were never gated), and it has no forks or loadout. Its old perk ids are dropped
  // because v2 node ids mean something else.
  14: (state) => {
    if (state['chip']) return;
    state['chip'] = { mods: legacyPerkMods(state['perks']), forks: {}, loadout: null, locked: { charms: [], relics: [], fates: [] } };
    state['perks'] = [];
  },
};

/** A run file brought up to RUN_SAVE_VERSION, or null when it is too old, from a newer build, or not a run at all. */
export function migrateRun(file: Partial<RunFile>): RunState | null {
  const version = file.saveVersion;
  if (typeof version !== 'number' || version < OLDEST_MIGRATABLE_RUN || version > RUN_SAVE_VERSION || !file.state || typeof file.state !== 'object') return null;
  const state = file.state as unknown as Record<string, unknown>;
  for (let v = version; v < RUN_SAVE_VERSION; v++) {
    const step = RUN_MIGRATIONS[v];
    if (!step) return null;
    step(state);
  }
  return state as unknown as RunState;
}

/**
 * Two files (CLAUDE.md §6): profile.json and run.json. A file that cannot be read
 * or understood never crashes the game: the profile falls back to defaults and a
 * broken run is simply not offered for "Continue".
 */
export class SaveService {
  /** Set when the stored profile was unreadable and defaults were used instead. */
  profileWasReset = false;

  constructor(private readonly store: SaveStore) {}

  async loadProfile(): Promise<Profile> {
    try {
      const text = await this.store.read(PROFILE_FILE);
      if (text === null) return defaultProfile();
      return migrateProfile(JSON.parse(text));
    } catch {
      this.profileWasReset = true;
      return defaultProfile();
    }
  }

  saveProfile(profile: Profile): Promise<void> {
    return this.store.write(PROFILE_FILE, JSON.stringify(profile));
  }

  async loadRun(): Promise<RunState | null> {
    try {
      const text = await this.store.read(RUN_FILE);
      if (text === null) return null;
      // A run from an older build is migrated; one too old or from a newer build is dropped rather than risked.
      const state = migrateRun(JSON.parse(text) as Partial<RunFile>);
      return state && state.phase !== 'ended' ? state : null;
    } catch {
      return null;
    }
  }

  saveRun(state: RunState): Promise<void> {
    const file: RunFile = { saveVersion: RUN_SAVE_VERSION, state };
    return this.store.write(RUN_FILE, JSON.stringify(file));
  }

  clearRun(): Promise<void> {
    return this.store.remove(RUN_FILE);
  }

  /** The Spire mode's run lives in its own file; a store that fails to read just means "no save". */
  async loadSpireRun(content: SpireContent): Promise<SpireState | null> {
    try {
      return parseSpireSave(content, await this.store.read(SPIRE_RUN_FILE));
    } catch {
      return null;
    }
  }

  saveSpireRun(state: SpireState): Promise<void> {
    return this.store.write(SPIRE_RUN_FILE, serializeSpireSave(state));
  }

  clearSpireRun(): Promise<void> {
    return this.store.remove(SPIRE_RUN_FILE);
  }

  /** "Reset save" in settings: everything goes. */
  async resetAll(): Promise<Profile> {
    await this.store.remove(RUN_FILE);
    await this.store.remove(SPIRE_RUN_FILE);
    await this.store.remove(PROFILE_FILE);
    return defaultProfile();
  }
}

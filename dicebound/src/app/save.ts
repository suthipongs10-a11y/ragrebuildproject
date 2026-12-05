import type { SaveStore } from '../platform/storage';
import type { RunState } from '../sim/types';
import type { SpireContent } from '../data/spireContent';
import type { SpireState } from '../sim/spire/types';
import { parseSpireSave, serializeSpireSave, SPIRE_RUN_FILE } from './spireSave';
import { defaultProfile, migrateProfile, SAVE_VERSION, type Profile } from './profile';

const PROFILE_FILE = 'profile.json';
const RUN_FILE = 'run.json';

/** Runs are short, so a run saved with an older state shape is dropped rather than migrated. Bump on any RunState change. */
const RUN_SAVE_VERSION = 2;

interface RunFile {
  saveVersion: number;
  state: RunState;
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
      const file = JSON.parse(text) as Partial<RunFile>;
      // A run saved by a different build is dropped rather than risked: runs are short, profiles are not.
      if (file.saveVersion !== RUN_SAVE_VERSION || !file.state || file.state.phase === 'ended') return null;
      return file.state;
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

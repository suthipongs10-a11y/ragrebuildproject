import type { SaveStore } from '../platform/storage';
import type { RunState } from '../sim/types';
import { defaultProfile, migrateProfile, SAVE_VERSION, type Profile } from './profile';

const PROFILE_FILE = 'profile.json';
const RUN_FILE = 'run.json';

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
      if (file.saveVersion !== SAVE_VERSION || !file.state || file.state.phase === 'ended') return null;
      return file.state;
    } catch {
      return null;
    }
  }

  saveRun(state: RunState): Promise<void> {
    const file: RunFile = { saveVersion: SAVE_VERSION, state };
    return this.store.write(RUN_FILE, JSON.stringify(file));
  }

  clearRun(): Promise<void> {
    return this.store.remove(RUN_FILE);
  }

  /** "Reset save" in settings: everything goes. */
  async resetAll(): Promise<Profile> {
    await this.store.remove(RUN_FILE);
    await this.store.remove(PROFILE_FILE);
    return defaultProfile();
  }
}

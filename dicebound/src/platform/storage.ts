/** Where save files live: a browser's localStorage in dev, real files (written by the main process) on desktop. */
export interface SaveStore {
  read(name: string): Promise<string | null>;
  write(name: string, text: string): Promise<void>;
  remove(name: string): Promise<void>;
}

/** The slice of the preload bridge that deals with save files. */
export interface DesktopBridge {
  isDesktop: boolean;
  saveRead(name: string): Promise<string | null>;
  saveWrite(name: string, text: string): Promise<void>;
  saveRemove(name: string): Promise<void>;
  setWindowMode(mode: string): Promise<void>;
  quit(): Promise<void>;
}

const PREFIX = 'dicebound:';

export function desktopBridge(): DesktopBridge | null {
  return (globalThis as { dicebound?: DesktopBridge }).dicebound ?? null;
}

class BrowserStore implements SaveStore {
  read(name: string): Promise<string | null> {
    try {
      return Promise.resolve(globalThis.localStorage.getItem(PREFIX + name));
    } catch {
      // Private windows and locked-down frames can refuse storage; the game then simply does not persist.
      return Promise.resolve(null);
    }
  }

  write(name: string, text: string): Promise<void> {
    try {
      globalThis.localStorage.setItem(PREFIX + name, text);
    } catch {
      /* see read() */
    }
    return Promise.resolve();
  }

  remove(name: string): Promise<void> {
    try {
      globalThis.localStorage.removeItem(PREFIX + name);
    } catch {
      /* see read() */
    }
    return Promise.resolve();
  }
}

/** For tests and for running without any storage at all. */
export class MemoryStore implements SaveStore {
  readonly files = new Map<string, string>();

  read(name: string): Promise<string | null> {
    return Promise.resolve(this.files.get(name) ?? null);
  }

  write(name: string, text: string): Promise<void> {
    this.files.set(name, text);
    return Promise.resolve();
  }

  remove(name: string): Promise<void> {
    this.files.delete(name);
    return Promise.resolve();
  }
}

export function createSaveStore(): SaveStore {
  const bridge = desktopBridge();
  if (bridge) return { read: (n) => bridge.saveRead(n), write: (n, t) => bridge.saveWrite(n, t), remove: (n) => bridge.saveRemove(n) };
  return new BrowserStore();
}

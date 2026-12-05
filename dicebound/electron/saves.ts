import { app, ipcMain } from 'electron';
import { promises as fs } from 'node:fs';
import path from 'node:path';

/** Only these files may be touched from the renderer. */
const ALLOWED = new Set(['profile.json', 'run.json', 'spire-run.json']);

function fileFor(name: string): string {
  if (!ALLOWED.has(name)) throw new Error(`refusing to touch "${name}"`);
  return path.join(app.getPath('userData'), 'saves', name);
}

async function readOrNull(file: string): Promise<string | null> {
  try {
    return await fs.readFile(file, 'utf8');
  } catch {
    return null;
  }
}

/**
 * Save files live under userData (the folder Steam Auto-Cloud will point at).
 * Writes are atomic (temp file, then rename) and the previous version is kept as .bak.
 */
export function registerSaveHandlers(): void {
  ipcMain.handle('save:read', async (_event, name: string) => {
    const file = fileFor(name);
    const text = await readOrNull(file);
    if (text !== null) {
      try {
        JSON.parse(text);
        return text;
      } catch {
        // Fall through to the backup: a half-written or damaged file must not lose the profile.
      }
    }
    return readOrNull(`${file}.bak`);
  });

  ipcMain.handle('save:write', async (_event, name: string, text: string) => {
    const file = fileFor(name);
    await fs.mkdir(path.dirname(file), { recursive: true });
    const temp = `${file}.tmp`;
    await fs.writeFile(temp, text, 'utf8');
    const previous = await readOrNull(file);
    if (previous !== null) await fs.writeFile(`${file}.bak`, previous, 'utf8');
    await fs.rename(temp, file);
  });

  ipcMain.handle('save:remove', async (_event, name: string) => {
    const file = fileFor(name);
    await Promise.all([file, `${file}.bak`, `${file}.tmp`].map((target) => fs.rm(target, { force: true })));
  });
}

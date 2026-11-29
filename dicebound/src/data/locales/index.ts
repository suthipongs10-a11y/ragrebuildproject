import en from './en.json';
import th from './th.json';

export interface LocaleDef {
  /** BCP-47 style id, lower case; also the file name. */
  id: string;
  /** The language's own name, as shown in the settings list. */
  name: string;
  /** Steam's API language code (ISteamApps.GetCurrentGameLanguage), used to pick a default on Steam. */
  steam: string;
  table: Record<string, string>;
}

/**
 * Every language the game ships. To add one: copy en.json to <id>.json, translate
 * the values, add one line here. `npm run check` then fails on any missing or extra key.
 * English is first: it is the reference and the fallback for a missing string.
 */
export const LOCALES: LocaleDef[] = [
  { id: 'en', name: 'English', steam: 'english', table: en },
  { id: 'th', name: 'ไทย', steam: 'thai', table: th },
];

export const DEFAULT_LOCALE = 'en';

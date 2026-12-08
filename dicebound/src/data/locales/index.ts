import en from './en.json';
import th from './th.json';
import fr from './fr.json';
import it from './it.json';
import de from './de.json';
import es from './es.json';
import ru from './ru.json';
import pl from './pl.json';
import pt_br from './pt-br.json';
import tr from './tr.json';
import ko from './ko.json';
import ja from './ja.json';
import zh_hans from './zh-hans.json';
import zh_hant from './zh-hant.json';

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
  { id: 'fr', name: 'Français', steam: 'french', table: fr },
  { id: 'it', name: 'Italiano', steam: 'italian', table: it },
  { id: 'de', name: 'Deutsch', steam: 'german', table: de },
  { id: 'es', name: 'Español (España)', steam: 'spanish', table: es },
  { id: 'ru', name: 'Русский', steam: 'russian', table: ru },
  { id: 'pl', name: 'Polski', steam: 'polish', table: pl },
  { id: 'pt-br', name: 'Português (Brasil)', steam: 'brazilian', table: pt_br },
  { id: 'tr', name: 'Türkçe', steam: 'turkish', table: tr },
  { id: 'ko', name: '한국어', steam: 'koreana', table: ko },
  { id: 'ja', name: '日本語', steam: 'japanese', table: ja },
  { id: 'zh-hans', name: '简体中文', steam: 'schinese', table: zh_hans },
  { id: 'zh-hant', name: '繁體中文', steam: 'tchinese', table: zh_hant },
];

export const DEFAULT_LOCALE = 'en';

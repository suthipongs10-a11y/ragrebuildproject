import { DEFAULT_LOCALE, LOCALES, type LocaleDef } from '../data/locales';

/** Stretches and accents English so untranslated text and tight layouts show up at a glance (dev only). */
export const PSEUDO_LOCALE = 'qps';
const PSEUDO_MAP: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú', c: 'ç', n: 'ñ', y: 'ý' };
/** Most languages run longer than English; German and Russian by about this much. */
const PSEUDO_GROWTH = 0.35;

let current = DEFAULT_LOCALE;

const tableOf = (id: string): Record<string, string> | undefined => LOCALES.find((locale) => locale.id === id)?.table;

export function listLocales(): LocaleDef[] {
  return LOCALES;
}

/** Browser tags whose shipped language is not their first subtag: Chinese goes by script or region, any Portuguese gets the Brazilian file. */
function regionalAlias(tag: string): string | undefined {
  if (tag.startsWith('zh')) return /hant|-tw|-hk|-mo/.test(tag) ? 'zh-hant' : 'zh-hans';
  if (tag.startsWith('pt')) return 'pt-br';
  return undefined;
}

/** Picks a shipped language for a browser tag ("th-TH"), a Steam code ("thai") or a saved setting. */
export function resolveLocale(tag: string): string {
  const wanted = tag.toLowerCase();
  if (wanted === PSEUDO_LOCALE) return PSEUDO_LOCALE;
  const match = LOCALES.find((l) => l.id === wanted || l.steam === wanted) ?? LOCALES.find((l) => l.id === regionalAlias(wanted)) ?? LOCALES.find((l) => l.id === wanted.split('-')[0]);
  return match?.id ?? DEFAULT_LOCALE;
}

export function setLocale(id: string): void {
  current = id;
}

export function getLocale(): string {
  return current;
}

function pseudo(text: string): string {
  // Placeholders like {n} must survive untouched.
  const accented = text.replace(/\{\w+\}|[A-Za-z]/g, (m) => (m.length > 1 ? m : (PSEUDO_MAP[m] ?? m)));
  return `[${accented}${'~'.repeat(Math.ceil(text.length * PSEUDO_GROWTH))}]`;
}

/** Looks up a UI string. Missing keys fall back to English, then to the key itself so they are easy to spot. */
export function t(key: string, params: Record<string, string | number> = {}): string {
  const reference = tableOf(DEFAULT_LOCALE)?.[key];
  const raw = current === PSEUDO_LOCALE ? (reference === undefined ? key : pseudo(reference)) : (tableOf(current)?.[key] ?? reference ?? key);
  return raw.replace(/\{(\w+)\}/g, (match, name: string) => String(params[name] ?? match));
}

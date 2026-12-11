import type { AudioCredit } from './audioManifest';
import { t } from './i18n';

/** Lines of sound-effect credits per credits page (two lines per pack: name, then link). */
const SFX_PACKS_PER_PAGE = 7;

const link = (url: string): string => url.replace(/^https?:\/\//, '');

/**
 * The music block: tracks grouped by composer, each group in the form the composer asks for
 * ("Title" … Composed by Name (site)). Names and titles stay as published; only the glue is translated.
 */
function musicBlock(credits: AudioCredit[]): string {
  const groups = new Map<string, AudioCredit[]>();
  for (const c of credits) groups.set(`${c.author}|${c.licence}`, [...(groups.get(`${c.author}|${c.licence}`) ?? []), c]);
  const lines: string[] = [];
  for (const group of groups.values()) {
    const first = group[0];
    if (!first) continue;
    lines.push(group.map((c) => `“${c.title}”`).join(' · '));
    lines.push(t('credits.composed_by', { author: first.author, site: first.site ?? link(first.page), licence: first.licence }));
  }
  return lines.join('\n');
}

function sfxLines(c: AudioCredit): string {
  return `${c.title} — ${c.author} — ${c.licence}\n${link(c.page)}`;
}

/** The credits as pages: the game's own credits with the music, then the sound packs a few at a time. */
export function creditPages(credits: AudioCredit[]): string[] {
  const music = credits.filter((c) => c.kind === 'music');
  const sfx = credits.filter((c) => c.kind === 'sfx');
  const first = [t('credits.body')];
  if (music.length > 0) first.push(`${t('credits.music')}\n${musicBlock(music)}`);
  const pages = [first.join('\n\n')];
  for (let i = 0; i < sfx.length; i += SFX_PACKS_PER_PAGE) {
    pages.push(`${t('credits.sfx')}\n\n${sfx.slice(i, i + SFX_PACKS_PER_PAGE).map(sfxLines).join('\n')}`);
  }
  return pages;
}

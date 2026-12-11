// Reads tools/audio/sources.json: every licensed pack, where to download it and how each file is used.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

/** Licences a commercial game may use (no NC/ND/SA/GPL-only material). */
const LICENCES = ['CC0', 'CC-BY 3.0', 'CC-BY 4.0', 'OGA-BY 3.0'] as const;

const packSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/),
  kind: z.enum(['music', 'sfx']),
  title: z.string(),
  author: z.string(),
  /** The author's own site, for the credit line. */
  site: z.string().optional(),
  page: z.string().url(),
  licence: z.enum(LICENCES),
  licenceUrl: z.string().url(),
  credit: z.string().optional(),
  note: z.string().optional(),
  /** Files to fetch; `extract` maps paths inside a zip to the names kept in raw/audio. */
  downloads: z.array(z.object({ url: z.string().url(), extract: z.record(z.string(), z.string()).optional() })),
});

const musicSchema = z.object({
  pack: z.string(),
  file: z.string(),
  use: z.string(),
  /** Where the recording starts repeating itself (seconds, from tools/audio/find-loop.ts); null = play once. */
  loop: z.object({ start: z.number().min(0), length: z.number().positive() }).nullable(),
  gainDb: z.number().optional(),
});

const sfxSchema = z.object({
  pack: z.string(),
  file: z.string(),
  use: z.string(),
  /** Seconds into the source where the sound starts (after silence trimming when absent). */
  start: z.number().min(0).optional(),
  length: z.number().positive().optional(),
  /** "peak": start just before the loudest moment instead of the first sound (a blow with a long wind-up in the file). */
  align: z.literal('peak').optional(),
  fadeOut: z.number().positive().optional(),
  gainDb: z.number().optional(),
  /** A short piece of music (fanfare / sting): levelled like music and ducks the soundtrack. */
  jingle: z.boolean().optional(),
});

const sourcesSchema = z.object({
  note: z.string(),
  packs: z.array(packSchema),
  music: z.record(z.string().regex(/^[a-z0-9_]+$/), musicSchema),
  sfx: z.record(z.string().regex(/^[a-z0-9_]+$/), sfxSchema),
});

export type Pack = z.infer<typeof packSchema>;
export type MusicSource = z.infer<typeof musicSchema>;
export type SfxSource = z.infer<typeof sfxSchema>;
export type Sources = z.infer<typeof sourcesSchema>;

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));

export function loadSources(): Sources {
  const sources = sourcesSchema.parse(JSON.parse(readFileSync(new URL('sources.json', import.meta.url), 'utf8')));
  const ids = new Set(sources.packs.map((p) => p.id));
  if (ids.size !== sources.packs.length) throw new Error('sources.json: duplicate pack id');
  for (const [id, item] of [...Object.entries(sources.music), ...Object.entries(sources.sfx)]) {
    if (!ids.has(item.pack)) throw new Error(`sources.json: ${id} names unknown pack ${item.pack}`);
  }
  return sources;
}

/** raw/audio/<kind>/<pack>/<file>: git-ignored (~56 MB), fetched again on demand by `npm run audio:fetch`. */
export function rawPath(pack: Pack, file: string): string {
  return `${ROOT}raw/audio/${pack.kind}/${pack.id}/${file}`;
}

export function packOf(sources: Sources, id: string): Pack {
  const pack = sources.packs.find((p) => p.id === id);
  if (!pack) throw new Error(`unknown pack ${id}`);
  return pack;
}

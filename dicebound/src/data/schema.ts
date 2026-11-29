import { z } from 'zod';

/** A locale file is a flat map of translation key → text. */
export const localeSchema = z.record(z.string().regex(/^[A-Za-z0-9_.]+$/), z.string().min(1));
export type LocaleTable = z.infer<typeof localeSchema>;

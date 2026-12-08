import { z } from 'zod';

/** The three forge dusts: smelting an item gives the dust of its slot, upgrading spends it. */
export const DUST_IDS = ['iron', 'hide', 'gem'] as const;
export const dustIdSchema = z.enum(DUST_IDS);
export type DustId = z.infer<typeof dustIdSchema>;

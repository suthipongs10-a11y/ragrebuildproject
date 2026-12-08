import { z } from 'zod';
import { dustIdSchema } from './dustIds';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');
const values = z.array(z.number().nonnegative());
const chance = z.number().min(0).max(1);

export const tileEffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('none') }),
  z.object({ kind: z.literal('recruit'), unit: id, values }),
  z.object({ kind: z.literal('team_atk_pct'), values }),
  z.object({ kind: z.literal('team_shield'), values }),
  z.object({ kind: z.literal('gold'), values }),
  z.object({ kind: z.literal('heal_pct'), values }),
  z.object({ kind: z.literal('damage_pct'), values }),
  z.object({ kind: z.literal('enemy_atk_pct'), values }),
  z.object({ kind: z.literal('xp_all'), values }),
  z.object({ kind: z.literal('force_die'), values }),
  z.object({ kind: z.literal('shop'), values }),
  z.object({ kind: z.literal('fate'), values }),
  z.object({ kind: z.literal('gamble'), winChance: chance, values, loseGold: z.number().int().nonnegative() }),
  /** Flips the wind (maps.json `wind`); `values` = rerolls and `nudges` = nudges granted, by stars. */
  z.object({ kind: z.literal('wind_vane'), values, nudges: values }),
  /** Spends `values` dust of the largest pile (`moltenCost` on a molten tile) to raise the lowest-rarity worn item one rarity. */
  z.object({ kind: z.literal('anvil'), values, moltenCost: z.number().int().positive() }),
  /** Risk: at `winChance` gain `values` dust of one random kind, else every unit burns `burnPct`% of its max HP (never lethal). */
  z.object({ kind: z.literal('slag_vent'), winChance: chance, values, burnPct: z.number().positive() }),
  /**
   * Pearl Bed (tide maps, meaningful at ebb only): at `dustChance` gain `values` dust of `dust`; else at `itemChance`
   * an item of `itemSlot` at the tile's rarity lifted `itemLift` steps; else a clam bites the front unit for
   * `clamPct`% of its max HP (never lethal). At flood it gives nothing.
   */
  z.object({
    kind: z.literal('pearl_bed'), values, dust: dustIdSchema, dustChance: chance, itemChance: chance,
    itemSlot: z.enum(['weapon', 'armor', 'accessory']), itemLift: z.number().int().positive(), clamPct: z.number().positive(),
  }),
  /** Lantern Buoy (tide maps): the tide stays as it is for the next `values` rolls; once per lap. */
  z.object({ kind: z.literal('lantern_buoy'), values }),
  /** Undertow Drain (tide maps): at ebb gain `values` gold; at flood the pawn is dragged back `dragMin`-`dragMax` dry tiles and that tile resolves. */
  z.object({ kind: z.literal('undertow_drain'), values, dragMin: z.number().int().positive(), dragMax: z.number().int().positive() }),
]);
export const tileSchema = z.object({
  id,
  /** Asset id of the tile picture (assets/manifest.json). */
  icon: id,
  type: z.enum(['gate', 'recruit', 'buff', 'economy', 'heal', 'risk']),
  upgradable: z.boolean(),
  /** Can be offered as a gate reward. */
  reward: z.boolean(),
  effect: tileEffectSchema,
});

/** `shoals`: indices of shoal tiles (tide maps: submerged at flood); never the gate or a bazaar. */
export const boardSchema = z.object({ id, tiles: z.array(id).min(2), shoals: z.array(z.number().int().nonnegative()).optional() });

export type TileDef = z.infer<typeof tileSchema>;
export type TileEffect = z.infer<typeof tileEffectSchema>;
export type BoardDef = z.infer<typeof boardSchema>;

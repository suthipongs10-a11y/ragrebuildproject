import { z } from 'zod';

const count = z.number().int().nonnegative();
const pct = z.number().min(0).max(100);

/** What a claim pays from a lap on (the last row whose `lap` is reached applies). */
export const bountyLapSchema = z.object({ lap: z.number().int().positive(), gold: count, dust: count }).strict();
export type BountyLapDef = z.infer<typeof bountyLapSchema>;

/**
 * The Gadabout Purse (bounty.json): a purse that sits on a board tile and pays whoever ends a move on it.
 * - placed `placeMinDist`..`placeMaxDist` tiles ahead of the pawn, stepping forward past tiles it may not use
 *   (the gate, the pawn's tile, frozen tiles, submerged shoals, tiles a wanderer stands on);
 * - every turn it stays unclaimed it gains a stack (+`growth.goldPerStack` gold, at most `growth.maxStacks`);
 *   after `expireTurns` unclaimed turns it moves on with its stacks reset;
 * - a claim made with a force die is tarnished: gold and dust pay `force.goldPct` / `force.dustPct` percent;
 * - a crit never doubles it; a move pushed by the wind still claims when `windClaims`; a tide sweep never claims.
 * The dust is of the purse tile's kind (the same rule as a frostcrust shatter).
 */
export const bountyFileSchema = z
  .object({
    enabled: z.boolean(),
    placeMinDist: z.number().int().positive(),
    placeMaxDist: z.number().int().positive(),
    expireTurns: z.number().int().positive(),
    growth: z.object({ goldPerStack: count, maxStacks: count }).strict(),
    byLap: z.array(bountyLapSchema).min(1),
    force: z.object({ goldPct: pct, dustPct: pct }).strict(),
    windClaims: z.boolean(),
  })
  .strict();
export type BountyDef = z.infer<typeof bountyFileSchema>;

/** Cross-references zod cannot see: lap rows in order from lap 1, distances that fit on every board. */
export function validateBounty(file: BountyDef, boards: Record<string, { tiles: string[] }>): string[] {
  const problems: string[] = [];
  const where = 'bounty.json';
  if (file.placeMinDist > file.placeMaxDist) problems.push(`${where}: placeMinDist is above placeMaxDist`);
  if (file.byLap[0]?.lap !== 1) problems.push(`${where}: byLap must start at lap 1`);
  file.byLap.forEach((row, i) => {
    const before = file.byLap[i - 1];
    if (before && row.lap <= before.lap) problems.push(`${where}: byLap laps must rise`);
  });
  for (const [id, board] of Object.entries(boards)) {
    if (board.tiles.length <= file.placeMaxDist) problems.push(`${where}: placeMaxDist does not fit on board "${id}"`);
  }
  return problems;
}

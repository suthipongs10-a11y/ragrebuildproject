import { z } from 'zod';
import { monsterSkillEffect } from './skillSchema';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');
const count = z.number().int().positive();
const pct = z.number().positive();

/**
 * The moves a boss signature can make (docs/BOSS_SKILLS.md). Each kind is one small handler in src/sim/signature/;
 * attack shares are percent of the boss's attack at the moment it strikes.
 * - marked_strike: the wind-up marks `count` heroes (`pick` random: seeded; `rear`: the back-most), then each marked
 *   hero still standing takes `atkPct`;
 * - brew: lands `effects` (existing monster effects), then the boss heals `healPctPerPoisoned`% of its max HP for every
 *   hero left poisoned;
 * - sweep: hits the line front to back, from `frontAtkPct` on the front-most down to `backAtkPct` on the back-most
 *   (helpers take the back share), then lays a burning pool (`burn`) that scorches every hero as the next rounds begin;
 * - dice: rolls `dice` d6 and hits `target` for `atkPctPerPip` x the sum;
 * - coin: heads hits the front hero for `headsAtkPct`; tails steals `stealPct`% of the gold (at least `stealMin`, never
 *   more than there is) and hits everyone for `tailsAtkPct`;
 * - front_strike: the `count` front-most heroes take `atkPct`, past armor when `pierce`;
 * - wheel: spins one of `segments`; the outcome's effects (existing monster effects) land.
 */
export const signatureMoveSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('marked_strike'), pick: z.enum(['random', 'rear']), count, atkPct: pct }).strict(),
  z.object({ kind: z.literal('brew'), effects: z.array(monsterSkillEffect).min(1), healPctPerPoisoned: pct }).strict(),
  z.object({ kind: z.literal('sweep'), frontAtkPct: pct, backAtkPct: pct, burn: z.object({ maxHpPct: pct, rounds: count }).strict() }).strict(),
  z.object({ kind: z.literal('dice'), dice: count, atkPctPerPip: pct, target: z.enum(['all', 'front']) }).strict(),
  z.object({ kind: z.literal('coin'), headsAtkPct: pct, tailsAtkPct: pct, stealPct: pct, stealMin: count }).strict(),
  z.object({ kind: z.literal('front_strike'), count, atkPct: pct, pierce: z.boolean() }).strict(),
  z
    .object({
      kind: z.literal('wheel'),
      segments: z.array(id).min(2),
      outcomes: z.record(id, z.array(monsterSkillEffect).min(1)),
    })
    .strict()
    .superRefine((move, ctx) => {
      for (const segment of move.segments) if (!move.outcomes[segment]) ctx.addIssue({ code: 'custom', path: ['segments'], message: `segment "${segment}" has no outcome` });
    }),
]);

/**
 * A boss's signature move, in place of the shared `special`: every `period`-th round it spends one round winding up
 * (the warning names the move and marks its targets), then makes the move. `id` names it (`signature.<id>.name`) and
 * picks its look in the battle view.
 */
export const signatureSchema = z.object({ id, period: z.number().int().min(2), move: signatureMoveSchema }).strict();

export type SignatureDef = z.infer<typeof signatureSchema>;
export type SignatureMove = z.infer<typeof signatureMoveSchema>;

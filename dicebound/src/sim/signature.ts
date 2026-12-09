import type { Content } from '../data/content';
import type { SignatureDef } from '../data/signatureSchema';
import type { Rng } from './rng';
import { castMove, pickMarks } from './signatureMoves';
import type { EnemyState, GameEvent, RunState } from './types';

/**
 * A boss's signature move (monsters.json `signature`, docs/BOSS_SKILLS.md) on the same beat the shared special had:
 * on the round before every `period`-th it winds up instead of acting (naming the move and, for a marked strike,
 * marking its targets), and on the next it makes the move. Returns true when the signature used the boss's turn.
 * The marks live on the boss only between the two rounds: a gate fight runs to its end inside one action.
 */
export function signatureTurn(content: Content, state: RunState, boss: EnemyState, sig: SignatureDef, atk: number, events: GameEvent[], rng: Rng): boolean {
  if (boss.windingUp) {
    boss.windingUp = false;
    const marks = boss.marks;
    delete boss.marks;
    events.push({ type: 'BossSpecial', uid: boss.uid, move: sig.id });
    castMove({ content, state, boss, atk, id: sig.id, events, rng }, sig.move, marks);
    return true;
  }
  if (boss.age % sig.period !== sig.period - 1) return false;
  boss.windingUp = true;
  if (sig.move.kind === 'marked_strike') {
    const marks = pickMarks(content, state, sig.move, rng);
    boss.marks = marks;
    events.push({ type: 'BossWindup', uid: boss.uid, move: sig.id, targets: marks });
  } else events.push({ type: 'BossWindup', uid: boss.uid, move: sig.id });
  return true;
}

/** Whether the boss's big move (signature or the shared special) takes this turn: winding up, or due to wind up. */
export function bigMoveDue(boss: EnemyState, period: number | undefined): boolean {
  return period !== undefined && (boss.windingUp || boss.age % period === period - 1);
}

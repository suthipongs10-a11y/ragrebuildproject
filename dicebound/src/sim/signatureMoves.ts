import type { Content } from '../data/content';
import type { SignatureMove } from '../data/signatureSchema';
import { enemyPick, hitHelper, isFieldHelper, livingHelpers, type Foe } from './helperField';
import { changeGold } from './instant';
import { mendEnemy } from './pathEffects';
import { interceptTarget } from './pathKnight';
import type { Rng } from './rng';
import { landBossEffects } from './skills';
import { hitUnit } from './strike';
import { formation } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;
/** A coin has two sides; `rng.int(0, COIN_SIDES - 1)` reads 1 as heads. */
const COIN_SIDES = 2;
const HEADS = 1;

type Move<K extends SignatureMove['kind']> = Extract<SignatureMove, { kind: K }>;

/** Everything a move handler reads: the boss, its attack as the move lands, and where its events go. */
export interface MoveCtx {
  content: Content;
  state: RunState;
  boss: EnemyState;
  /** The boss's attack this turn (rally, surge and the turn's modifiers already in). */
  atk: number;
  /** The signature's id: names the move in its roll events. */
  id: string;
  events: GameEvent[];
  rng: Rng;
}

/** One hit of the move on a hero or a helper; a boss that thorns or a blast already felled lands nothing more. */
function strike(ctx: MoveCtx, foe: Foe, atkPct: number, area: boolean, pierce = false): void {
  const { content, state, boss, events } = ctx;
  if (foe.hp <= 0 || boss.hp <= 0) return;
  const raw = (ctx.atk * atkPct) / PERCENT;
  if (isFieldHelper(foe)) hitHelper(content, boss, foe, raw, area, events);
  else hitUnit(content, state, boss, foe, raw, area, events, pierce);
}

/** Whom a single-target hit lands on: the front (a taunt still pulls it), or the knight who intercepts it. */
function frontFoe(ctx: MoveCtx): Foe | undefined {
  const { content, state, boss, events } = ctx;
  const line = formation(content, state);
  const taunted = line.some((unit) => unit.taunt > 0);
  const picked = enemyPick(content, state, line, false, true);
  return picked && !isFieldHelper(picked) ? interceptTarget(content, state, boss, picked, taunted, events) : picked;
}

const everyone = (ctx: MoveCtx): Foe[] => [...formation(ctx.content, ctx.state), ...livingHelpers(ctx.state)];

/** The heroes a marked strike aims at: `count` distinct ones by the run's rng, or the back-most `count`. */
export function pickMarks(content: Content, state: RunState, move: Move<'marked_strike'>, rng: Rng): number[] {
  const line = formation(content, state);
  if (move.pick === 'rear') return line.slice(-move.count).map((unit) => unit.uid);
  const pool = [...line];
  const marks: number[] = [];
  while (marks.length < move.count && pool.length > 0) {
    const [unit] = pool.splice(rng.int(0, pool.length - 1), 1);
    if (unit) marks.push(unit.uid);
  }
  return marks;
}

/** Each marked hero still standing takes the blow (a fallen one leaves the spot empty: no retarget). */
function markedStrike(ctx: MoveCtx, move: Move<'marked_strike'>, marks: number[] | undefined): void {
  const aimed = marks ?? pickMarks(ctx.content, ctx.state, move, ctx.rng);
  for (const uid of aimed) {
    const unit = ctx.state.team.find((u): u is UnitState => u.uid === uid && u.hp > 0);
    if (unit) strike(ctx, unit, move.atkPct, true);
  }
}

/** The brew lands, then the boss drinks: a share of its max HP for every hero left poisoned. */
function brew(ctx: MoveCtx, move: Move<'brew'>): void {
  const { content, state, boss, events } = ctx;
  landBossEffects(content, state, boss, move.effects, events);
  const poisoned = formation(content, state).filter((unit) => unit.poison > 0).length;
  const amount = Math.min(boss.maxHp - boss.hp, Math.round((boss.maxHp * move.healPctPerPoisoned * poisoned) / PERCENT));
  if (amount > 0 && boss.hp > 0) mendEnemy(content, state, boss, boss, amount, events);
}

/** Front to back, each hero a little less; helpers stand behind the line. Then the ground keeps burning. */
function sweep(ctx: MoveCtx, move: Move<'sweep'>): void {
  const { state, boss, events } = ctx;
  const line = formation(ctx.content, state);
  const last = line.length - 1;
  line.forEach((unit, i) => strike(ctx, unit, last <= 0 ? move.frontAtkPct : move.frontAtkPct + ((move.backAtkPct - move.frontAtkPct) * i) / last, true));
  for (const helper of livingHelpers(state)) strike(ctx, helper, move.backAtkPct, true);
  // A pool already burning keeps the stronger of the two.
  const pool = { maxHpPct: Math.max(move.burn.maxHpPct, state.pool?.maxHpPct ?? 0), rounds: Math.max(move.burn.rounds, state.pool?.rounds ?? 0) };
  state.pool = pool;
  events.push({ type: 'PoolLaid', uid: boss.uid, ...pool });
}

function dice(ctx: MoveCtx, move: Move<'dice'>): void {
  const { min, max } = ctx.content.rules.die;
  const faces = Array.from({ length: move.dice }, () => ctx.rng.int(min, max));
  ctx.events.push({ type: 'BossRolled', uid: ctx.boss.uid, move: ctx.id, faces });
  const atkPct = move.atkPctPerPip * faces.reduce((sum, face) => sum + face, 0);
  const foes = move.target === 'all' ? everyone(ctx) : [frontFoe(ctx)];
  for (const foe of foes) if (foe) strike(ctx, foe, atkPct, move.target === 'all');
}

function coin(ctx: MoveCtx, move: Move<'coin'>): void {
  const { content, state, events } = ctx;
  const heads = ctx.rng.int(0, COIN_SIDES - 1) === HEADS;
  events.push({ type: 'BossRolled', uid: ctx.boss.uid, move: ctx.id, faces: [], outcome: heads ? 'heads' : 'tails' });
  if (heads) {
    const front = frontFoe(ctx);
    if (front) strike(ctx, front, move.headsAtkPct, false);
    return;
  }
  // The goblin thief's purse cut, sized to the purse; changeGold never takes more than there is.
  const stolen = Math.max(move.stealMin, Math.round((state.gold * move.stealPct) / PERCENT));
  changeGold(content, state, -stolen, 'stolen', events);
  for (const foe of everyone(ctx)) strike(ctx, foe, move.tailsAtkPct, true);
}

function frontStrike(ctx: MoveCtx, move: Move<'front_strike'>): void {
  for (const unit of formation(ctx.content, ctx.state).slice(0, move.count)) strike(ctx, unit, move.atkPct, true, move.pierce);
}

function wheel(ctx: MoveCtx, move: Move<'wheel'>): void {
  const index = ctx.rng.int(0, move.segments.length - 1);
  const outcome = move.segments[index] ?? '';
  ctx.events.push({ type: 'BossRolled', uid: ctx.boss.uid, move: ctx.id, faces: [index], outcome });
  landBossEffects(ctx.content, ctx.state, ctx.boss, move.outcomes[outcome] ?? [], ctx.events);
}

/** Lands the move. `marks`: the heroes its wind-up marked (absent when the wind-up marked nobody). */
export function castMove(ctx: MoveCtx, move: SignatureMove, marks: number[] | undefined): void {
  switch (move.kind) {
    case 'marked_strike':
      return markedStrike(ctx, move, marks);
    case 'brew':
      return brew(ctx, move);
    case 'sweep':
      return sweep(ctx, move);
    case 'dice':
      return dice(ctx, move);
    case 'coin':
      return coin(ctx, move);
    case 'front_strike':
      return frontStrike(ctx, move);
    case 'wheel':
      return wheel(ctx, move);
  }
}

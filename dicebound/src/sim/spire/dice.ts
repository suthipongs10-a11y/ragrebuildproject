import type { SlotRule } from '../../data/spireSchema';
import { IllegalActionError } from '../apply';
import { bleedTeam, heroDef, hurtHero, livingHeroes, mod, pick, type Ctx } from './team';
import type { Combat, PoolDie, SpireEnemy } from './types';

const OPPOSITE_SUM = 7;
const PAIR_SIZE = 2;
const TOP_FACE = 6;

export function combatOf(ctx: Ctx): Combat {
  if (!ctx.state.combat) throw new IllegalActionError('not in a fight');
  return ctx.state.combat;
}

export function slotCapacity(rule: SlotRule): number {
  return rule.kind === 'pair' ? PAIR_SIZE : 1;
}

export function ruleAccepts(rule: SlotRule, value: number): boolean {
  switch (rule.kind) {
    case 'any': case 'pair': return true;
    case 'min': return value >= rule.n;
    case 'max': return value <= rule.n;
    case 'exact': return value === rule.n;
    case 'even': return value % 2 === 0;
    case 'odd': return value % 2 === 1;
  }
}

const free = (die: PoolDie): boolean => !die.locked && die.value > 0;

/** Locking or stealing takes a die out of the turn; a glass die does not survive it. */
function lockDie(ctx: Ctx, die: PoolDie, kind: string, by: number | null): void {
  die.locked = true;
  die.slot = null;
  ctx.events.push({ type: 'diceHit', kind, die: die.uid, by });
  if (!ctx.content.dice[die.type]?.fragile) return;
  ctx.state.dice = ctx.state.dice.filter((owned) => owned.uid !== die.uid);
  ctx.events.push({ type: 'dieBroken', die: die.uid });
}

function rollFace(ctx: Ctx, die: PoolDie): void {
  const def = ctx.content.dice[die.type];
  if (!def) throw new Error(`unknown die ${die.type}`);
  die.value = pick(ctx, def.faces);
  if (die.value !== 0) return;
  // The skull: the die is wasted and everyone pays for the greed.
  die.locked = true;
  for (const index of livingHeroes(ctx.state)) hurtHero(ctx, index, def.skullDamage ?? 0);
}

function extreme(pool: PoolDie[], highest: boolean): PoolDie | null {
  const candidates = pool.filter(free);
  if (candidates.length === 0) return null;
  return candidates.reduce((best, die) => ((highest ? die.value > best.value : die.value < best.value) ? die : best));
}

function houseRule(ctx: Ctx, combat: Combat, dice: PoolDie[]): void {
  const boss = combat.enemies.find((enemy) => enemy.hp > 0 && ctx.content.enemies[enemy.id]?.rule);
  let rule = boss ? ctx.content.enemies[boss.id]?.rule : undefined;
  if (!boss || !rule) return;
  // Fortuna deals a different rule every turn.
  if (rule === 'shifting') rule = combat.turn % 2 === 1 ? 'snake_eyes' : 'lock_highest';
  if (rule === 'snake_eyes') {
    for (const die of dice) if (free(die) && die.value === ctx.content.rules.snakeEyesFace) lockDie(ctx, die, 'snake_eyes', boss.uid);
  } else if (dice === combat.pool) {
    const top = extreme(combat.pool, true);
    if (top) lockDie(ctx, top, 'lock_highest', boss.uid);
  }
}

function diceIntent(ctx: Ctx, combat: Combat, enemy: SpireEnemy): void {
  const pattern = ctx.content.enemies[enemy.id]?.pattern ?? [];
  const intent = pattern[enemy.step % pattern.length];
  if (!intent) return;
  switch (intent.kind) {
    case 'lock_low': case 'steal': {
      const die = extreme(combat.pool, intent.kind === 'steal');
      if (die) lockDie(ctx, die, intent.kind, enemy.uid);
      break;
    }
    case 'dim':
      for (const die of combat.pool) if (free(die)) die.value = Math.max(1, die.value - 1);
      ctx.events.push({ type: 'diceHit', kind: 'dim', die: null, by: enemy.uid });
      break;
    case 'reroll_high': {
      const die = extreme(combat.pool, true);
      if (!die) break;
      rollFace(ctx, die);
      ctx.events.push({ type: 'diceHit', kind: 'reroll_high', die: die.uid, by: enemy.uid });
      break;
    }
    case 'seal_slot': {
      const living = livingHeroes(ctx.state);
      if (living.length === 0) break;
      const hero = pick(ctx, living);
      const slots = ctx.state.team[hero]?.levels.length ?? 1;
      combat.sealed.push({ hero, slot: ctx.rng.int(0, slots - 1) });
      ctx.events.push({ type: 'diceHit', kind: 'seal_slot', die: null, by: enemy.uid });
      break;
    }
    default:
  }
}

/** Roll the pool, then let the house rule and the enemies' announced dice tricks hit it. */
export function startTurn(ctx: Ctx): void {
  const { state } = ctx;
  const combat = combatOf(ctx);
  combat.turn += 1;
  state.stats.turns += 1;
  state.shield = combat.turn === 1 ? mod(ctx, 'startShield') : 0;
  combat.sealed = [];
  combat.flipped = false;
  combat.rerollsUsed = 0;
  const noFree = combat.kind === 'boss' && state.bargains.some((id) => ctx.content.bargains.find((b) => b.id === id)?.effect.noFreeRerolls);
  combat.freeRerolls = noFree ? 0 : ctx.content.rules.freeRerolls + mod(ctx, 'freeRerolls') + combat.bonusRerolls;
  combat.bonusRerolls = 0;
  combat.pool = state.dice.map((die) => ({ uid: die.uid, type: die.type, value: 1, locked: false, slot: null }));
  for (const die of combat.pool) rollFace(ctx, die);
  // A storm die that matches another die calls down one extra die for this turn only.
  for (const die of [...combat.pool]) {
    if (!ctx.content.dice[die.type]?.echo || !combat.pool.some((other) => other !== die && other.value === die.value)) continue;
    const bonus: PoolDie = { uid: state.nextUid++, type: 'bone', value: 1, locked: false, slot: null };
    rollFace(ctx, bonus);
    combat.pool.push(bonus);
    ctx.events.push({ type: 'bonusDie', die: bonus.uid });
  }
  ctx.events.push({ type: 'rolled', dice: combat.pool.map((die) => die.uid) });
  houseRule(ctx, combat, combat.pool);
  for (const enemy of combat.enemies) if (enemy.hp > 0) diceIntent(ctx, combat, enemy);
}

function poolDie(combat: Combat, uid: number): PoolDie {
  const die = combat.pool.find((candidate) => candidate.uid === uid);
  if (!die) throw new IllegalActionError('no such die');
  if (!free(die)) throw new IllegalActionError('that die is locked');
  return die;
}

/** What the next paid reroll costs, as a percent of each hero's max HP; 0 while free ones remain. */
export function rerollCostPct(ctx: Ctx): number {
  const combat = combatOf(ctx);
  const paid = combat.rerollsUsed - combat.freeRerolls;
  if (paid < 0) return 0;
  const steps = ctx.content.rules.bloodRerollPct;
  const pct = steps[Math.min(paid, steps.length - 1)] ?? 0;
  return pct * (1 - mod(ctx, 'bloodCostCutPct') / 100);
}

export function reroll(ctx: Ctx, uids: number[]): void {
  const combat = combatOf(ctx);
  if (uids.length === 0 || new Set(uids).size !== uids.length) throw new IllegalActionError('choose dice to reroll');
  const dice = uids.map((uid) => poolDie(combat, uid));
  if (dice.some((die) => die.slot)) throw new IllegalActionError('take the die out of its slot first');
  const cost = rerollCostPct(ctx);
  if (cost > 0) {
    bleedTeam(ctx, cost);
    ctx.state.stats.bloodRerolls += 1;
  }
  combat.rerollsUsed += 1;
  for (const die of dice) rollFace(ctx, die);
  ctx.events.push({ type: 'rolled', dice: uids });
  houseRule(ctx, combat, dice);
}

export function assign(ctx: Ctx, uid: number, heroIndex: number, slotIndex: number): void {
  const combat = combatOf(ctx);
  const die = poolDie(combat, uid);
  const hero = ctx.state.team[heroIndex];
  const slot = hero ? heroDef(ctx, hero).slots[slotIndex] : undefined;
  if (!hero?.alive || !slot) throw new IllegalActionError('no such slot');
  if (combat.sealed.some((ref) => ref.hero === heroIndex && ref.slot === slotIndex)) throw new IllegalActionError('that slot is sealed');
  if (!ruleAccepts(slot.rule, die.value)) throw new IllegalActionError('the die does not fit that slot');
  const inside = combat.pool.filter((other) => other !== die && other.slot?.hero === heroIndex && other.slot.slot === slotIndex);
  if (inside.length >= slotCapacity(slot.rule)) throw new IllegalActionError('that slot is full');
  if (slot.rule.kind === 'pair' && inside.some((other) => other.value !== die.value)) throw new IllegalActionError('a pair needs matching dice');
  die.slot = { hero: heroIndex, slot: slotIndex };
}

export function unassign(ctx: Ctx, uid: number): void {
  poolDie(combatOf(ctx), uid).slot = null;
}

export function canFlip(ctx: Ctx): boolean {
  return !combatOf(ctx).flipped && ctx.state.team.some((hero) => hero.alive && heroDef(ctx, hero).passive === 'flip');
}

/** The Alchemist turns one die over: opposite faces of a die add up to seven. */
export function flip(ctx: Ctx, uid: number): void {
  const combat = combatOf(ctx);
  if (!canFlip(ctx)) throw new IllegalActionError('no flip available');
  const die = poolDie(combat, uid);
  if (die.slot) throw new IllegalActionError('take the die out of its slot first');
  die.value = OPPOSITE_SUM - die.value;
  combat.flipped = true;
  ctx.events.push({ type: 'rolled', dice: [uid] });
}

export function overdrive(ctx: Ctx): void {
  const combat = combatOf(ctx);
  if (ctx.state.overdrive < ctx.content.rules.overdriveNeeded) throw new IllegalActionError('overdrive is not charged');
  ctx.state.overdrive = 0;
  for (const die of combat.pool) {
    if (!free(die)) continue;
    die.value = TOP_FACE;
    die.slot = null;
  }
  ctx.events.push({ type: 'overdrive' });
}

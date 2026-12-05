import type { SlotEffect } from '../../data/spireSchema';
import { detectCombo } from './combo';
import { combatOf, slotCapacity, startTurn } from './dice';
import { alive, enemyTurn, hitEnemy, targets } from './enemies';
import { afterSlot, fireCount, itemDamagePct, itemScale, slotPips } from './items';
import { addGold, healHero, heroDef, livingHeroes, mod, mostHurt, withPct, type Ctx } from './team';
import type { Combat, PoolDie, SlotRef } from './types';

/** `pips` is what the slot is worth, after the holder's item; `rawPips` is the plain sum of the faces. */
export interface ActiveSlot { ref: SlotRef; dice: PoolDie[]; pips: number; rawPips: number; effects: SlotEffect[]; level: number }

/** Slots that will fire: a pair slot only counts once both dice are in. */
export function activeSlots(ctx: Ctx, combat: Combat): ActiveSlot[] {
  const out: ActiveSlot[] = [];
  ctx.state.team.forEach((hero, h) => {
    if (!hero.alive) return;
    heroDef(ctx, hero).slots.forEach((slot, s) => {
      const dice = combat.pool.filter((die) => die.slot?.hero === h && die.slot.slot === s);
      if (dice.length < slotCapacity(slot.rule)) return;
      const values = dice.map((die) => die.value);
      const rawPips = values.reduce((sum, value) => sum + value, 0);
      out.push({ ref: { hero: h, slot: s }, dice, pips: slotPips(ctx.content, hero, values), rawPips, effects: slot.effects, level: hero.levels[s] ?? 1 });
    });
  });
  return out;
}

/** The turn's multiplier: the dice in firing slots form the hand. */
export function turnCombo(ctx: Ctx, slots: ActiveSlot[]): { id: string | null; mult: number } {
  const combo = detectCombo(slots.flatMap((slot) => slot.dice.map((die) => die.value)), ctx.content.rules.combos);
  const tunes = slots.flatMap((slot) => slot.effects).reduce((sum, effect) => sum + (effect.kind === 'combo' ? effect.add : 0), 0);
  return { id: combo?.id ?? null, mult: (combo ? combo.mult + mod(ctx, 'comboAdd') : 1) + tunes };
}

/** Everything that multiplies one firing of a slot: its level, the turn's combo and the holder's item. */
export function slotScale(ctx: Ctx, slot: ActiveSlot, combo: { id: string | null; mult: number }): number {
  const hero = ctx.state.team[slot.ref.hero];
  return (1 + ctx.content.rules.slotLevelBonus * (slot.level - 1)) * combo.mult * itemScale(ctx.content, hero, combo.id);
}

/** Damage percent bonus for this slot's damage effects: relics plus the holder's item. */
export function slotDamagePct(ctx: Ctx, slot: ActiveSlot): number {
  return mod(ctx, 'dmgPct') + itemDamagePct(ctx.content, ctx.state.team[slot.ref.hero]);
}

function applyEffect(ctx: Ctx, combat: Combat, slot: ActiveSlot, effect: SlotEffect, scale: number): void {
  const amount = 'base' in effect ? Math.max(0, effect.base + effect.perPip * slot.pips) * scale : 0;
  switch (effect.kind) {
    case 'damage':
      for (const enemy of targets(ctx, combat.enemies, effect.target)) hitEnemy(ctx, enemy, withPct(amount, slotDamagePct(ctx, slot)), slot.pips);
      break;
    case 'shield': {
      const gained = Math.round(withPct(amount, mod(ctx, 'shieldPct')));
      ctx.state.shield += gained;
      ctx.events.push({ type: 'shield', side: 'hero', target: slot.ref.hero, amount: gained });
      break;
    }
    case 'heal': {
      const lowest = mostHurt(ctx.state);
      const who = effect.scope === 'team' ? livingHeroes(ctx.state) : lowest === undefined ? [] : [lowest];
      for (const index of who) healHero(ctx, index, amount);
      break;
    }
    case 'poison':
      for (const enemy of targets(ctx, combat.enemies, 'front')) {
        enemy.poison += Math.round(amount);
        ctx.events.push({ type: 'status', target: enemy.uid, kind: 'poison' });
      }
      break;
    case 'gold': addGold(ctx, Math.round(amount), 'skill'); break;
    case 'weaken':
      for (const enemy of targets(ctx, combat.enemies, 'front')) {
        enemy.weakPct = Math.max(enemy.weakPct, effect.pct);
        ctx.events.push({ type: 'status', target: enemy.uid, kind: 'weaken' });
      }
      break;
    case 'reroll': combat.bonusRerolls += effect.count; break;
    case 'combo':
  }
}

/** Fire every filled slot, turn leftovers into shield. Returns true once no enemy stands. */
export function playerTurn(ctx: Ctx): boolean {
  const { rules } = ctx.content;
  const combat = combatOf(ctx);
  const slots = activeSlots(ctx, combat);
  const combo = turnCombo(ctx, slots);
  ctx.events.push({ type: 'combo', id: combo.id, mult: combo.mult });
  if (combo.id) ctx.state.stats.combos[combo.id] = (ctx.state.stats.combos[combo.id] ?? 0) + 1;
  const used = new Set(slots.flatMap((slot) => slot.dice));
  for (const slot of slots) {
    const scale = slotScale(ctx, slot, combo);
    const times = fireCount(ctx.content, ctx.state.team[slot.ref.hero], combat.turn);
    for (let i = 0; i < times; i += 1) {
      ctx.events.push({ type: 'slot', hero: slot.ref.hero, slot: slot.ref.slot, pips: slot.pips });
      for (const effect of slot.effects) applyEffect(ctx, combat, slot, effect, scale);
    }
    afterSlot(ctx, slot.ref.hero, slot.dice);
  }
  let pips = 0;
  for (const die of used) {
    pips += die.value;
    const perPip = ctx.content.dice[die.type]?.goldPerPip ?? 0;
    if (perPip > 0) addGold(ctx, die.value * perPip, 'die');
  }
  ctx.state.overdrive = Math.min(rules.overdriveNeeded, ctx.state.overdrive + withPct(pips, mod(ctx, 'overdrivePct')));
  const spare = combat.pool.filter((die) => !die.locked && die.value > 0 && !used.has(die));
  const guard = Math.round(spare.reduce((sum, die) => sum + die.value, 0) * rules.unusedDieShieldShare);
  if (guard > 0) {
    ctx.state.shield += guard;
    ctx.events.push({ type: 'shield', side: 'hero', target: -1, amount: guard });
  }
  for (const enemy of combat.enemies) {
    if (!alive(enemy) || ctx.content.enemies[enemy.id]?.passive !== 'shield_from_unused' || spare.length === 0) continue;
    enemy.shield += spare.length * rules.shieldPerUnusedDie;
    ctx.events.push({ type: 'shield', side: 'enemy', target: enemy.uid, amount: enemy.shield });
  }
  return !combat.enemies.some(alive);
}

export type TurnOutcome = 'won' | 'lost' | 'continue';

/** A fallen team costs a heart and gets back up, unless that was the last one. */
function wiped(ctx: Ctx): boolean {
  const { state } = ctx;
  if (livingHeroes(state).length > 0) return false;
  state.hearts -= 1;
  state.momentum = 0;
  ctx.events.push({ type: 'heart', left: state.hearts });
  if (state.hearts <= 0) return true;
  for (const hero of state.team) {
    hero.alive = true;
    hero.hp = Math.round(hero.maxHp * ctx.content.rules.reviveHpShare);
  }
  return false;
}

/** End the player's turn: skills, then the enemies, then either a result or a fresh roll. */
export function endTurn(ctx: Ctx): TurnOutcome {
  const combat = combatOf(ctx);
  if (playerTurn(ctx)) return 'won';
  enemyTurn(ctx, combat.enemies);
  if (wiped(ctx)) return 'lost';
  if (!combat.enemies.some(alive)) return 'won';
  // A fight nobody can finish is a loss, not a hang.
  if (combat.turn >= ctx.content.rules.maxTurns) return 'lost';
  startTurn(ctx);
  // A skull on the new roll can finish off a team that was barely standing.
  return wiped(ctx) ? 'lost' : 'continue';
}

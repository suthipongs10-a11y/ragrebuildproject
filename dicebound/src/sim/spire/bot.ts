import type { SpireContent } from '../../data/spireContent';
import { createRng, type Rng } from '../rng';
import { applySpireAction, createSpireRun, type SpireRunOptions } from './apply';
import { canFlip, rerollCostPct, ruleAccepts, slotCapacity } from './dice';
import { alive } from './enemies';
import { ITEM_RARITIES } from '../../data/spireSchema';
import { fireCount, itemDamagePct } from './items';
import { activeSlots, slotScale, turnCombo } from './resolve';
import { heroDef, livingHeroes, upgradable, type Ctx } from './team';
import type { Combat, DoorKind, PoolDie, RewardOption, SlotRef, SpireAction, SpireEvent, SpireState } from './types';

export type SpireBot = (content: SpireContent, state: SpireState, rng: Rng) => SpireAction[];

/** How much the bot values each outcome, relative to one point of damage. */
const WEIGHT = { block: 1.2, heal: 0.8, poison: 2, gold: 0.3, reroll: 2, spareShield: 0.5 };
const TRIES = 24;
const LOW_DIE = 3;
const HURT = 0.55;
const HEALTHY = 0.8;
const SHOP_GOLD = 70;
const PERCENT = 100;
const SEVEN = 7;

const ctxOf = (content: SpireContent, state: SpireState, rng: Rng): Ctx => ({ content, state, rng, events: [] });
const usable = (die: PoolDie): boolean => !die.locked && die.value > 0;

function teamHealth(state: SpireState): number {
  const living = state.team.filter((hero) => hero.alive);
  return living.reduce((sum, hero) => sum + hero.hp, 0) / Math.max(1, state.team.reduce((sum, hero) => sum + hero.maxHp, 0));
}

function incoming(content: SpireContent, combat: Combat, heroes: number): number {
  return combat.enemies.filter(alive).reduce((sum, enemy) => {
    const pattern = content.enemies[enemy.id]?.pattern ?? [];
    const intent = pattern[enemy.step % pattern.length];
    const scale = (intent?.value ?? 1) * (intent?.kind === 'explode' ? Math.max(1, enemy.charge) : 1);
    if (intent?.kind === 'attack') return sum + enemy.atk * scale;
    return intent?.kind === 'attack_all' || intent?.kind === 'explode' ? sum + enemy.atk * scale * heroes : sum;
  }, 0);
}

/** A rough worth of the dice as they are placed now. */
function score(ctx: Ctx, combat: Combat): number {
  const { content, state } = ctx;
  const slots = activeSlots(ctx, combat);
  const combo = turnCombo(ctx, slots);
  const foes = combat.enemies.filter(alive);
  const foeHp = foes.reduce((sum, enemy) => sum + enemy.hp + enemy.shield, 0);
  const missing = state.team.reduce((sum, hero) => sum + (hero.alive ? hero.maxHp - hero.hp : 0), 0);
  let damage = 0; let block = 0; let heal = 0; let other = 0;
  const used = new Set<PoolDie>();
  for (const slot of slots) {
    slot.dice.forEach((die) => used.add(die));
    const holder = state.team[slot.ref.hero];
    const scale = slotScale(ctx, slot, combo) * fireCount(content, holder, combat.turn);
    for (const effect of slot.effects) {
      const amount = 'base' in effect ? Math.max(0, effect.base + effect.perPip * slot.pips) * scale : 0;
      if (effect.kind === 'damage') damage += amount * (effect.target === 'all' ? foes.length : 1) * (1 + itemDamagePct(content, holder) / PERCENT);
      else if (effect.kind === 'shield') block += amount;
      else if (effect.kind === 'heal') heal += amount * (effect.scope === 'team' ? livingHeroes(state).length : 1);
      else if (effect.kind === 'poison') other += amount * WEIGHT.poison;
      else if (effect.kind === 'gold') other += amount * WEIGHT.gold;
      else if (effect.kind === 'weaken') other += ((foes[0]?.atk ?? 0) * effect.pct) / PERCENT;
      else if (effect.kind === 'reroll') other += WEIGHT.reroll;
    }
  }
  const spare = combat.pool.filter((die) => usable(die) && !used.has(die)).reduce((sum, die) => sum + die.value, 0);
  block += spare * content.rules.unusedDieShieldShare;
  const threat = incoming(content, combat, livingHeroes(state).length);
  return Math.min(damage, foeHp) + Math.min(block, threat) * WEIGHT.block + Math.min(heal, missing) * WEIGHT.heal + other;
}

function openSlots(ctx: Ctx, combat: Combat, die: PoolDie): SlotRef[] {
  const out: SlotRef[] = [];
  ctx.state.team.forEach((hero, h) => {
    if (!hero.alive) return;
    heroDef(ctx, hero).slots.forEach((slot, s) => {
      if (combat.sealed.some((ref) => ref.hero === h && ref.slot === s) || !ruleAccepts(slot.rule, die.value)) return;
      const inside = combat.pool.filter((other) => other.slot?.hero === h && other.slot.slot === s);
      if (inside.length >= slotCapacity(slot.rule) || (slot.rule.kind === 'pair' && inside.some((other) => other.value !== die.value))) return;
      out.push({ hero: h, slot: s });
    });
  });
  return out;
}

/** Best placement found by greedy fills in several random orders. Works on the given combat in place. */
function plan(ctx: Ctx, combat: Combat, greedy: boolean): { best: number; slots: Map<number, SlotRef> } {
  let best = -1;
  let slots = new Map<number, SlotRef>();
  for (let attempt = 0; attempt < (greedy ? TRIES : 1); attempt += 1) {
    for (const die of combat.pool) die.slot = null;
    const order = combat.pool.filter(usable).map((die) => ({ die, key: ctx.rng.next() })).sort((a, b) => a.key - b.key);
    for (const { die } of order) {
      const options = openSlots(ctx, combat, die);
      if (!greedy) { die.slot = options.length > 0 && ctx.rng.next() < HEALTHY ? (options[ctx.rng.int(0, options.length - 1)] ?? null) : null; continue; }
      let top = score(ctx, combat);
      let choice: SlotRef | null = null;
      for (const option of options) {
        die.slot = option;
        // Half a pair scores nothing yet, so give it the benefit of the doubt.
        const value = score(ctx, combat) + (heroDef(ctx, ctx.state.team[option.hero]!).slots[option.slot]?.rule.kind === 'pair' ? 1 : 0);
        if (value > top) { top = value; choice = option; }
      }
      die.slot = choice;
    }
    const value = score(ctx, combat);
    if (value <= best) continue;
    best = value;
    slots = new Map(combat.pool.flatMap((die) => (die.slot ? [[die.uid, die.slot] as const] : [])));
  }
  return { best, slots };
}

function fight(content: SpireContent, state: SpireState, rng: Rng, smart: boolean): SpireAction[] {
  const scratch = structuredClone(state);
  const ctx = ctxOf(content, scratch, rng);
  const combat = scratch.combat;
  if (!combat) return [{ type: 'endTurn' }];
  if (smart && scratch.overdrive >= content.rules.overdriveNeeded && (combat.kind !== 'fight' || teamHealth(scratch) < HURT)) return [{ type: 'overdrive' }];
  const first = plan(ctx, combat, smart);
  const idle = combat.pool.filter((die) => usable(die) && !first.slots.has(die.uid) && die.value <= LOW_DIE).map((die) => die.uid);
  const freeLeft = rerollCostPct(ctx) === 0;
  if (idle.length > 0 && (smart ? freeLeft : freeLeft && rng.next() < HURT)) return [{ type: 'reroll', dice: idle }];
  if (smart && canFlip(ctx)) {
    let gain = 0;
    let which = -1;
    for (const die of combat.pool.filter(usable)) {
      die.value = SEVEN - die.value;
      const flipped = plan(ctx, combat, true).best;
      die.value = SEVEN - die.value;
      if (flipped - first.best > gain) { gain = flipped - first.best; which = die.uid; }
    }
    if (which >= 0) return [{ type: 'flip', die: which }];
  }
  const actions: SpireAction[] = [...first.slots].map(([die, ref]): SpireAction => ({ type: 'assign', die, hero: ref.hero, slot: ref.slot }));
  return [...actions, { type: 'endTurn' }];
}

const DOOR_ORDER: DoorKind[] = ['treasure', 'fight', 'mystery', 'elite', 'shop', 'shrine'];
const REWARD_ORDER: RewardOption['kind'][] = ['hero', 'relic', 'die', 'upgrade', 'heal', 'gold'];

function smartDoor(state: SpireState): number {
  const health = teamHealth(state);
  const wants = (kind: DoorKind): boolean => state.doors.includes(kind);
  let kind: DoorKind | undefined;
  if (health < HURT && wants('shrine')) kind = 'shrine';
  else if (state.gold >= SHOP_GOLD && wants('shop')) kind = 'shop';
  else if (health >= HEALTHY && wants('elite')) kind = 'elite';
  else kind = DOOR_ORDER.find((door) => wants(door) && (door !== 'elite' || health >= HURT));
  return Math.max(0, state.doors.indexOf(kind ?? 'fight'));
}

const rarityRank = (content: SpireContent, item: string | null): number => (item ? ITEM_RARITIES.indexOf(content.items[item]?.rarity ?? 'common') : -1);

/** Smart: fill an empty standing hero, else upgrade the weakest held item, else sell. Random: any legal choice. */
function lootChoice(content: SpireContent, state: SpireState, rng: Rng, smart: boolean): SpireAction {
  if (!smart) {
    const pick = rng.int(0, state.team.length);
    return pick < state.team.length ? { type: 'equipLoot', hero: pick } : { type: 'sellLoot' };
  }
  const rank = rarityRank(content, state.loot[0] ?? null);
  const living = livingHeroes(state);
  const empty = living.find((h) => !state.team[h]?.item);
  if (empty !== undefined) return { type: 'equipLoot', hero: empty };
  const weakest = living.reduce<number | undefined>((best, h) => (best === undefined || rarityRank(content, state.team[h]?.item ?? null) < rarityRank(content, state.team[best]?.item ?? null) ? h : best), undefined);
  if (weakest !== undefined && rarityRank(content, state.team[weakest]?.item ?? null) < rank) return { type: 'equipLoot', hero: weakest };
  return { type: 'sellLoot' };
}

function decide(content: SpireContent, state: SpireState, rng: Rng, smart: boolean): SpireAction[] {
  const any = (count: number): number => rng.int(0, Math.max(0, count - 1));
  const slot = upgradable(ctxOf(content, state, rng))[0];
  switch (state.phase) {
    case 'combat': return fight(content, state, rng, smart);
    case 'door': return [{ type: 'chooseDoor', index: smart ? smartDoor(state) : any(state.doors.length) }];
    case 'reward': {
      if (state.rewards.length === 0) return [{ type: 'skipReward' }];
      if (!smart) return [{ type: 'chooseReward', index: any(state.rewards.length) }];
      const hurt = teamHealth(state) < HURT;
      const rank = (option: RewardOption): number => (option.kind === 'heal' && hurt ? 0 : REWARD_ORDER.indexOf(option.kind) + 1);
      const best = state.rewards.reduce((top, option) => (rank(option) < rank(top) ? option : top));
      return [{ type: 'chooseReward', index: state.rewards.indexOf(best) }];
    }
    case 'shop': {
      const affordable = state.shop.flatMap((item, index) => {
        if (item.sold || item.cost > state.gold) return [];
        if (item.id === 'die' && state.dice.length >= content.rules.maxDice) return [];
        if (item.id === 'upgrade' && !slot) return [];
        if (item.id === 'relic' && state.relics.length >= Object.keys(content.relics).length) return [];
        if (item.id === 'potion' && smart && teamHealth(state) >= HURT) return [];
        return [index];
      });
      const index = smart ? affordable.at(-1) : affordable[any(affordable.length)];
      if (index === undefined || (!smart && rng.next() < HURT)) return [{ type: 'leaveShop' }];
      return [{ type: 'buy', index, ...(slot ?? {}) }];
    }
    case 'shrine': return slot && (smart ? teamHealth(state) >= HURT : rng.next() < HURT) ? [{ type: 'shrineUpgrade', ...slot }] : [{ type: 'shrineHeal' }];
    case 'bargain': return [{ type: 'enterBoss' }];
    case 'gamble': return [{ type: 'gamble', accept: smart ? false : rng.next() < HURT }];
    case 'loot': return [lootChoice(content, state, rng, smart)];
    case 'ended': return [];
  }
}

export const smartSpireBot: SpireBot = (content, state, rng) => decide(content, state, rng, true);
export const randomSpireBot: SpireBot = (content, state, rng) => decide(content, state, rng, false);

export interface SpireRunResult { state: SpireState; actions: number }

/** Plays a whole run. The bot's own dice come from a second stream so it never disturbs the run's seed. */
export function playSpireRun(
  content: SpireContent, seed: number, bot: SpireBot, options: SpireRunOptions = {}, maxActions = 20000, onEvents?: (events: SpireEvent[], state: SpireState) => void,
): SpireRunResult {
  let { state, events } = createSpireRun(content, seed, options);
  onEvents?.(events, state);
  const botRng = createRng(seed ^ 0x5bd1e995);
  let actions = 0;
  while (state.phase !== 'ended' && actions < maxActions) {
    for (const action of bot(content, state, botRng)) {
      ({ state, events } = applySpireAction(content, state, action));
      onEvents?.(events, state);
      actions += 1;
      if (state.phase === 'ended') break;
    }
  }
  return { state, actions };
}

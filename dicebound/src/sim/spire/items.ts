import type { SpireContent } from '../../data/spireContent';
import { ITEM_RARITIES, type ItemEffect, type ItemRarity } from '../../data/spireSchema';
import { IllegalActionError } from '../apply';
import { addGold, healHero, mod, mostHurt, pick, withPct, zoneOf, type Ctx } from './team';
import type { PoolDie, SpireEnemy, SpireHero } from './types';

const PERCENT = 100;
const TOP_FACE = 6;
const DOUBLE = 2;

type EffectOf<K extends ItemEffect['kind']> = Extract<ItemEffect, { kind: K }>;

/** What the hero's item does right now: nothing while the hero is down or empty-handed. */
export function heldEffects(content: SpireContent, hero: SpireHero | undefined): ItemEffect[] {
  if (!hero?.alive || !hero.item) return [];
  return content.items[hero.item]?.effects ?? [];
}

function effectsOf<K extends ItemEffect['kind']>(content: SpireContent, hero: SpireHero | undefined, kind: K): EffectOf<K>[] {
  return heldEffects(content, hero).filter((effect): effect is EffectOf<K> => effect.kind === kind);
}

const total = (values: number[]): number => values.reduce((sum, value) => sum + value, 0);

/** What one die showing `value` is worth in this hero's slots. */
export function diePips(content: SpireContent, hero: SpireHero | undefined, value: number): number {
  return effectsOf(content, hero, 'faceAs').find((effect) => effect.face === value)?.as ?? value;
}

/** What a slot of this hero holding dice with these faces is worth. Views should show this rather than sum the faces. */
export function slotPips(content: SpireContent, hero: SpireHero | undefined, values: number[]): number {
  return total(values.map((value) => diePips(content, hero, value))) + total(effectsOf(content, hero, 'pips').map((effect) => effect.add));
}

/** Extra damage percent on the holder's damage effects. */
export function itemDamagePct(content: SpireContent, hero: SpireHero | undefined): number {
  return total(effectsOf(content, hero, 'damagePct').map((effect) => effect.pct));
}

/** Multiplier on everything the holder's slots do this turn, given the turn's combo. */
export function itemScale(content: SpireContent, hero: SpireHero | undefined, comboId: string | null): number {
  if (comboId === null) return 1;
  return 1 + total(effectsOf(content, hero, 'comboPct').map((effect) => effect.pct)) / PERCENT;
}

/** How many times the holder's slots fire on this turn of the fight. */
export function fireCount(content: SpireContent, hero: SpireHero | undefined, turn: number): number {
  return effectsOf(content, hero, 'opener').some((effect) => turn <= effect.turns) ? DOUBLE : 1;
}

function matches(match: EffectOf<'onDie'>['match'], value: number): boolean {
  if (match === 'six') return value === TOP_FACE;
  return match === 'even' ? value % 2 === 0 : value % 2 === 1;
}

/** Per-die item bonuses once a holder's slot has fired. Dice are judged by the face they show. */
export function afterSlot(ctx: Ctx, heroIndex: number, dice: PoolDie[]): void {
  for (const effect of heldEffects(ctx.content, ctx.state.team[heroIndex])) {
    if (effect.kind === 'goldPerDie') addGold(ctx, effect.gold * dice.length, 'item');
    if (effect.kind !== 'onDie') continue;
    const amount = effect.amount * dice.filter((die) => matches(effect.match, die.value)).length;
    if (amount <= 0) continue;
    if (effect.gain === 'heal') {
      const who = mostHurt(ctx.state);
      if (who !== undefined) healHero(ctx, who, amount);
      continue;
    }
    const gained = Math.round(withPct(amount, mod(ctx, 'shieldPct')));
    ctx.state.shield += gained;
    ctx.events.push({ type: 'shield', side: 'hero', target: heroIndex, amount: gained });
  }
}

function rollRarity(ctx: Ctx, weights: Record<ItemRarity, number>): ItemRarity {
  let roll = ctx.rng.next() * total(ITEM_RARITIES.map((rarity) => weights[rarity]));
  for (const rarity of ITEM_RARITIES) {
    roll -= weights[rarity];
    if (roll < 0) return rarity;
  }
  return ITEM_RARITIES[ITEM_RARITIES.length - 1] ?? 'common';
}

/** A dying enemy may leave an item behind, up to the fight's cap. */
export function rollDrop(ctx: Ctx, enemy: SpireEnemy): void {
  const combat = ctx.state.combat;
  const { loot } = ctx.content.rules;
  if (!combat || combat.drops >= loot.maxPerFight) return;
  const rank = ctx.content.enemies[enemy.id]?.rank ?? 'normal';
  if (ctx.rng.next() >= loot.chance[rank]) return;
  const table = loot.weights[rank];
  const weights = table[Math.min(zoneOf(ctx), table.length) - 1];
  if (!weights) return;
  const rarity = rollRarity(ctx, weights);
  const item = pick(ctx, Object.values(ctx.content.items).filter((def) => def.rarity === rarity));
  combat.drops += 1;
  ctx.state.loot.push(item.id);
  ctx.events.push({ type: 'drop', enemy: enemy.uid, item: item.id, rarity });
}

/** After a won fight: deal with the loot first, then carry on to what the fight led to. */
export function openLoot(ctx: Ctx): void {
  if (ctx.state.loot.length === 0) return;
  ctx.state.afterLoot = ctx.state.phase;
  ctx.state.phase = 'loot';
}

function sell(ctx: Ctx, id: string): void {
  const at = ctx.events.length;
  const gold = addGold(ctx, ctx.content.items[id]?.sell ?? 0, 'sold');
  ctx.events.splice(at, 0, { type: 'sold', item: id, gold });
}

function nextLoot(ctx: Ctx): string {
  const id = ctx.state.loot[0];
  if (id === undefined) throw new IllegalActionError('no loot left');
  ctx.state.loot = ctx.state.loot.slice(1);
  return id;
}

function finishLoot(ctx: Ctx): void {
  if (ctx.state.loot.length > 0) return;
  ctx.state.phase = ctx.state.afterLoot ?? 'reward';
  ctx.state.afterLoot = null;
}

/** The first loot item goes to the hero; whatever they held is sold. */
export function equipLoot(ctx: Ctx, heroIndex: number): void {
  const hero = ctx.state.team[heroIndex];
  if (!hero) throw new IllegalActionError('no such hero');
  const id = nextLoot(ctx);
  const replaced = hero.item;
  hero.item = id;
  ctx.events.push({ type: 'equipped', hero: heroIndex, item: id, replaced });
  if (replaced) sell(ctx, replaced);
  finishLoot(ctx);
}

export function sellLoot(ctx: Ctx): void {
  sell(ctx, nextLoot(ctx));
  finishLoot(ctx);
}

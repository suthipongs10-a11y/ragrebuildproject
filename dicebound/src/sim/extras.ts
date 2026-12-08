import type { Content } from '../data/content';
import { gearOffers } from './drops';
import { applyInstant, changeGold } from './instant';
import { gainItem } from './inventory';
import { discounted, maxHearts, mod } from './mods';
import { openPool } from './chipTree';
import type { Rng } from './rng';
import { pickClass, raisableClasses, raiseSkill } from './skillLevels';
import { keepHpShare } from './team';
import type { GameEvent, RewardOption, RunState, ShopOffer } from './types';

/** Random pick without replacement. */
function draw<T>(rng: Rng, pool: T[], count: number): T[] {
  const rest = [...pool];
  const out: T[] = [];
  while (out.length < count && rest.length > 0) out.push(...rest.splice(rng.int(0, rest.length - 1), 1));
  return out;
}

/** Relics a draw may still give: not held, and not gated by the Bone Chip tree. */
export const unownedRelics = (content: Content, state: RunState): string[] => openPool(state, 'relics', Object.keys(content.relics)).filter((id) => !state.relics.includes(id));

export function gainRelic(content: Content, state: RunState, relicId: string, events: GameEvent[]): void {
  const relic = content.relics[relicId];
  if (!relic || state.relics.includes(relicId)) return;
  // A relic that raises max HP gives that HP, rather than leaving the team "wounded".
  keepHpShare(content, state, () => state.relics.push(relicId));
  state.wipeShields += relic.wipeShields ?? 0;
  events.push({ type: 'RelicGained', relicId });
  for (const instant of relic.onPickup ?? []) applyInstant(content, state, instant, 'effect', events);
}

/** The boss oath (Bone Chip tree, bossRelic): a won boss gate that is not the last one leaves a relic behind. */
export function bossRelic(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  if (mod(content, state, 'bossRelic') <= 0) return;
  const pool = unownedRelics(content, state);
  const relicId = pool[rng.int(0, Math.max(0, pool.length - 1))];
  if (relicId) gainRelic(content, state, relicId, events);
}

/** A fate card: good or bad, weighted by the deck's stars and the player's luck. */
export function drawFate(content: Content, state: RunState, rng: Rng, stars: number, events: GameEvent[]): void {
  const chance = (content.rules.fateGoodChanceByStars[stars - 1] ?? 0) + mod(content, state, 'luckPct');
  const good = rng.next() * 100 < chance;
  const open = openPool(state, 'fates', content.fates.map((fate) => fate.id));
  const pool = content.fates.filter((fate) => fate.good === good && open.includes(fate.id));
  const fate = pool[rng.int(0, pool.length - 1)];
  if (!fate) return;
  events.push({ type: 'FateDrawn', fateId: fate.id, good });
  applyInstant(content, state, fate.instant, 'effect', events);
}

/** `count` shop items drawn for a shelf at `discount` percent off (relic crates and scrolls filled in, no equipment). */
export function drawShopOffers(content: Content, state: RunState, rng: Rng, count: number, discount: number): ShopOffer[] {
  const relicPool = unownedRelics(content, state);
  const classes = raisableClasses(content, state);
  // Equipment has its own shelf (gearOffers), never one of the drawn offers.
  const stocked = (kind: string): boolean => (kind === 'relic' ? relicPool.length > 0 : kind === 'skill_scroll' ? classes.length > 0 : kind !== 'gear');
  const items = Object.values(content.shopItems).filter((item) => stocked(item.effect.kind));
  return draw(rng, items, count).map((item) => ({
    itemId: item.id,
    relicId: item.effect.kind === 'relic' ? (relicPool[rng.int(0, relicPool.length - 1)] ?? null) : null,
    unitId: item.effect.kind === 'skill_scroll' ? pickClass(rng, classes) : null,
    item: null,
    cost: discounted(content, item.cost, discount),
    sold: false,
  }));
}

export function openShop(content: Content, state: RunState, rng: Rng, stars: number, events: GameEvent[]): void {
  const discount = (content.rules.shopDiscountByStars[stars - 1] ?? 0) + mod(content, state, 'shopDiscountPct');
  state.shop = drawShopOffers(content, state, rng, content.rules.shopOffers, discount);
  state.shop.push(...gearOffers(content, state, rng, stars, discount));
  events.push({ type: 'ShopOpened', offers: structuredClone(state.shop) });
}

export function canBuy(state: RunState, index: number): boolean {
  const offer = state.shop[index];
  return offer !== undefined && !offer.sold && state.gold >= offer.cost;
}

export function buy(content: Content, state: RunState, index: number, events: GameEvent[]): void {
  const offer = state.shop[index];
  const item = offer ? content.shopItems[offer.itemId] : undefined;
  if (!offer || !item || !canBuy(state, index)) throw new Error('that item cannot be bought');
  changeGold(content, state, -offer.cost, 'shop', events);
  offer.sold = true;
  events.push({ type: 'ItemBought', index, itemId: item.id });
  if (item.effect.kind === 'instant') applyInstant(content, state, item.effect.instant, 'effect', events);
  else if (item.effect.kind === 'skill_scroll') {
    if (offer.unitId) raiseSkill(content, state, offer.unitId, 'shop', events);
  } else if (item.effect.kind === 'gear') {
    if (offer.item) gainItem(content, state, offer.item, 'shop', events);
  } else if (offer.relicId) gainRelic(content, state, offer.relicId, events);
}

/** Draws one new tile, one relic and one special die face. */
function drawRewards(content: Content, state: RunState, rng: Rng): RewardOption[] {
  const pick = <T>(pool: T[]): T | undefined => pool[rng.int(0, Math.max(0, pool.length - 1))];
  const options: RewardOption[] = [];
  const tileId = pick(state.rewardTiles);
  if (tileId) options.push({ kind: 'tile', tileId });
  const relics = unownedRelics(content, state);
  const relicId = pick(relics);
  if (relicId) options.push({ kind: 'relic', relicId });
  const faceId = pick(state.rewardFaces);
  if (faceId) options.push({ kind: 'face', faceId });
  // extraChoices (Bone Chip tree): each extra card is one more relic, drawn only when the mod is on so other runs replay as before.
  const extra = Math.max(0, mod(content, state, 'extraChoices'));
  for (let i = 0; i < extra; i++) {
    const more = pick(relics.filter((id) => !options.some((o) => o.kind === 'relic' && o.relicId === id)));
    if (more) options.push({ kind: 'relic', relicId: more });
  }
  return options.slice(0, content.rules.rewardOptions + extra);
}

/** After a gate is won: make camp. One reward is free; gold buys more choice. */
export function offerReward(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  state.rewardOptions = drawRewards(content, state, rng);
  state.rewardsTaken = 0;
  state.rewardRerolls = 0;
  if (state.rewardOptions.length === 0) return;
  state.phase = 'reward';
  events.push({ type: 'RewardOffered', options: structuredClone(state.rewardOptions) });
}

/** What the camp charges right now: null means "not on offer". */
export function campPrices(content: Content, state: RunState): { reward: number; reroll: number | null; heart: number | null } {
  const { camp } = content.rules;
  const costs = camp.rewardRerollCosts;
  return {
    reward: state.rewardsTaken === 0 ? 0 : camp.secondRewardCost,
    // Redrawing is only for the free pick; after it, what is left is what there is.
    reroll: state.rewardsTaken === 0 ? (costs[Math.min(state.rewardRerolls, costs.length - 1)] ?? null) : null,
    heart: !state.heartBought && state.hearts < maxHearts(content, state) ? camp.heartCost : null,
  };
}

export function rerollReward(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const cost = campPrices(content, state).reroll;
  if (cost === null || state.gold < cost) throw new Error('the rewards cannot be redrawn');
  changeGold(content, state, -cost, 'camp', events);
  state.rewardRerolls++;
  state.rewardOptions = drawRewards(content, state, rng);
  events.push({ type: 'RewardOffered', options: structuredClone(state.rewardOptions) });
}

export function buyHeart(content: Content, state: RunState, events: GameEvent[]): void {
  const cost = campPrices(content, state).heart;
  if (cost === null || state.gold < cost) throw new Error('no heart for sale');
  changeGold(content, state, -cost, 'camp', events);
  state.heartBought = true;
  state.hearts++;
  events.push({ type: 'HeartGained', hearts: state.hearts });
}

/** Next extra reroll's price this lap. */
export function paidRerollCost(content: Content, state: RunState): number {
  const costs = content.rules.paidRerollCosts;
  return costs[Math.min(state.paidRerolls, costs.length - 1)] ?? 0;
}

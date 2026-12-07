import type { Content } from '../data/content';
import { gainItem } from './inventory';
import { liftRarity, rarityForRoll, rollItem } from './items';
import { discounted } from './mods';
import { dropChanceFactor, dropRarity, type LandingDrop } from './rarity';
import { dropWeights } from './difficulty';
import type { Rng } from './rng';
import type { GameEvent, RunState, ShopOffer } from './types';

const PERCENT = 100;

/** Gives what a landing promised (see landingDrop); its stats are rolled now. */
export function grantLandingDrop(content: Content, state: RunState, rng: Rng, drop: LandingDrop, index: number, events: GameEvent[]): void {
  gainItem(content, state, rollItem(content, state, rng, drop.rarity, drop.slot), drop.source, events, index);
}

/** A won wave may leave something behind; one whose elite was slain is likelier to, and lifted (elites.json spoils). */
export function waveDrop(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const { chance, stars } = content.items.drops.wave;
  const spoils = (state.eliteSpoils ?? 0) > 0 ? content.elites.spoils : null;
  delete state.eliteSpoils;
  const factor = dropChanceFactor(content, state);
  const odds = Math.max(chance * factor, spoils ? (spoils.chancePct / PERCENT) * factor : 0);
  if (rng.next() >= odds) return;
  const rarity = dropRarity(content, state, stars, rng.next());
  gainItem(content, state, rollItem(content, state, rng, spoils ? liftRarity(rarity, spoils.lift) : rarity), 'wave', events);
}

/** A won gate always drops, on a better row and lifted. */
export function gateDrop(content: Content, state: RunState, rng: Rng, kind: 'elite' | 'boss', events: GameEvent[]): void {
  const { stars, steps } = content.items.drops.gate[kind];
  const rarity = liftRarity(dropRarity(content, state, stars, rng.next()), steps);
  gainItem(content, state, rollItem(content, state, rng, rarity), 'gate', events);
}

/** The equipment a bazaar of `stars` adds to its shelf, priced by rarity at the bazaar's discount. */
export function gearOffers(content: Content, state: RunState, rng: Rng, stars: number, discountPct: number): ShopOffer[] {
  const gear = Object.values(content.shopItems).find((item) => item.effect.kind === 'gear');
  if (!gear) return [];
  const count = content.items.drops.bazaarCountByStars[stars - 1] ?? 0;
  return Array.from({ length: count }, (): ShopOffer => {
    // The bazaar sells at the level's weights, never lifted by scarce_loot (that is about drops).
    const item = rollItem(content, state, rng, rarityForRoll(content, stars, rng.next(), dropWeights(content, state)));
    return { itemId: gear.id, relicId: null, unitId: null, item, cost: discounted(content, content.items.drops.bazaarPrice[item.rarity], discountPct), sold: false };
  });
}

import type { Content } from '../data/content';
import type { HareGiftDef } from '../data/wandererSchema';
import { applyInstant } from './instant';
import { gainItem } from './inventory';
import { liftRarity, rollItem } from './items';
import { dropRarity } from './rarity';
import type { Rng } from './rng';
import type { HareGift } from './roamerTypes';
import type { GameEvent, RunState } from './types';

/**
 * A caught Glimmerhare's gifts (phase 'gift'): `giftChoices` gifts drawn in a seeded order, of which the player picks
 * `giftPicks` with the chooseReward action, like a charm offer. The turn goes on once the picks are used.
 */

function makeGift(content: Content, state: RunState, rng: Rng, def: HareGiftDef): HareGift {
  if (def.kind !== 'item') return { kind: def.kind, value: def.value };
  // A wave drop's rarity at the run's level, lifted: drawn now so the card can show it.
  return { kind: 'item', rarity: liftRarity(dropRarity(content, state, content.items.drops.wave.stars, rng.next()), def.lift) };
}

/** Opens the gift phase with `picks` picks. Returns the gifts on offer. */
export function offerHareGifts(content: Content, state: RunState, rng: Rng, picks: number): HareGift[] {
  const def = content.wanderers.glimmerhare;
  const pool = [...def.gifts];
  const options: HareGift[] = [];
  while (options.length < def.giftChoices && pool.length > 0) {
    const [gift] = pool.splice(rng.int(0, pool.length - 1), 1);
    if (gift) options.push(makeGift(content, state, rng, gift));
  }
  state.giftOffer = options;
  state.giftPicks = Math.min(picks, options.length);
  if (state.giftPicks > 0) state.phase = 'gift';
  return structuredClone(options);
}

/** Gives the gift at `index`. Returns true when no picks are left (the caller goes on with the turn). */
export function chooseGift(content: Content, state: RunState, rng: Rng, index: number, events: GameEvent[]): boolean {
  const gift = state.giftOffer[index];
  if (!gift) throw new Error('no such gift');
  state.giftOffer.splice(index, 1);
  state.giftPicks--;
  events.push({ type: 'GiftChosen', gift: structuredClone(gift), picksLeft: state.giftPicks });
  if (gift.kind === 'item') gainItem(content, state, rollItem(content, state, rng, gift.rarity), 'gift', events);
  else applyInstant(content, state, gift, 'effect', events);
  if (state.giftPicks > 0 && state.giftOffer.length > 0) return false;
  state.giftOffer = [];
  state.giftPicks = 0;
  return true;
}

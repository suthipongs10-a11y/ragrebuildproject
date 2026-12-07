import type { Content } from '../data/content';
import type { HareGiftDef } from '../data/wandererSchema';
import { drawBlessings, grantBlessing } from './blessings';
import { applyInstant } from './instant';
import { gainItem } from './inventory';
import { liftRarity, rollItem } from './items';
import { dropRarity } from './rarity';
import type { Rng } from './rng';
import type { HareGift } from './roamerTypes';
import { withSpiritRng } from './spirits';
import { isBlessing } from './spiritTypes';
import type { GameEvent, RunState } from './types';

/**
 * The gift phase ('gift'): gifts drawn in a seeded order, of which the player picks `giftPicks` with the chooseReward
 * action, like a charm offer. A caught Glimmerhare offers its gifts (source 'hare'), a fortune spirit its blessings
 * (source = the spirit). The turn goes on once the picks are used.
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
  state.giftSource = state.giftPicks > 0 ? 'hare' : null;
  if (state.giftPicks > 0) state.phase = 'gift';
  return structuredClone(options);
}

/**
 * Opens the blessings of a spirit that arrived this move, once nothing else is being picked. Returns true when the
 * gift phase opened (the turn goes on after the pick); a spirit with nothing it could give leaves at once.
 */
export function openSpiritGift(content: Content, state: RunState, events: GameEvent[]): boolean {
  const spiritId = state.spirits?.pending ?? null;
  if (!state.spirits || spiritId === null) return false;
  state.spirits.pending = null;
  const options = withSpiritRng(content, state, (rng) => drawBlessings(content, state, rng, spiritId));
  if (options.length === 0) {
    events.push({ type: 'SpiritDeparted', spiritId });
    return false;
  }
  state.giftOffer = options;
  state.giftPicks = 1;
  state.giftSource = spiritId;
  state.phase = 'gift';
  events.push({ type: 'GiftOffered', source: spiritId, options: structuredClone(options), picks: state.giftPicks });
  return true;
}

/** Gives the gift at `index`. Returns true when no picks are left (the caller goes on with the turn). */
export function chooseGift(content: Content, state: RunState, rng: Rng, index: number, events: GameEvent[]): boolean {
  const gift = state.giftOffer[index];
  const source = state.giftSource ?? 'hare';
  if (!gift) throw new Error('no such gift');
  state.giftOffer.splice(index, 1);
  state.giftPicks--;
  if (isBlessing(gift)) {
    const spiritId = source === 'hare' ? null : source;
    if (spiritId) events.push({ type: 'SpiritBlessingGranted', spiritId, blessingId: gift.blessingId, grants: structuredClone(gift) });
    // A blessing's own randomness (an item's stats) stays on the spirit stream.
    withSpiritRng(content, state, (spiritRng) => grantBlessing(content, state, spiritRng, gift, events));
  } else {
    events.push({ type: 'GiftChosen', gift: structuredClone(gift), picksLeft: state.giftPicks });
    if (gift.kind === 'item') gainItem(content, state, rollItem(content, state, rng, gift.rarity), 'gift', events);
    else applyInstant(content, state, gift, 'effect', events);
  }
  if (state.giftPicks > 0 && state.giftOffer.length > 0) return false;
  state.giftOffer = [];
  state.giftPicks = 0;
  state.giftSource = null;
  if (source !== 'hare') events.push({ type: 'SpiritDeparted', spiritId: source });
  return true;
}

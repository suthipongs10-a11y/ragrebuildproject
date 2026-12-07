import type { Content } from '../data/content';
import type { StallGiftDef } from '../data/wandererSchema';
import { drawShopOffers } from './extras';
import { offerHareGifts } from './gifts';
import { applyInstant, changeGold } from './instant';
import { mod } from './mods';
import type { Rng } from './rng';
import type { StallGift } from './roamerEvents';
import type { WandererState } from './roamerTypes';
import type { GameEvent, RunState } from './types';
import { announceIntent, leaveBoard, moveIntent, replan } from './wanderers';

const PERCENT = 100;

/** What the pawn's move brings to a meeting: how the landing went (a crit and a molten tile both raise a landing). */
export interface Landing {
  tile: number;
  crit: boolean;
  molten: boolean;
}

/** The pawn walked over these tiles (not stopping): each wanderer standing on one reacts, in path order. */
export function passWanderers(content: Content, state: RunState, rng: Rng, tiles: number[], events: GameEvent[]): void {
  for (const tile of tiles) {
    const w = state.wanderers.find((other) => other.tile === tile);
    if (!w) continue;
    if (w.id === 'mossbell') tipped(content, state, rng, w, events);
    else if (w.id === 'tollgnaw') tolled(content, state, w, events);
    else startled(content, state, w, events);
  }
}

function tipped(content: Content, state: RunState, rng: Rng, w: WandererState, events: GameEvent[]): void {
  const gold = content.wanderers.mossbell.passTipGold;
  events.push({ type: 'MossbellTipped', tile: w.tile, gold });
  changeGold(content, state, gold, 'wanderer', events, false);
  w.rest = 1;
  replan(content, state, rng, w, events);
}

function tolled(content: Content, state: RunState, w: WandererState, events: GameEvent[]): void {
  const gold = Math.min(state.gold, content.wanderers.tollgnaw.passToll);
  w.sack += gold;
  events.push({ type: 'TollgnawTolled', tile: w.tile, gold, sackTotal: w.sack });
  changeGold(content, state, -gold, 'stolen', events);
}

function startled(content: Content, state: RunState, w: WandererState, events: GameEvent[]): void {
  const def = content.wanderers.glimmerhare;
  const rerolls = w.sprig ? 0 : def.startleRerolls;
  events.push({ type: 'GlimmerhareStartled', tile: w.tile, bonusSteps: def.startleSteps, rerolls });
  if (rerolls > 0) applyInstant(content, state, { kind: 'reroll', value: rerolls }, 'effect', events);
  w.sprig = true;
  // A hare already fading stays fading; otherwise its next hop grows (from a standstill too).
  const { kind, steps } = w.intent;
  if (def.startleSteps <= 0 || (kind !== 'move' && kind !== 'wait')) return;
  w.intent = moveIntent(content, state, w, 1, steps + def.startleSteps);
  announceIntent(content, w, events);
}

/** The pawn's move ended on `landing.tile`: the wanderer there (if any) meets it. */
export function landOnWanderer(content: Content, state: RunState, rng: Rng, landing: Landing, events: GameEvent[]): void {
  const w = state.wanderers.find((other) => other.tile === landing.tile);
  if (!w) return;
  // Crit and molten stack by adding: x3 with both, not x4.
  const mult = 1 + (landing.crit ? 1 : 0) + (landing.molten ? 1 : 0);
  if (w.id === 'mossbell') openStall(content, state, rng, w, landing, mult, events);
  else if (w.id === 'tollgnaw') beaten(content, state, w, mult, events);
  else caught(content, state, rng, w, landing, mult, events);
}

function drawGift(gifts: StallGiftDef[], rng: Rng): StallGiftDef | undefined {
  const total = gifts.reduce((sum, gift) => sum + gift.weight, 0);
  let roll = rng.next() * total;
  return gifts.find((gift) => (roll -= gift.weight) < 0) ?? gifts[gifts.length - 1];
}

function openStall(content: Content, state: RunState, rng: Rng, w: WandererState, landing: Landing, mult: number, events: GameEvent[]): void {
  const def = content.wanderers.mossbell;
  const discountPct = def.stall.discountPct + mod(content, state, 'shopDiscountPct');
  const count = def.stall.items + (landing.crit ? def.stall.critExtraItems : 0);
  const offers = drawShopOffers(content, state, rng, count, discountPct).map((offer) => ({ ...offer, stall: true as const }));
  state.shop.push(...offers);
  const drawn = drawGift(def.gifts, rng);
  const gift: StallGift = { kind: drawn?.kind ?? 'nudge', value: (drawn?.value ?? 0) * mult };
  w.visits++;
  events.push({ type: 'MossbellStallOpened', tile: w.tile, offers: structuredClone(offers), discountPct, gift, mult, crit: landing.crit, molten: landing.molten, visitsLeft: Math.max(0, def.maxVisits - w.visits) });
  if (gift.kind === 'heal_pct') applyInstant(content, state, { kind: 'heal_pct', value: gift.value }, 'effect', events);
  else if (gift.value > 0) {
    state.nudges += gift.value;
    events.push({ type: 'NudgesChanged', delta: gift.value, total: state.nudges });
  }
  events.push({ type: 'ShopOpened', offers: structuredClone(state.shop) });
  replan(content, state, rng, w, events);
}

function beaten(content: Content, state: RunState, w: WandererState, mult: number, events: GameEvent[]): void {
  const def = content.wanderers.tollgnaw;
  const sackGold = Math.round((w.sack * def.beatPayoutPct) / PERCENT);
  const bonusGold = def.beatBonusGold * mult;
  events.push({ type: 'TollgnawBeaten', tile: w.tile, sack: w.sack, sackGold, bonusGold, total: sackGold + bonusGold, mult });
  changeGold(content, state, sackGold + bonusGold, 'wanderer', events, false);
  w.sack = 0;
  leaveBoard(state, w, 'beaten', events);
}

function caught(content: Content, state: RunState, rng: Rng, w: WandererState, landing: Landing, mult: number, events: GameEvent[]): void {
  const def = content.wanderers.glimmerhare;
  const picks = 1 + (landing.crit ? def.critExtraPicks : 0) + (landing.molten ? 1 : 0);
  const options = offerHareGifts(content, state, rng, picks);
  events.push({ type: 'GlimmerhareCaught', tile: w.tile, options, picks: state.giftPicks, mult });
  leaveBoard(state, w, 'caught', events);
}

import type { Content } from '../data/content';
import { RARITIES, type Rarity } from '../data/gameSchema';
import { gainCharm } from './charms';
import { changeGold } from './instant';
import { mod } from './mods';
import type { Rng } from './rng';
import type { GameEvent, RunState } from './types';

/** Charm ids an offer may still show: not gated by the Bone Chip tree, not held (unless stackable). */
export function offerableCharms(content: Content, state: RunState): string[] {
  const locked = state.chip.locked.charms;
  return Object.values(content.charms)
    .filter((charm) => !locked.includes(charm.id))
    .filter((charm) => charm.stackable || !state.charms.includes(charm.id))
    .map((charm) => charm.id);
}

/** Rarity weights for an offer made on the current lap. */
export function charmWeights(content: Content, lap: number): Record<Rarity, number> {
  const rows = content.charmOffer.rarityWeights.filter((row) => row.fromLap <= lap);
  const row = rows[rows.length - 1] ?? content.charmOffer.rarityWeights[0];
  return row ? row.weights : Object.fromEntries(RARITIES.map((r) => [r, 1])) as Record<Rarity, number>;
}

/**
 * Draws up to offerCount different charms: a rarity by the lap's weights (among rarities that still have a
 * charm to show), then a charm of that rarity. Every pick is one or two rng draws, so offers replay exactly.
 */
export function drawCharmOffer(content: Content, state: RunState, rng: Rng, extra = 0): string[] {
  const count = content.charmOffer.offerCount + extra;
  const left = offerableCharms(content, state);
  const weights = charmWeights(content, state.lap);
  const out: string[] = [];
  while (out.length < count && left.length > 0) {
    const rarityOf = (id: string): Rarity => content.charms[id]?.rarity ?? 'common';
    const present = RARITIES.filter((rarity) => left.some((id) => rarityOf(id) === rarity));
    const weighted = present.filter((rarity) => weights[rarity] > 0);
    // Nothing weighted left (late picks emptied the likely tiers): any remaining charm may come up.
    const tiers = weighted.length > 0 ? weighted : present;
    const total = tiers.reduce((sum, rarity) => sum + (weighted.length > 0 ? weights[rarity] : 1), 0);
    let point = rng.next() * total;
    let rarity = tiers[tiers.length - 1] ?? 'common';
    for (const tier of tiers) {
      point -= weighted.length > 0 ? weights[tier] : 1;
      if (point < 0) {
        rarity = tier;
        break;
      }
    }
    const pool = left.filter((id) => rarityOf(id) === rarity);
    const pick = pool[rng.int(0, pool.length - 1)];
    if (pick === undefined) break;
    out.push(pick);
    left.splice(left.indexOf(pick), 1);
  }
  return out;
}

/** Opens a charm offer (phase 'charm'; `extra` more cards than usual) unless the cap is reached (every copy counts) or nothing is left to offer. */
export function offerCharm(content: Content, state: RunState, rng: Rng, events: GameEvent[], extra = 0): void {
  if (state.charms.length >= content.charmOffer.max) return;
  // extraChoices (Bone Chip tree) widens every offer; `extra` is a one-off on top (the run-start loadout).
  const options = drawCharmOffer(content, state, rng, extra + mod(content, state, 'extraChoices'));
  if (options.length === 0) return;
  state.charmOffer = options;
  state.phase = 'charm';
  events.push({ type: 'CharmOffered', options: [...options] });
}

/** Whether the gate just won (on `wonLap`) is followed by a charm offer; `laps` is the run level's list (difficulty.charmLaps). */
export function offersAfterGate(content: Content, wonLap: number, laps: number[] = content.charmOffer.afterGateLaps): boolean {
  return laps.includes(wonLap);
}

/** After a pick or a skip: on to the camp drawn at the same gate, if any, else back to rolling. */
function closeOffer(state: RunState): void {
  state.charmOffer = [];
  state.phase = state.rewardOptions.length > 0 ? 'reward' : 'roll';
}

export function chooseCharm(content: Content, state: RunState, index: number, events: GameEvent[]): void {
  const charmId = state.charmOffer[index];
  if (charmId === undefined) throw new Error('no such charm on offer');
  gainCharm(content, state, charmId, events);
  closeOffer(state);
}

export function skipCharm(content: Content, state: RunState, events: GameEvent[]): void {
  const gold = content.charmOffer.skipGold;
  events.push({ type: 'CharmSkipped', gold });
  changeGold(content, state, gold, 'effect', events, false);
  closeOffer(state);
}

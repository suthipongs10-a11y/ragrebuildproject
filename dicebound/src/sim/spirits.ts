import type { Content } from '../data/content';
import type { SpiritDef } from '../data/spiritSchema';
import { createRng, createRngState, type Rng } from './rng';
import type { ClaimVia } from './roamerTypes';
import type { CompletedBy, SpiritId, SpiritState } from './spiritTypes';
import type { GameEvent, RunState } from './types';

/**
 * Fortune spirits: whether one follows a combo (chance, lap, pity, chasing), and their own random stream.
 * The blessings themselves are in blessings.ts, the combo payouts in fortuneCombo.ts.
 */

const PERCENT = 100;

/** Spirits play only when fortune_spirits.json switches them on. */
export const spiritsOn = (content: Content): boolean => content.spirits.enabled;

/** A fresh spirit state: its stream is seeded from the run seed and the data's salt, so it never touches the run's rng. */
export function freshSpirits(content: Content, seed: number): SpiritState {
  return { rng: createRngState((seed ^ content.spirits.streamSalt) >>> 0), pity: { triple: 0, straight: 0 }, pending: null };
}

/** The run's spirit state, made on first use (a run saved before spirits existed has none). */
export function spiritsOf(content: Content, state: RunState): SpiritState {
  state.spirits ??= freshSpirits(content, state.seed);
  return state.spirits;
}

/** Runs `fn` with the spirit stream and stores where the stream got to. */
export function withSpiritRng<T>(content: Content, state: RunState, fn: (rng: Rng) => T): T {
  const spirits = spiritsOf(content, state);
  const rng = createRng(spirits.rng);
  const out = fn(rng);
  spirits.rng = rng.getState();
  return out;
}

/** 0-based lap band (fortune_spirits.json bandFromLaps): the last band whose first lap is reached. */
export function bandOf(content: Content, lap: number): number {
  let band = 0;
  content.spirits.bandFromLaps.forEach((from, i) => {
    if (lap >= from) band = i;
  });
  return band;
}

/** The entry of a per-band list for `lap` (the last entry when the list is short). */
export function byBand<T>(content: Content, lap: number, list: readonly T[]): T {
  const value = list[Math.min(bandOf(content, lap), list.length - 1)];
  if (value === undefined) throw new Error('empty band list');
  return value;
}

/** How the move's last die was made, as the chasing rule reads it (a paid reroll is a reroll; a warp never makes a combo). */
export function completedBy(via: ClaimVia): CompletedBy {
  if (via === 'reroll' || via === 'paidReroll') return 'reroll';
  if (via === 'nudge' || via === 'force') return via;
  return 'roll';
}

export function spiritDef(content: Content, id: SpiritId): SpiritDef {
  const { triple, straight, jackpotSpirit } = content.spirits;
  return id === triple.id ? triple : id === straight.id ? straight : jackpotSpirit;
}

/** Every term of a spirit's chance: min(cap, base + perLap x (lap - 1) + pity) x the chasing multiplier, in percent. */
export interface SpiritChance {
  basePct: number;
  lapPct: number;
  pityBefore: number;
  capPct: number;
  mult: number;
  finalChance: number;
}

export function spiritChance(content: Content, combo: 'triple' | 'straight', lap: number, pity: number, by: CompletedBy): SpiritChance {
  const { basePct, perLapPct, capPct } = content.spirits[combo].chance;
  const lapPct = perLapPct * (lap - 1);
  const mult = content.spirits.chasing[by].chanceMult;
  return { basePct, lapPct, pityBefore: pity, capPct, mult, finalChance: Math.min(capPct, basePct + lapPct + pity) * mult };
}

/** A spirit arrives: its offer waits until the landing (and any hare's gifts) is done. */
function arrive(content: Content, state: RunState, id: SpiritId, events: GameEvent[]): void {
  spiritsOf(content, state).pending = id;
  events.push({ type: 'SpiritArrived', spiritId: id, lineKey: spiritDef(content, id).lineKey, lap: state.lap });
}

/**
 * Rolls for the spirit of a triple or a straight (one draw from the spirit stream). A spirit resets its pity;
 * a miss adds the spirit's pity, scaled by how the last die was made. Returns whether the spirit came.
 */
export function checkSpirit(content: Content, state: RunState, combo: 'triple' | 'straight', by: CompletedBy, events: GameEvent[]): boolean {
  const spirits = spiritsOf(content, state);
  const def = content.spirits[combo];
  const chance = spiritChance(content, combo, state.lap, spirits.pity[combo], by);
  const roll = withSpiritRng(content, state, (rng) => rng.next() * PERCENT);
  const appeared = roll < chance.finalChance;
  const pityAfter = appeared ? 0 : chance.pityBefore + def.chance.pityPct * content.spirits.chasing[by].pityMult;
  spirits.pity[combo] = pityAfter;
  const spiritId = def.id;
  events.push({ type: 'SpiritCheck', spiritId, completedBy: by, ...chance, roll, appeared, pityAfter });
  if (appeared) arrive(content, state, spiritId, events);
  return appeared;
}

/** A natural 6-6-6 always brings the jackpot spirit (no roll, no pity). */
export function arriveJackpotSpirit(content: Content, state: RunState, by: CompletedBy, events: GameEvent[]): void {
  const spiritId = content.spirits.jackpotSpirit.id;
  events.push({ type: 'SpiritCheck', spiritId, completedBy: by, basePct: PERCENT, lapPct: 0, pityBefore: 0, capPct: PERCENT, mult: 1, finalChance: PERCENT, roll: null, appeared: true, pityAfter: 0 });
  arrive(content, state, spiritId, events);
}

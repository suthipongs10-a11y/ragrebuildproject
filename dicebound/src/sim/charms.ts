import type { CharmFilter, CharmGift, CharmHook } from '../data/charmSchema';
import type { Content } from '../data/content';
import { chargeUnit } from './charge';
import { distinctCharms, hasRule } from './charmRules';
import { applyInstant } from './instant';
import { gainItem } from './inventory';
import { liftRarity, rarityForRoll, rollItem } from './items';
import { maxHearts, nudgesPerLap, rerollsPerLap } from './mods';
import type { Rng } from './rng';
import { pickClass, raisableClasses, raiseSkill } from './skillLevels';
import { addXp, keepHpShare } from './team';
import type { Combo, GameEvent, RunState } from './types';

/** What a hook knows about the moment it fires; a filter is checked against it. */
export interface HookContext {
  /** The die value moved with (null for a warp, which matches no value filter). */
  value?: number | null;
  combo?: Combo;
  tileType?: string;
  revisit?: boolean;
}

const EVEN = 2;

function matches(when: CharmFilter | undefined, ctx: HookContext): boolean {
  if (!when) return true;
  const value = ctx.value ?? null;
  if (when.values && (value === null || !when.values.includes(value))) return false;
  if (when.parity && (value === null || (value % EVEN === 0) !== (when.parity === 'even'))) return false;
  if (when.combos && (!ctx.combo || !when.combos.includes(ctx.combo))) return false;
  if (when.tileTypes && (!ctx.tileType || !(when.tileTypes as readonly string[]).includes(ctx.tileType))) return false;
  if (when.revisit !== undefined && ctx.revisit !== when.revisit) return false;
  return true;
}

const effectKey = (charmId: string, index: number): string => `${charmId}.${index}`;

function giveGift(content: Content, state: RunState, rng: Rng, gift: CharmGift, events: GameEvent[]): void {
  switch (gift.kind) {
    case 'instant':
      applyInstant(content, state, gift.instant, 'effect', events);
      return;
    case 'xp_weakest': {
      const maxTier = content.rules.unitXpForTier.length;
      const unit = state.team.filter((u) => u.hp > 0 && u.tier < maxTier).sort((a, b) => a.xp - b.xp || a.uid - b.uid)[0];
      if (unit) addXp(content, state, unit, gift.value, events);
      return;
    }
    case 'team_charge':
      for (const unit of state.team) chargeUnit(content, unit, gift.value, events);
      return;
    case 'item': {
      const rarity = liftRarity(rarityForRoll(content, gift.stars, rng.next()), gift.steps);
      gainItem(content, state, rollItem(content, state, rng, rarity), 'charm', events);
      return;
    }
    case 'skill_level':
      for (let i = 0; i < gift.value; i++) {
        const unitId = pickClass(rng, raisableClasses(content, state));
        if (unitId) raiseSkill(content, state, unitId, 'charm', events);
      }
      return;
    case 'nudge':
      state.nudges += gift.value;
      events.push({ type: 'NudgesChanged', delta: gift.value, total: state.nudges });
      return;
  }
}

/**
 * The one entry point for charm triggers: every held charm with a trigger on `hook` whose filter
 * matches fires (counting towards `every`, within `perLap`), flashes, and gives its gifts.
 */
export function fireCharms(content: Content, state: RunState, rng: Rng, hook: CharmHook, ctx: HookContext, events: GameEvent[]): void {
  for (const charm of distinctCharms(content, state)) {
    charm.effects.forEach((effect, index) => {
      if (effect.kind !== 'trigger' || effect.on !== hook || !matches(effect.when, ctx)) return;
      const key = effectKey(charm.id, index);
      const lapKey = `${key}.lap`;
      if (effect.perLap !== undefined && (state.charmCounters[lapKey] ?? 0) >= effect.perLap) return;
      if (effect.every !== undefined) {
        const count = (state.charmCounters[`${key}.n`] ?? 0) + 1;
        const done = count >= effect.every;
        state.charmCounters[`${key}.n`] = done ? 0 : count;
        if (!done) return;
      }
      if (effect.perLap !== undefined) state.charmCounters[lapKey] = (state.charmCounters[lapKey] ?? 0) + 1;
      events.push(effect.every === undefined ? { type: 'CharmTriggered', charmId: charm.id, hook } : { type: 'CharmTriggered', charmId: charm.id, hook, count: effect.every, every: effect.every });
      for (const gift of effect.gives) giveGift(content, state, rng, gift, events);
    });
  }
}

/** Progress of a counting charm (its first `every` trigger), for the UI: null when it does not count. */
export function charmProgress(content: Content, state: RunState, charmId: string): { count: number; every: number } | null {
  const charm = content.charms[charmId];
  if (!charm) return null;
  const index = charm.effects.findIndex((effect) => effect.kind === 'trigger' && effect.every !== undefined);
  const effect = charm.effects[index];
  if (!effect || effect.kind !== 'trigger' || effect.every === undefined) return null;
  return { count: state.charmCounters[`${effectKey(charmId, index)}.n`] ?? 0, every: effect.every };
}

const VISIT_PREFIX = 'visit.';

/** Whether the pawn already landed on `index` this lap. */
export function visitedThisLap(state: RunState, index: number): boolean {
  return (state.charmCounters[`${VISIT_PREFIX}${index}`] ?? 0) > 0;
}

export function markVisit(state: RunState, index: number): void {
  state.charmCounters[`${VISIT_PREFIX}${index}`] = 1;
}

/** A new lap: per-lap counters and visits clear, nudges refill (or pile up under nudge_carry), then lapStart triggers fire. */
export function startLapCharms(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  for (const key of Object.keys(state.charmCounters)) if (key.endsWith('.lap') || key.startsWith(VISIT_PREFIX)) delete state.charmCounters[key];
  const fresh = nudgesPerLap(content, state);
  state.nudges = hasRule(content, state, 'nudge_carry') ? state.nudges + fresh : fresh;
  fireCharms(content, state, rng, 'lapStart', {}, events);
}

/**
 * Takes a charm. Offers come as a lap begins, so per-lap numbers it changes (rerolls, nudges) apply to this
 * lap at once, and a heart change applies to the hearts in hand.
 */
export function gainCharm(content: Content, state: RunState, charmId: string, events: GameEvent[]): void {
  if (!content.charms[charmId]) return;
  const before = { rerolls: rerollsPerLap(content, state), nudges: nudgesPerLap(content, state), hearts: maxHearts(content, state) };
  keepHpShare(content, state, () => state.charms.push(charmId));
  events.push({ type: 'CharmGained', charmId });
  const rerolls = rerollsPerLap(content, state) - before.rerolls;
  if (rerolls !== 0) {
    const total = Math.max(0, state.rerollsLeft + rerolls);
    events.push({ type: 'RerollsChanged', delta: total - state.rerollsLeft, total });
    state.rerollsLeft = total;
  }
  const nudges = nudgesPerLap(content, state) - before.nudges;
  if (nudges !== 0) {
    const total = Math.max(0, state.nudges + nudges);
    events.push({ type: 'NudgesChanged', delta: total - state.nudges, total });
    state.nudges = total;
  }
  const hearts = maxHearts(content, state) - before.hearts;
  if (hearts !== 0) state.hearts = Math.max(1, Math.min(maxHearts(content, state), state.hearts + hearts));
}

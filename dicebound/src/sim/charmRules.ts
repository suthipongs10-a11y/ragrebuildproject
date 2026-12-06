import type { CharmDef, CharmRule } from '../data/charmSchema';
import type { Content } from '../data/content';
import type { GameEvent, RunState } from './types';

/**
 * Read-only questions about the charms a run holds. The hook points in the sim ask these (and charms.ts
 * acts on triggers), so no charm id is ever named in game code.
 */

/** The defs of the charms held, one entry per copy (a stackable charm counts each time). */
export function heldCharms(content: Content, state: RunState): CharmDef[] {
  return (state.charms ?? []).flatMap((id) => {
    const def = content.charms[id];
    return def ? [def] : [];
  });
}

/** Distinct held charms, in pick order: triggers and rules act once per charm, not per copy. */
export function distinctCharms(content: Content, state: RunState): CharmDef[] {
  return [...new Set(state.charms ?? [])].flatMap((id) => {
    const def = content.charms[id];
    return def ? [def] : [];
  });
}

export interface ActiveRule {
  charmId: string;
  /** The rule's number (0 for a rule without one). */
  value: number;
  /** Counter key of its per-lap uses, when it has a per-lap limit. */
  lapKey: string | null;
}

const ruleLapKey = (charmId: string, rule: CharmRule): string => `${charmId}.rule.${rule}.lap`;

/** Every held charm bending `rule` that still has a use left this lap. */
export function activeRules(content: Content, state: RunState, rule: CharmRule): ActiveRule[] {
  const out: ActiveRule[] = [];
  for (const charm of distinctCharms(content, state)) {
    for (const effect of charm.effects) {
      if (effect.kind !== 'rule' || effect.rule !== rule) continue;
      const lapKey = effect.perLap === undefined ? null : ruleLapKey(charm.id, rule);
      if (lapKey !== null && (state.charmCounters[lapKey] ?? 0) >= (effect.perLap ?? 0)) continue;
      out.push({ charmId: charm.id, value: effect.value ?? 0, lapKey });
    }
  }
  return out;
}

/** Whether any charm bends `rule` right now. Pure: use it in previews. */
export function hasRule(content: Content, state: RunState, rule: CharmRule): boolean {
  return activeRules(content, state, rule).length > 0;
}

/** The summed number of `rule` over every charm that bends it (0 = none). */
export function ruleValue(content: Content, state: RunState, rule: CharmRule): number {
  return activeRules(content, state, rule).reduce((sum, active) => sum + active.value, 0);
}

/**
 * Spends one use of `rule` (an unlimited charm before a limited one) and flashes the charm.
 * Returns false when no charm bends it.
 */
export function useRule(content: Content, state: RunState, rule: CharmRule, events: GameEvent[]): boolean {
  const all = activeRules(content, state, rule);
  const active = all.find((a) => a.lapKey === null) ?? all[0];
  if (!active) return false;
  if (active.lapKey !== null) state.charmCounters[active.lapKey] = (state.charmCounters[active.lapKey] ?? 0) + 1;
  events.push({ type: 'CharmTriggered', charmId: active.charmId, hook: rule });
  return true;
}

/** Flashes every charm bending `rule` (for rules that are simply on, with no uses to count). */
export function flashRule(content: Content, state: RunState, rule: CharmRule, events: GameEvent[]): void {
  for (const active of activeRules(content, state, rule)) events.push({ type: 'CharmTriggered', charmId: active.charmId, hook: rule });
}

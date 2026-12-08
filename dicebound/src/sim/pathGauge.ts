import type { Content } from '../data/content';
import type { GaugeTrigger } from '../data/pathSchema';
import type { SkillEffect } from '../data/gameSchema';
import { PLAIN_CAST, type CastMods } from './pathEffects';
import { hasTier, heroPath } from './paths';
import type { GaugeReason } from './pathTypes';
import type { GameEvent, RunState, UnitState } from './types';

/**
 * The ultimate gauge (paths.json `gauge`): pips per hero, kept in the run (it carries from fight to fight, a fallen
 * hero keeps its pips) and emptied only when the ultimate fires. It fills only once the ultimate tier is unlocked.
 * Also what a path skill cast does around its effects (dice-synergy cast mods, the cast pip).
 */

const PERCENT = 100;

export const gaugeOf = (state: RunState, uid: number): number => state.ultGauge?.[String(uid)] ?? 0;

export const gaugeFull = (content: Content, state: RunState, uid: number): boolean => gaugeOf(state, uid) >= content.paths.gauge.max;

function setGauge(content: Content, state: RunState, unit: UnitState, pathId: string, value: number, reason: GaugeReason, events: GameEvent[]): void {
  const before = gaugeOf(state, unit.uid);
  if (value === before) return;
  (state.ultGauge ??= {})[String(unit.uid)] = value;
  events.push({ type: 'UltGaugeChanged', uid: unit.uid, pathId, gauge: value, max: content.paths.gauge.max, delta: value - before, reason });
}

/** Adds pips to a hero whose class walks a path with its ultimate unlocked (never past the top). */
export function gainGauge(content: Content, state: RunState, unit: UnitState, amount: number, reason: GaugeReason, events: GameEvent[]): void {
  const path = heroPath(content, state, unit);
  if (!path || amount <= 0 || !hasTier(content, state, unit, 'ultimate')) return;
  setGauge(content, state, unit, path.id, Math.min(content.paths.gauge.max, gaugeOf(state, unit.uid) + amount), reason, events);
}

/** The ultimate went off: the gauge starts over. */
export function emptyGauge(content: Content, state: RunState, unit: UnitState, pathId: string, events: GameEvent[]): void {
  setGauge(content, state, unit, pathId, 0, 'fired', events);
}

/** The path's own +1 (paths.json `trigger`): only the hero whose path names `kind` gains it. */
export function pathTrigger(content: Content, state: RunState, uid: number, kind: GaugeTrigger, events: GameEvent[]): void {
  const unit = state.team.find((u) => u.uid === uid);
  if (!unit || heroPath(content, state, unit)?.trigger !== kind) return;
  gainGauge(content, state, unit, content.paths.gauge.trigger, 'trigger', events);
}

/**
 * What the first path skill of a fight gets from a primed echo (fires again at `echo`% damage) or sun (cast mods).
 * A cast carrying the fated_first add-on (`effects`) makes its first hit a Fated Strike.
 */
export function pathCastMods(content: Content, state: RunState, caster: UnitState, events: GameEvent[], effects: SkillEffect[] = []): { cast: CastMods; echo: number | null } {
  const field = state.pathField;
  const path = field && caster.pathSkill !== undefined ? heroPath(content, state, caster) : undefined;
  if (!field || !path) return { cast: PLAIN_CAST, echo: null };
  if (field.action?.uid === caster.uid && effects.some((e) => e.kind === 'fated_first')) field.action.sureFate = true;
  const syn = path.synergy;
  const take = (list: number[]): boolean => {
    const at = list.indexOf(caster.uid);
    if (at < 0) return false;
    list.splice(at, 1);
    return true;
  };
  if (syn.kind === 'echo' && take(field.echo)) {
    events.push({ type: 'PathSynergy', pathId: path.id, synergyId: syn.id, stage: 'fired', value: syn.damagePct, uids: [caster.uid] });
    return { cast: PLAIN_CAST, echo: syn.damagePct };
  }
  if (syn.kind === 'sun' && take(field.sun)) {
    events.push({ type: 'PathSynergy', pathId: path.id, synergyId: syn.id, stage: 'fired', value: syn.damagePct, uids: [caster.uid] });
    return { cast: { damageScale: 1 + syn.damagePct / PERCENT, brandExtra: syn.brandRounds }, echo: null };
  }
  return { cast: PLAIN_CAST, echo: null };
}

/** A path skill was cast: its hero gains its pip. */
export function pathAfterCast(content: Content, state: RunState, caster: UnitState, events: GameEvent[]): void {
  if (caster.pathSkill === undefined) return;
  gainGauge(content, state, caster, content.paths.gauge.perCast, 'cast', events);
  // Tailwind: the first path cast of the fight pays extra pips.
  const tail = state.pathField?.kwa.tailwind;
  const at = tail ? tail.indexOf(caster.uid) : -1;
  const syn = heroPath(content, state, caster)?.synergy;
  if (!tail || at < 0 || syn?.kind !== 'tailwind') return;
  tail.splice(at, 1);
  gainGauge(content, state, caster, syn.pips, 'synergy', events);
}

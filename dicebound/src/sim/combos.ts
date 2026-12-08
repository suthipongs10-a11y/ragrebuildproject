import type { Content } from '../data/content';
import { hasRule, useRule } from './charmRules';
import { fireCharms } from './charms';
import { changeGold } from './instant';
import { mod, scaled } from './mods';
import type { Rng } from './rng';
import { pickClass, raisableClasses, raiseSkill } from './skillLevels';
import { maxHp } from './team';
import type { Combo, GameEvent, RunState } from './types';
import { payFortuneCombo, type ComboPayouts } from './fortuneCombo';
import type { ClaimVia } from './roamerTypes';
import { completedBy, spiritsOn } from './spirits';

/** A pair is two equal values by definition; only the longer patterns take their length from the data. */
const PAIR_SIZE = 2;

/** The history as it would be after moving with `value`, trimmed to what the rules remember. */
function withMove(content: Content, state: RunState, value: number): number[] {
  return [...state.rollHistory, value].slice(-content.rules.rollCombos.history);
}

const allEqual = (values: number[]): boolean => values.every((v) => v === values[0]);
const stepsBy = (values: number[], step: number): boolean => values.every((v, i) => i === 0 || v - (values[i - 1] ?? v) === step);

/** The values a combo is made of (its tail of the history). */
function comboValues(content: Content, history: number[], combo: Combo): number[] {
  return history.slice(combo === 'pair' ? -PAIR_SIZE : -content.rules.rollCombos.history);
}

/**
 * The combo moving now with die value `value` would fire, strongest first, or null.
 * `value` is the current roll or a force-die face; pass null for a warp, which never counts.
 * The move itself uses this, so a preview never lies.
 */
export function comboPreview(content: Content, state: RunState, value: number | null): Combo | null {
  const natural = naturalCombo(content, state, value);
  // A charm may ring a pair as a triple (while it has a use left this lap).
  return natural === 'pair' && hasRule(content, state, 'pair_as_triple') ? 'triple' : natural;
}

/** The combo the dice themselves make, before any charm bends it. */
function naturalCombo(content: Content, state: RunState, value: number | null): Combo | null {
  if (value === null) return null;
  const history = withMove(content, state, value);
  if (history.length >= content.rules.rollCombos.history) {
    if (allEqual(history)) return 'triple';
    if (stepsBy(history, 1) || stepsBy(history, -1)) return 'straight';
  }
  const tail = history.slice(-PAIR_SIZE);
  return tail.length === PAIR_SIZE && allEqual(tail) ? 'pair' : null;
}

/**
 * Records a move with `value` (null = a warp, which leaves the history alone), fires the combo it
 * completes and returns it. Triple and straight pay out here; a pair is left for the tile to apply.
 * A triple also raises the skill of a class on the team, picked with the run's rng. With fortune spirits on
 * (fortune_spirits.json) the payouts go through fortuneCombo.ts; `via` says how the move's die was made.
 */
export function resolveCombo(content: Content, state: RunState, value: number | null, events: GameEvent[], rng: Rng, via: ClaimVia = 'roll'): Combo | null {
  if (value === null) return null;
  const natural = naturalCombo(content, state, value);
  const combo = comboPreview(content, state, value);
  if (combo !== natural) useRule(content, state, 'pair_as_triple', events);
  const history = withMove(content, state, value);
  // A pair stays in the history so it can still grow into a triple; the bigger combos spend it.
  state.rollHistory = combo === 'triple' || combo === 'straight' ? [] : history;
  if (!combo) return null;
  // The values shown are the ones the dice made (a charmed pair shows its two).
  const values = comboValues(content, history, natural ?? combo);
  events.push({ type: 'RollCombo', kind: combo, values });
  const pay = payouts(content, state);
  if (spiritsOn(content)) payFortuneCombo(content, state, rng, { combo, charmed: combo !== natural, values, by: completedBy(via) }, pay, events);
  else {
    if (combo === 'triple') {
      pay.tripleGold(events);
      const unitId = pickClass(rng, raisableClasses(content, state));
      if (unitId) raiseSkill(content, state, unitId, 'triple', events);
    }
    if (combo === 'straight') pay.straightShield(events);
  }
  fireCharms(content, state, rng, 'combo', { combo, value }, events);
  return combo;
}

/** The triple's gold and the straight's team shield, the same with spirits on or off. */
function payouts(content: Content, state: RunState): ComboPayouts {
  const rules = content.rules.rollCombos;
  return {
    tripleGold: (events) => changeGold(content, state, rules.tripleGold, 'tile', events),
    straightShield: (events) => {
      const amounts: Array<{ uid: number; amount: number }> = [];
      for (const unit of state.team) {
        if (unit.hp <= 0) continue;
        const amount = Math.round(scaled(maxHp(content, state, unit) * rules.straightShieldShare, mod(content, state, 'straightShieldPct')));
        unit.shield += amount;
        amounts.push({ uid: unit.uid, amount });
      }
      events.push({ type: 'TeamShielded', amounts });
    },
  };
}

/** What a combo multiplies the landed tile's gifts by. */
export function comboTileBoost(content: Content, combo: Combo | null): number {
  return combo === 'pair' ? content.rules.rollCombos.pairMultiplier : 1;
}

import type { Content } from '../data/content';
import { changeGold } from './instant';
import { mod, scaled } from './mods';
import type { Rng } from './rng';
import { pickClass, raisableClasses, raiseSkill } from './skillLevels';
import { arriveJackpotSpirit, byBand, checkSpirit } from './spirits';
import type { ComboKind, CompletedBy } from './spiritTypes';
import type { Combo, GameEvent, RunState } from './types';

const PERCENT = 100;

/** A combo the move made, as combos.ts worked it out. */
export interface ComboMade {
  combo: Combo;
  /** A charm rang a pair as a triple: full triple payout, no spirit, pity untouched. */
  charmed: boolean;
  /** The values the dice made (a charmed pair shows its two). */
  values: number[];
  by: CompletedBy;
}

/** Shared payouts both paths use (combos.ts): the triple's gold and the straight's shield. */
export interface ComboPayouts {
  tripleGold: (events: GameEvent[]) => void;
  straightShield: (events: GameEvent[]) => void;
}

/** A 6-6-6 made by the dice themselves (a charmed pair never counts). */
function isJackpot(content: Content, made: ComboMade): boolean {
  return made.combo === 'triple' && !made.charmed && made.values.every((v) => v === content.spirits.jackpot.face);
}

/** Pays the lap band's share of the pot (cut for a forced jackpot); the rest stays on the table. */
function payJackpot(content: Content, state: RunState, forced: boolean, events: GameEvent[]): void {
  const rules = content.spirits.jackpot;
  const share = byBand(content, state.lap, rules.potSharePct) * (forced ? rules.forcedShareMult : 1);
  const potBefore = state.jackpot;
  const amount = Math.round((potBefore * share) / PERCENT);
  state.jackpot = potBefore - amount;
  events.push({ type: 'JackpotPaid', amount, share, potBefore, potAfter: state.jackpot, forced });
  // Like the gamble tile's pot: untouched by gold bonuses.
  changeGold(content, state, amount, 'jackpot', events, false);
  events.push({ type: 'JackpotChanged', total: state.jackpot });
}

const direction = (made: ComboMade): 'up' | 'down' | null => {
  if (made.combo !== 'straight') return null;
  return (made.values[made.values.length - 1] ?? 0) > (made.values[0] ?? 0) ? 'up' : 'down';
};

/**
 * Pays a triple or a straight with fortune spirits on: the fanfare cue, the triple's gold, a 6-6-6's pot share,
 * the straight's shield, then the spirit check. A triple's random skill level only comes when no spirit does.
 */
export function payFortuneCombo(content: Content, state: RunState, rng: Rng, made: ComboMade, pay: ComboPayouts, events: GameEvent[]): void {
  const jackpot = isJackpot(content, made);
  const natural = jackpot && content.spirits.jackpot.naturalBy.includes(made.by);
  const kind: ComboKind = jackpot ? 'jackpot' : made.combo;
  events.push({ type: 'ComboFanfare', kind, intensity: content.spirits.fanfare[kind], lap: state.lap });
  const goldBefore = state.gold;
  if (made.combo === 'triple') pay.tripleGold(events);
  const gold = state.gold - goldBefore;
  if (jackpot) payJackpot(content, state, !natural, events);
  if (made.combo === 'straight') pay.straightShield(events);
  let spirit = false;
  if (natural) {
    arriveJackpotSpirit(content, state, made.by, events);
    spirit = true;
  } else if (!made.charmed && made.combo !== 'pair') spirit = checkSpirit(content, state, made.combo, made.by, events);
  let skillClass: string | null = null;
  if (made.combo === 'triple' && !spirit) {
    skillClass = pickClass(rng, raisableClasses(content, state));
    if (skillClass) raiseSkill(content, state, skillClass, 'triple', events);
  }
  events.push({
    type: 'ComboResolved',
    kind,
    dice: [...made.values],
    direction: direction(made),
    completedBy: made.by,
    charmed: made.charmed,
    gold,
    shieldPct: made.combo === 'straight' ? scaled(content.rules.rollCombos.straightShieldShare * PERCENT, mod(content, state, 'straightShieldPct')) : null,
    skillClass,
  });
}

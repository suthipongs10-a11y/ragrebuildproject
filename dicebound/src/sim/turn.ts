import type { Content } from '../data/content';
import { playRound } from './battle';
import { applyTile, placeHazards, upgradeCost } from './board';
import { resolveCombo } from './combos';
import { gateDrop, waveDrop } from './drops';
import { bossRelic, offerReward } from './extras';
import { applyInstant, changeGold } from './instant';
import { critMultiplier, flag, mod, rerollsPerLap } from './mods';
import type { Rng } from './rng';
import { freshTurn } from './run';
import { drawOmen } from './rarity';
import { reviveTeam } from './team';
import { clearField, fieldHelpers, helpersLeave } from './helperField';
import { clearFamiliars, fieldFamiliars } from './familiarField';
import { offerCharm, offersAfterGate } from './charmOffer';
import { charmLaps, runLaps, runReward } from './difficulty';
import { flashRule, ruleValue } from './charmRules';
import { fireCharms, startLapCharms } from './charms';
import type { GameEvent, Phase, RunState } from './types';
import { drawNextWave, lapDef, retryPct, spawnGate, spawnNextWave } from './waves';
import { moveSteps, startLapWind } from './wind';
import { countMoltenAtGate, startLapFrost } from './frostcrust';
import { drawTideOmen, walk } from './tide';
import { startLapTide, sweepTarget, tideAfterTurn } from './tideBoard';
import { roamersAfterTurn, roamersBeforeFight, roamersLanded, roamersPassed, roamersStartLap, type PawnMove } from './roamers';
import type { ClaimVia } from './roamerTypes';
import { openSpiritGift } from './gifts';
import { pathsFightEnd, pathsFightStart, primePathSynergies } from './pathField';
import { openPathChoice } from './paths';

const PERCENT = 100;

/** Sets the roll for this turn and fires the special face on that side of the die, if any. */
export function setRoll(content: Content, state: RunState, value: number, source: 'roll' | 'reroll' | 'forced' | 'warp', events: GameEvent[]): void {
  const { die } = content.rules;
  const natural = source === 'roll' || source === 'reroll';
  const faceId = natural ? (state.dieFaces[value - die.min] ?? null) : null;
  const face = faceId ? content.faces[faceId] : undefined;
  const turn = state.turnState;
  turn.roll = value;
  turn.face = face ? face.id : null;
  turn.warp = face?.effect.kind === 'warp';
  turn.crit = (natural || die.forcedDieCanCrit) && (value === die.critFace || face?.effect.kind === 'crit');
  turn.tileBoost = (turn.crit ? critMultiplier(content, state) : 1) * (face?.effect.kind === 'double_tile' ? 2 : 1);
  events.push({ type: 'DiceRolled', value, crit: turn.crit, source, face: turn.face });
  if (face?.effect.kind === 'instants') for (const instant of face.effect.instants) applyInstant(content, state, instant, 'effect', events);
}

export function rollDie(content: Content, state: RunState, rng: Rng, source: 'roll' | 'reroll', events: GameEvent[]): void {
  // A reroll starts the turn's modifiers over, so a discarded face leaves no buff behind.
  state.turnState = freshTurn();
  const { min, max } = content.rules.die;
  const natural = rng.int(min, max);
  const value = Math.min(max, natural + ruleValue(content, state, 'roll_shift'));
  if (value !== natural) flashRule(content, state, 'roll_shift', events);
  setRoll(content, state, value, source, events);
  drawOmen(state, rng);
  drawTideOmen(content, state, rng);
}

/** Ends the run and books its currency (RunReward follows RunEnded for every finished run). */
function endRun(content: Content, state: RunState, result: 'won' | 'lost', events: GameEvent[]): void {
  state.phase = 'ended';
  state.result = result;
  events.push({ type: 'RunEnded', result });
  events.push({ type: 'RunReward', ...runReward(content, state) });
}

/** Team wiped: lose a heart (unless a relic takes the blow), then end the run or stand everyone back up. */
function loseHeart(content: Content, state: RunState, events: GameEvent[]): void {
  events.push({ type: 'TeamWiped' });
  if (state.wipeShields > 0) {
    state.wipeShields--;
    events.push({ type: 'WipePrevented', shieldsLeft: state.wipeShields });
  } else {
    state.hearts--;
    events.push({ type: 'HeartLost', hearts: state.hearts });
  }
  if (state.hearts <= 0) endRun(content, state, 'lost', events);
  else reviveTeam(content, state, events);
}

/** One fight against the lap's guardian, from spawn to clean-up; true when the team won it. */
function gateBattle(content: Content, state: RunState, rng: Rng, events: GameEvent[]): boolean {
  spawnGate(content, state, events);
  fieldHelpers(content, state, events);
  fieldFamiliars(content, state, events);
  pathsFightStart(content, state, true, events);
  let won = false;
  for (let round = 1; round <= content.rules.gateMaxRounds; round++) {
    const outcome = playRound(content, state, round, events, rng);
    if (outcome === 'ongoing') continue;
    won = outcome === 'enemiesDead';
    break;
  }
  events.push({ type: 'GateFightEnded', won });
  if (!won) helpersLeave(state, events);
  clearField(state);
  clearFamiliars(state);
  pathsFightEnd(state, events);
  return won;
}

/** The fight at the gate runs to a result: this is the lap's exam. */
function fightGate(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  countMoltenAtGate(content, state);
  const kind = lapDef(content, state).gate.kind;
  const finalGate = state.lap >= runLaps(content, state).length;
  let won = gateBattle(content, state, rng, events);
  // The final gate has no lap after it to recover in, so each heart left buys another go at its guardian.
  while (!won) {
    loseHeart(content, state, events);
    if (state.phase === 'ended') {
      delete state.gateRetry;
      return;
    }
    if (!finalGate) break;
    state.gateRetry = (state.gateRetry ?? 0) + 1;
    events.push({ type: 'FinalGateRetry', hearts: state.hearts, retry: state.gateRetry, ...retryPct(content, state) });
    won = gateBattle(content, state, rng, events);
  }
  delete state.gateRetry;
  if (won) fireCharms(content, state, rng, 'gateWon', {}, events);
  if (won) applyInstant(content, state, { kind: 'force_die', value: content.rules.forceDicePerGateWon + mod(content, state, 'forceDicePerGate') }, 'effect', events);
  if (finalGate) {
    endRun(content, state, 'won', events);
    return;
  }
  // The guardian's treasure is rolled at the strength of the lap it guarded.
  if (won) gateDrop(content, state, rng, kind, events);
  if (won && kind === 'boss') bossRelic(content, state, rng, events);
  state.lap++;
  // Rerolls the purse paid on the move that passed the gate are kept: the claim would otherwise be wasted.
  state.rerollsLeft = rerollsPerLap(content, state) + (state.turnState.bountyRerolls ?? 0);
  state.paidRerolls = 0;
  events.push({ type: 'LapStarted', lap: state.lap });
  startLapWind(content, state, rng, events);
  startLapCharms(content, state, rng, events);
  placeHazards(content, state, rng, events);
  startLapFrost(content, state, rng, events);
  startLapTide(content, state, events);
  roamersStartLap(content, state, rng, true, events);
  const interest = flag(content, state, 'noInterest') ? 0 : Math.min(content.rules.lapInterestCap, Math.floor((state.gold * mod(content, state, 'lapInterestPct')) / PERCENT));
  changeGold(content, state, interest, 'interest', events, false);
  drawNextWave(content, state, rng);
  spawnNextWave(content, state, rng, events);
  if (won) offerReward(content, state, rng, events);
  // The charm is picked first; the camp drawn above waits for it (see charmOffer.closeOffer).
  if (won && offersAfterGate(content, state.lap - 1, charmLaps(content, state))) offerCharm(content, state, rng, events);
}

/** The auto-battle that closes every turn. */
function fightWave(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  fieldHelpers(content, state, events);
  fieldFamiliars(content, state, events);
  pathsFightStart(content, state, false, events);
  waveRounds(content, state, rng, events);
  clearField(state);
  clearFamiliars(state);
  pathsFightEnd(state, events);
}

function waveRounds(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  for (let round = 1; round <= content.rules.battleRoundsPerTurn; round++) {
    const outcome = playRound(content, state, round, events, rng);
    if (outcome === 'enemiesDead') {
      events.push({ type: 'WaveCleared' });
      waveDrop(content, state, rng, events);
      spawnNextWave(content, state, rng, events);
      return;
    }
    if (outcome === 'teamDead') {
      helpersLeave(state, events);
      loseHeart(content, state, events);
      return;
    }
  }
}

/** Fight, clean up the turn, and hand control back (to the next roll, or to a reward choice). */
export function finishTurn(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  state.phase = 'roll';
  roamersBeforeFight(content, state, rng, events);
  if (state.turnState.passedGate) fightGate(content, state, rng, events);
  else fightWave(content, state, rng, events);
  for (const unit of state.team) {
    unit.shield = 0;
    unit.taunt = 0;
  }
  state.shop = [];
  // The fights above may have ended the run; the assignment at the top hides that from the type checker.
  if ((state.phase as Phase) === 'ended') return;
  state.turnState = freshTurn();
  state.turn++;
  if (tideAfterTurn(content, state, events)) sweepPawn(content, state, rng, events);
  roamersAfterTurn(content, state, rng, events);
}

/** The flood came in under the pawn: it is carried ahead (see sweepTarget) and that tile resolves, with no fight after. */
function sweepPawn(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const to = sweepTarget(content, state);
  if (to === null) return;
  events.push({ type: 'PawnSwept', from: state.position, to });
  state.position = to;
  applyTile(content, state, rng, events, null, 'swept');
}

/** After the landing (and a hare's or a spirit's gifts): the bazaar if one opened, otherwise on to the upgrade or the fight. */
export function continueTurn(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  if (state.shop.length > 0) state.phase = 'shop';
  else afterTile(content, state, rng, events);
}

/** How the roll in effect was come by, when the move itself does not say (a plain move: rolled or rerolled). */
function rollVia(state: RunState): ClaimVia {
  const rerolled = state.turnState.rerolled;
  return rerolled === 'free' ? 'reroll' : rerolled === 'paid' ? 'paidReroll' : 'roll';
}

/** After the tile (and any shopping): offer the upgrade if it is affordable, otherwise fight. */
export function afterTile(content: Content, state: RunState, rng: Rng, events: GameEvent[]): void {
  const cost = upgradeCost(content, state);
  if (cost !== null && state.gold >= cost) state.phase = 'upgrade';
  else finishTurn(content, state, rng, events);
}

/**
 * Moves by the roll in effect (a nudge or force die has already set it) plus the wind. `counts` is false for a
 * warp, which neither makes nor breaks a roll combo. Combos and charms read the die value, not the steps walked.
 */
export function movePawn(content: Content, state: RunState, rng: Rng, events: GameEvent[], counts = true, via: ClaimVia = rollVia(state)): void {
  const roll = state.turnState.roll;
  if (roll === null) throw new Error('no roll to move with');
  const steps = moveSteps(content, state, roll);
  const from = state.position;
  // Over the tiles above water (a tide map's flood skips its shoals); elsewhere plain steps.
  const route = walk(content, state, from, steps);
  state.turnState.passedGate = route.passedGate;
  state.position = route.to;
  events.push({ type: 'PawnMoved', from, to: state.position, steps, passedGate: state.turnState.passedGate });
  const move: PawnMove = { route, roll, steps, via };
  roamersPassed(content, state, rng, move, events);
  fireCharms(content, state, rng, 'move', { value: counts ? roll : null }, events);
  const combo = resolveCombo(content, state, counts ? roll : null, events, rng, via);
  primePathSynergies(content, state, counts ? roll : null, combo, events);
  const molten = state.board[state.position]?.frost === 'molten';
  applyTile(content, state, rng, events, combo);
  roamersLanded(content, state, rng, move, molten, events);
  // A caught hare's gifts are picked first, then a spirit's blessings, then a path that came due (apply.ts goes on
  // with the turn after the last pick).
  if (state.phase !== 'gift' && !openSpiritGift(content, state, events) && !openPathChoice(content, state, 'continue', events)) continueTurn(content, state, rng, events);
}

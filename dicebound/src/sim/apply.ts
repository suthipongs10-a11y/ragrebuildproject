import type { Content } from '../data/content';
import { refreshSynergies, tileDef, upgradeTile } from './board';
import { buy, buyHeart, campPrices, canBuy, gainRelic, paidRerollCost, rerollReward } from './extras';
import { chooseCharm, skipCharm } from './charmOffer';
import { mod, rerollsBanned } from './mods';
import { changeGold } from './instant';
import { applyNudge, nudgeOptions } from './nudge';
import { applyManage, canManage, isManageAction, manageActions } from './manage';
import { createRng } from './rng';
import type { Action, GameEvent, RunState, StepResult } from './types';
import { afterTile, continueTurn, finishTurn, movePawn, rollDie, setRoll } from './turn';
import { bountyReach } from './bounty';
import { chooseGift, openSpiritGift } from './gifts';
import { choosePath, offeredPaths, openPathChoice, sweepPaths } from './paths';

export class IllegalActionError extends Error {}

/** Actions the player may take right now: the phase's own first, then equipment and skill management. Empty once the run has ended. */
export function legalActions(content: Content, state: RunState): Action[] {
  return [...phaseActions(content, state), ...manageActions(content, state)];
}

function phaseActions(content: Content, state: RunState): Action[] {
  const { die } = content.rules;
  const faces = Array.from({ length: die.max - die.min + 1 }, (_, i) => die.min + i);
  switch (state.phase) {
    case 'roll':
      return [{ type: 'roll' }];
    case 'decide': {
      const actions: Action[] = [{ type: 'move' }];
      // Free rerolls first; after that each one is bought, dearer every time.
      const canReroll = !rerollsBanned(content, state) && (state.rerollsLeft > 0 || state.gold >= paidRerollCost(content, state));
      if (canReroll) actions.push({ type: 'reroll' });
      for (const option of nudgeOptions(content, state)) actions.push({ type: 'nudge', dir: option.dir });
      if (state.turnState.warp) for (const face of faces) actions.push({ type: 'warp', face });
      else if (state.forceDice > 0) for (const face of faces) actions.push({ type: 'forceDie', face });
      return actions;
    }
    case 'shop':
      return [...state.shop.flatMap((_, index): Action[] => (canBuy(state, index) ? [{ type: 'buy', index }] : [])), { type: 'leaveShop' }];
    case 'upgrade':
      return [{ type: 'upgrade' }, { type: 'skipUpgrade' }];
    case 'reward': {
      const prices = campPrices(content, state);
      const actions: Action[] = state.gold >= prices.reward ? state.rewardOptions.map((_, index): Action => ({ type: 'chooseReward', index })) : [];
      if (prices.reroll !== null && state.gold >= prices.reroll) actions.push({ type: 'rerollReward' });
      if (prices.heart !== null && state.gold >= prices.heart) actions.push({ type: 'buyHeart' });
      // The first reward is free and must be taken; after that the camp can simply be left.
      if (state.rewardsTaken > 0) actions.push({ type: 'leaveCamp' });
      return actions;
    }
    case 'placeTile':
      // Any slot but a gate can be rebuilt.
      return state.board.flatMap((tile, index): Action[] => (tileDef(content, tile).type === 'gate' ? [] : [{ type: 'placeTile', index }]));
    case 'placeFace':
      return faces.map((face): Action => ({ type: 'placeFace', face }));
    case 'gift':
      return state.giftOffer.map((_, index): Action => ({ type: 'chooseReward', index }));
    case 'charm':
      return [...state.charmOffer.map((_, index): Action => ({ type: 'chooseReward', index })), { type: 'skipCharm' }];
    case 'path':
      return offeredPaths(content, state).map((pathId): Action => ({ type: 'choosePath', pathId }));
    case 'ended':
      return [];
  }
}

/** Back to the camp while it still has something to sell, otherwise on with the run. */
function afterReward(state: RunState): void {
  const more = state.rewardsTaken < 2 && state.rewardOptions.length > 0;
  state.phase = more ? 'reward' : 'roll';
  if (!more) state.rewardOptions = [];
}

function chooseReward(content: Content, state: RunState, index: number, events: GameEvent[]): void {
  const option = state.rewardOptions[index];
  if (!option) throw new IllegalActionError('no such reward');
  changeGold(content, state, -campPrices(content, state).reward, 'camp', events);
  state.rewardOptions.splice(index, 1);
  state.rewardsTaken++;
  if (option.kind === 'relic') {
    gainRelic(content, state, option.relicId, events);
    afterReward(state);
  } else if (option.kind === 'tile') {
    state.pendingTile = option.tileId;
    state.phase = 'placeTile';
  } else {
    state.pendingFace = option.faceId;
    state.phase = 'placeFace';
  }
}

/**
 * The one way the game state changes. Pure: `state` is never modified, and the
 * same state + action always gives the same result (all randomness is in state.rng).
 */
export function applyAction(content: Content, state: RunState, action: Action): StepResult {
  const legal = isManageAction(action) ? canManage(content, state, action) : phaseActions(content, state).some((option) => JSON.stringify(option) === JSON.stringify(action));
  if (!legal) {
    throw new IllegalActionError(`"${action.type}" is not allowed in phase "${state.phase}"`);
  }
  const next = structuredClone(state);
  const rng = createRng(next.rng);
  const events: GameEvent[] = [];
  if (isManageAction(action)) {
    applyManage(content, next, rng, action, events);
    next.rng = rng.getState();
    return { state: next, events };
  }
  switch (action.type) {
    case 'roll':
      rollDie(content, next, rng, 'roll', events);
      next.phase = 'decide';
      bountyReach(content, next, events);
      break;
    case 'reroll': {
      const before = next.turnState.roll;
      const free = next.rerollsLeft > 0;
      if (free) next.rerollsLeft--;
      else {
        changeGold(content, next, -paidRerollCost(content, next), 'reroll', events);
        next.paidRerolls++;
      }
      rollDie(content, next, rng, 'reroll', events);
      next.turnState.rerolled = free ? 'free' : 'paid';
      // The haunted die (Bone Chip tree) pays when a reroll comes up the number it threw away.
      if (next.turnState.roll === before) changeGold(content, next, mod(content, next, 'rerollEchoGold'), 'effect', events);
      bountyReach(content, next, events);
      break;
    }
    case 'forceDie':
      next.forceDice--;
      events.push({ type: 'ForceDiceChanged', delta: -1, total: next.forceDice });
      setRoll(content, next, action.face, 'forced', events);
      movePawn(content, next, rng, events, true, 'force');
      break;
    case 'warp':
      setRoll(content, next, action.face, 'warp', events);
      movePawn(content, next, rng, events, false, 'warp');
      break;
    case 'move':
      movePawn(content, next, rng, events);
      break;
    case 'nudge':
      applyNudge(content, next, action.dir, events);
      movePawn(content, next, rng, events, true, 'nudge');
      break;
    case 'skipCharm':
      skipCharm(content, next, events);
      break;
    case 'buy':
      buy(content, next, action.index, events);
      break;
    case 'leaveShop':
      next.shop = [];
      afterTile(content, next, rng, events);
      break;
    case 'upgrade':
      upgradeTile(content, next, events);
      finishTurn(content, next, rng, events);
      break;
    case 'skipUpgrade':
      finishTurn(content, next, rng, events);
      break;
    case 'chooseReward':
      // The same pick action answers a charm offer, a camp, and a hare's or a spirit's gifts.
      if (next.phase === 'charm') chooseCharm(content, next, action.index, events);
      else if (next.phase === 'gift') {
        // A hare's last pick may be followed by a spirit that arrived on the same move.
        if (chooseGift(content, next, rng, action.index, events) && !openSpiritGift(content, next, events) && !openPathChoice(content, next, 'continue', events)) continueTurn(content, next, rng, events);
      } else chooseReward(content, next, action.index, events);
      break;
    case 'rerollReward':
      rerollReward(content, next, rng, events);
      break;
    case 'buyHeart':
      buyHeart(content, next, events);
      break;
    case 'leaveCamp':
      next.rewardOptions = [];
      next.phase = 'roll';
      break;
    case 'placeTile': {
      const tileId = next.pendingTile;
      if (!tileId) throw new IllegalActionError('no tile to place');
      next.board[action.index] = { tileId, stars: 1, hazard: null };
      next.pendingTile = null;
      afterReward(next);
      events.push({ type: 'TilePlaced', index: action.index, tileId });
      refreshSynergies(content, next, events);
      break;
    }
    case 'placeFace': {
      const faceId = next.pendingFace;
      if (!faceId) throw new IllegalActionError('no face to place');
      next.dieFaces[action.face - content.rules.die.min] = faceId;
      next.pendingFace = null;
      afterReward(next);
      events.push({ type: 'FacePlaced', face: action.face, faceId });
      break;
    }
    case 'choosePath': {
      const resume = choosePath(content, next, action.pathId, events);
      if (resume === 'continue') continueTurn(content, next, rng, events);
      else if (resume !== null) next.phase = resume;
      break;
    }
  }
  // A class that reached its path level during the action (a scroll, a charm, a recruit) chooses now.
  sweepPaths(content, next, events);
  next.rng = rng.getState();
  return { state: next, events };
}

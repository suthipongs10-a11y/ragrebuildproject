import type { Content } from '../../data/content';
import { comboPreview } from '../combos';
import { campPrices, paidRerollCost } from '../extras';
import { itemValueFor } from '../items';
import { maxHp } from '../team';
import type { Action, Combo, RunState } from '../types';
import { landingIndex, passesGate } from '../wind';
import { currentTide } from '../tide';
import type { Bot } from './randomBot';
import { pickGift, roamerScore, spendBeforePest } from './roamerSense';
import { pickBlessing } from './spiritSense';
import { placeFamiliars } from './familiarSense';
import { pickActivePath, pickPath } from './pathSense';

/** How much the bot wants to land on a tile right now. Hand-tuned, only meant to be sensible. */
const WANT = { recruitNew: 5, recruitGrow: 3, gold: 2, buff: 2, shop: 2, fate: 1, gamble: 1, heal: 6, trap: -3, ambush: -2, gateWhenHurt: -3 };
const HURT_SHARE = 0.5;
const REROLL_BELOW = 1;
const FORCE_GAIN = 3;
/** Gold the bot keeps in hand when deciding whether to pay for a reroll or a second reward. */
const RESERVE = { paidReroll: 60, secondReward: 60 };
/** It pays to dodge a bad tile, not to fish for a slightly better one. */
const PAID_REROLL_BELOW = -1;
/** Tie-break between equally good faces: the bot does not aim for combos, but takes one when it is free. */
const COMBO_ORDER: Array<Combo | null> = [null, 'pair', 'straight', 'triple'];
/** A combo is worth this much landing score when the bot weighs a nudge; it nudges for a gain of at least NUDGE_GAIN. */
const COMBO_WORTH = 2;
const NUDGE_GAIN = 1;
const SHOP_PRIORITY = ['relic_crate', 'war_tome', 'skill_scroll', 'force_die', 'potion', 'reroll_charm'];
/** Rotated by how many rewards were already taken, so a run builds relics, the board and the die. */
const REWARD_ORDERS = [
  ['relic', 'tile', 'face'],
  ['tile', 'face', 'relic'],
  ['face', 'relic', 'tile'],
];

function teamHealth(content: Content, state: RunState): number {
  const alive = state.team.filter((u) => u.hp > 0);
  if (alive.length === 0) return 0;
  return alive.reduce((sum, u) => sum + u.hp / maxHp(content, state, u), 0) / alive.length;
}

/** `roll` is the die value; the wind (if any) decides how far it actually carries. */
function landingScore(content: Content, state: RunState, roll: number): number {
  const tile = state.board[landingIndex(content, state, roll)];
  const effect = tile ? content.tiles[tile.tileId]?.effect : undefined;
  if (!tile || !effect) return 0;
  const health = teamHealth(content, state);
  let score = passesGate(content, state, roll) && health < HURT_SHARE ? WANT.gateWhenHurt : 0;
  switch (effect.kind) {
    case 'recruit': {
      const owned = state.team.some((u) => u.unitId === effect.unit);
      const canGrow = state.team.some((u) => u.unitId === effect.unit && u.tier < content.rules.unitXpForTier.length);
      score += !owned && state.team.length < content.rules.teamMax ? WANT.recruitNew : canGrow ? WANT.recruitGrow : 0;
      break;
    }
    case 'xp_all':
      score += WANT.recruitGrow;
      break;
    case 'gold':
    case 'force_die':
      score += WANT.gold;
      break;
    case 'heal_pct':
      score += WANT.heal * (1 - health);
      break;
    case 'team_atk_pct':
    case 'team_shield':
    case 'wind_vane':
      score += WANT.buff;
      break;
    case 'shop':
      score += WANT.shop;
      break;
    case 'fate':
      score += WANT.fate;
      break;
    case 'gamble':
      score += WANT.gamble;
      break;
    case 'damage_pct':
      score += WANT.trap;
      break;
    case 'enemy_atk_pct':
      score += WANT.ambush;
      break;
    case 'pearl_bed':
      score += currentTide(content, state) === 'ebb' ? WANT.gold : 0;
      break;
    case 'lantern_buoy':
      score += WANT.fate;
      break;
    case 'undertow_drain':
      score += currentTide(content, state) === 'ebb' ? WANT.gold : WANT.ambush;
      break;
    case 'none':
      break;
  }
  return score + roamerScore(content, state, roll);
}

/** The nudge that beats moving as rolled by NUDGE_GAIN or more (a better tile, or a combo it completes), else null. */
function bestNudge(content: Content, state: RunState, nudges: Array<Extract<Action, { type: 'nudge' }>>, moveScore: number): Action | null {
  const roll = state.turnState.roll ?? 0;
  const worth = (value: number, score: number): number => score + COMBO_WORTH * COMBO_ORDER.indexOf(comboPreview(content, state, value));
  const base = worth(roll, moveScore);
  const best = nudges.map((a) => ({ a, gain: worth(roll + a.dir, landingScore(content, state, roll + a.dir)) - base })).sort((x, y) => y.gain - x.gain)[0];
  return best && best.gain >= NUDGE_GAIN ? best.a : null;
}

/** Wears every upgrade (higher role-weighted value than what is in the slot), then sells what nobody wants. Null = nothing to do. */
function manageGear(content: Content, state: RunState, actions: Action[]): Action | null {
  let best: { action: Action; gain: number } | null = null;
  for (const action of actions) {
    if (action.type !== 'equipItem') continue;
    const unit = state.team.find((u) => u.uid === action.uid);
    const item = state.inventory.find((i) => i.id === action.itemId);
    if (!unit || !item) continue;
    const gain = itemValueFor(content, unit, item) - itemValueFor(content, unit, unit.equipment[item.slot]);
    if (gain > 0 && (!best || gain > best.gain)) best = { action, gain };
  }
  if (best) return best.action;
  // Anything still in the bag is no upgrade for anyone: turn it into gold.
  return actions.find((action) => action.type === 'sellItem') ?? null;
}

export interface BotStyle {
  /** 'always' upgrades whatever it lands on; 'synergy' only pays for tiles that belong to a synergy pair. */
  upgrade: 'always' | 'synergy';
}

/** A sensible player: aims rolls at useful tiles, upgrades, shops and takes rewards. Never random. */
export const makeSmartBot = (style: BotStyle): Bot => (content, state, actions) => {
  const first = actions[0];
  if (!first) throw new Error('no legal action');
  const of = <T extends Action['type']>(type: T): Array<Extract<Action, { type: T }>> =>
    actions.filter((a): a is Extract<Action, { type: T }> => a.type === type);
  const gear = manageGear(content, state, actions);
  if (gear) return gear;
  // Familiars it was given (it never crafts) go on the heroes that use them best.
  const perch = placeFamiliars(content, state, actions);
  if (perch) return perch;
  // With two learned paths, the one that reads best against this lap's gate goes in first.
  const swap = pickActivePath(content, state, of('setActivePath'));
  if (swap) return swap;

  switch (state.phase) {
    case 'decide': {
      const moveScore = landingScore(content, state, state.turnState.roll ?? 0);
      const picks = [...of('warp'), ...of('forceDie')];
      const comboRank = (a: (typeof picks)[number]): number => COMBO_ORDER.indexOf(comboPreview(content, state, a.type === 'warp' ? null : a.face));
      const best = picks
        .map((a) => ({ a, score: landingScore(content, state, a.face), combo: comboRank(a) }))
        .sort((x, y) => y.score - x.score || y.combo - x.combo)[0];
      if (best && best.a.type === 'warp' && best.score > moveScore) return best.a;
      const nudge = bestNudge(content, state, of('nudge'), moveScore);
      if (nudge) return nudge;
      const free = state.rerollsLeft > 0;
      const worthPaying = moveScore <= PAID_REROLL_BELOW && state.gold - paidRerollCost(content, state) >= RESERVE.paidReroll;
      if (of('reroll').length > 0 && ((free && moveScore < REROLL_BELOW) || (!free && worthPaying))) return { type: 'reroll' };
      if (best && best.score - moveScore >= FORCE_GAIN) return best.a;
      return { type: 'move' };
    }
    case 'shop': {
      const hurt = teamHealth(content, state) < HURT_SHARE;
      for (const itemId of SHOP_PRIORITY) {
        if (itemId === 'potion' && !hurt) continue;
        const buy = of('buy').find((a) => state.shop[a.index]?.itemId === itemId);
        if (buy) return buy;
      }
      return spendBeforePest(state, of('buy')) ?? { type: 'leaveShop' };
    }
    case 'upgrade': {
      const here = state.board[state.position]?.tileId;
      const paired = content.synergies.some((synergy) => synergy.tiles.some((id) => id === here));
      return style.upgrade === 'always' || paired ? { type: 'upgrade' } : { type: 'skipUpgrade' };
    }
    case 'reward': {
      // A heart is the dearest thing in the game: buy it back whenever the camp sells one.
      if (of('buyHeart').length > 0) return { type: 'buyHeart' };
      if (state.rewardsTaken > 0 && state.gold - campPrices(content, state).reward < RESERVE.secondReward) return { type: 'leaveCamp' };
      const taken = state.relics.length + state.dieFaces.filter((face) => face !== null).length;
      for (const kind of REWARD_ORDERS[taken % REWARD_ORDERS.length] ?? []) {
        const choice = of('chooseReward').find((a) => state.rewardOptions[a.index]?.kind === kind);
        if (choice) return choice;
      }
      return first;
    }
    case 'charm': {
      // Highest botValue (charms.json) first; the skip gold only when nothing on offer is worth having.
      const picks = of('chooseReward').map((a) => ({ a, value: content.charms[state.charmOffer[a.index] ?? '']?.botValue ?? 0 })).sort((x, y) => y.value - x.value);
      const top = picks[0];
      return top && top.value > 0 ? top.a : { type: 'skipCharm' };
    }
    case 'placeTile': {
      // Build over the worst tile: a trap first, then any other risk, then the least developed slot.
      const rank = (index: number): number => {
        const tile = state.board[index];
        const def = tile ? content.tiles[tile.tileId] : undefined;
        if (!tile || !def) return 0;
        return (def.type === 'risk' ? (def.upgradable ? 10 : 20) : 0) - tile.stars;
      };
      return of('placeTile').sort((a, b) => rank(b.index) - rank(a.index))[0] ?? first;
    }
    case 'gift':
      return (state.giftSource && state.giftSource !== 'hare' ? pickBlessing(content, state, of('chooseReward')) : pickGift(state, of('chooseReward'))) ?? first;
    case 'path':
      return pickPath(content, state, of('choosePath')) ?? first;
    case 'placeFace':
      // Keep the natural six (the crit); fill empty sides from the lowest number up.
      return of('placeFace').find((a) => a.face !== content.rules.die.critFace && state.dieFaces[a.face - content.rules.die.min] === null) ?? first;
    default:
      return first;
  }
};

/** Upgrades everything it can afford. */
export const smartBot = makeSmartBot({ upgrade: 'always' });
/** Saves its gold for synergy pairs. */
export const synergyBot = makeSmartBot({ upgrade: 'synergy' });

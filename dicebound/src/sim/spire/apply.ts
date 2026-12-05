import type { SpireContent } from '../../data/spireContent';
import { IllegalActionError } from '../apply';
import { createRng } from '../rng';
import { assign, flip, overdrive, reroll, unassign } from './dice';
import { advance, fightGold, offerRewards, openDoor, startFight } from './floors';
import { equipLoot, openLoot, sellLoot } from './items';
import { endTurn } from './resolve';
import { addGold, gainDie, gainHero, gainRelic, healTeamShare, makeHero, pick, unownedRelics, upgradeSlot, zoneDef, type Ctx } from './team';
import type { RewardOption, SpireAction, SpireEvent, SpireState, SpireStep } from './types';

const DIE_FACES = 6;

export interface SpireRunOptions { heroes?: string[] }

function fail(message: string): never {
  throw new IllegalActionError(message);
}

export function createSpireRun(content: SpireContent, seed: number, options: SpireRunOptions = {}): SpireStep {
  const { rules } = content;
  const rng = createRng(seed);
  const state: SpireState = {
    mode: 'spire', rng: rng.getState(), phase: 'combat', floor: 1, hearts: rules.hearts, gold: rules.startGold, team: [], dice: [], relics: [],
    nextUid: 1, shield: 0, overdrive: 0, momentum: 0, doors: [], combat: null, rewards: [], shop: [], bargains: [], pot: 0, won: null,
    stats: { fights: 0, turns: 0, bloodRerolls: 0, combos: {}, doors: {} }, loot: [], afterLoot: null,
  };
  const ctx: Ctx = { content, state, rng, events: [] };
  const heroes = options.heroes ?? Object.keys(content.heroes).slice(0, rules.teamStart);
  if (heroes.length !== rules.teamStart || new Set(heroes).size !== heroes.length || heroes.some((id) => !(id in content.heroes))) fail('choose the starting team');
  state.team = heroes.map((id) => makeHero(ctx, id));
  for (let i = 0; i < rules.startDice; i += 1) state.dice.push({ uid: state.nextUid++, type: 'bone' });
  ctx.events.push({ type: 'floor', floor: 1, zone: 1 });
  startFight(ctx, 'fight');
  state.rng = rng.getState();
  return { state, events: ctx.events };
}

function takeReward(ctx: Ctx, option: RewardOption): void {
  switch (option.kind) {
    case 'gold': addGold(ctx, option.amount, 'reward'); break;
    case 'heal': healTeamShare(ctx, ctx.content.rules.healRewardShare); break;
    case 'die': gainDie(ctx, option.die); break;
    case 'relic': gainRelic(ctx, option.relic); break;
    case 'upgrade': upgradeSlot(ctx, option); break;
    case 'hero': gainHero(ctx, option.hero); break;
  }
}

function fightWon(ctx: Ctx): void {
  const { state } = ctx;
  const kind = state.combat?.kind ?? 'fight';
  const gold = fightGold(ctx, kind);
  state.momentum += 1;
  ctx.events.push({ type: 'fightWon', kind });
  // Nobody is left behind: the fallen get back up, badly hurt, once the room is clear.
  for (const hero of state.team) {
    if (hero.alive) continue;
    hero.alive = true;
    hero.hp = Math.max(1, Math.round(hero.maxHp * ctx.content.rules.fallenReviveShare));
  }
  if (kind !== 'boss') {
    addGold(ctx, gold, 'fight');
    offerRewards(ctx, kind);
    openLoot(ctx);
    return;
  }
  // What the Dealer promised for each handicap is paid before the gamble.
  for (const id of state.bargains) {
    const reward = ctx.content.bargains.find((bargain) => bargain.id === id)?.reward;
    const relics = unownedRelics(ctx);
    if (reward === 'relic' && relics.length > 0) gainRelic(ctx, pick(ctx, relics));
    else if (reward === 'die' && gainDie(ctx, pick(ctx, zoneDef(ctx).dice))) continue;
    else if (reward !== 'relic') addGold(ctx, ctx.content.rules.bargainGold, 'bargain');
  }
  state.bargains = [];
  state.pot = gold;
  state.phase = 'gamble';
  openLoot(ctx);
}

function buy(ctx: Ctx, action: Extract<SpireAction, { type: 'buy' }>): void {
  const { state } = ctx;
  const item = state.shop[action.index];
  if (!item || item.sold) fail('nothing to buy there');
  if (state.gold < item.cost) fail('not enough gold');
  if (item.id === 'potion') healTeamShare(ctx, ctx.content.rules.potionHealShare);
  else if (item.id === 'die') { if (!gainDie(ctx, pick(ctx, zoneDef(ctx).dice))) fail('the dice bag is full'); }
  else if (item.id === 'upgrade') { if (!upgradeSlot(ctx, { hero: action.hero ?? -1, slot: action.slot ?? -1 })) fail('that skill cannot be upgraded'); }
  else {
    const relics = unownedRelics(ctx);
    if (relics.length === 0) fail('no relics left');
    gainRelic(ctx, pick(ctx, relics));
  }
  item.sold = true;
  addGold(ctx, -item.cost, 'shop');
}

function inCombat(ctx: Ctx, action: SpireAction): void {
  switch (action.type) {
    case 'reroll': reroll(ctx, action.dice); break;
    case 'assign': assign(ctx, action.die, action.hero, action.slot); break;
    case 'unassign': unassign(ctx, action.die); break;
    case 'flip': flip(ctx, action.die); break;
    case 'overdrive': overdrive(ctx); break;
    case 'endTurn': {
      const outcome = endTurn(ctx);
      if (outcome === 'won') fightWon(ctx);
      else if (outcome === 'lost') {
        ctx.state.phase = 'ended';
        ctx.state.won = false;
        ctx.events.push({ type: 'ended', won: false });
      }
      break;
    }
    default: fail('not during a fight');
  }
}

function dispatch(ctx: Ctx, action: SpireAction): void {
  const { state } = ctx;
  const { rules } = ctx.content;
  const wrong = (): never => fail(`${action.type} is not possible in the ${state.phase} phase`);
  switch (state.phase) {
    case 'combat': inCombat(ctx, action); break;
    case 'door': {
      const door = action.type === 'chooseDoor' ? state.doors[action.index] : undefined;
      if (!door) wrong(); else openDoor(ctx, door);
      break;
    }
    case 'reward': {
      if (action.type === 'skipReward') { advance(ctx); break; }
      const option = action.type === 'chooseReward' ? state.rewards[action.index] : undefined;
      if (!option) wrong(); else { takeReward(ctx, option); advance(ctx); }
      break;
    }
    case 'shop':
      if (action.type === 'buy') buy(ctx, action);
      else if (action.type === 'leaveShop') advance(ctx);
      else wrong();
      break;
    case 'shrine':
      if (action.type === 'shrineHeal') healTeamShare(ctx, rules.shrineHealShare);
      else if (action.type !== 'shrineUpgrade') wrong();
      else if (!upgradeSlot(ctx, action)) fail('that skill cannot be upgraded');
      advance(ctx);
      break;
    case 'bargain':
      if (action.type === 'enterBoss') startFight(ctx, 'boss');
      else if (action.type !== 'toggleBargain' || !ctx.content.bargains.some((bargain) => bargain.id === action.id)) wrong();
      else if (state.bargains.includes(action.id)) state.bargains = state.bargains.filter((id) => id !== action.id);
      else if (state.bargains.length >= rules.maxBargains) fail('too many bargains');
      else state.bargains.push(action.id);
      break;
    case 'gamble': {
      if (action.type !== 'gamble') { wrong(); break; }
      let gold = state.pot;
      if (action.accept) {
        const roll = ctx.rng.int(1, DIE_FACES);
        const won = roll >= rules.gambleWinFrom;
        gold = won ? gold * 2 : 0;
        ctx.events.push({ type: 'gamble', roll, won });
      }
      state.pot = 0;
      addGold(ctx, gold, 'boss');
      offerRewards(ctx, 'boss');
      break;
    }
    case 'loot':
      if (action.type === 'equipLoot') equipLoot(ctx, action.hero);
      else if (action.type === 'sellLoot') sellLoot(ctx);
      else wrong();
      break;
    case 'ended': wrong();
  }
}

/** Pure: the given state is never touched; the next state and what happened come back. */
export function applySpireAction(content: SpireContent, previous: SpireState, action: SpireAction): SpireStep {
  const state = structuredClone(previous);
  const rng = createRng(state.rng);
  const events: SpireEvent[] = [];
  dispatch({ content, state, rng, events }, action);
  state.rng = rng.getState();
  return { state, events };
}

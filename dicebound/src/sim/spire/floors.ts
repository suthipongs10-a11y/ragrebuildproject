import { startTurn } from './dice';
import { spawn } from './enemies';
import { addGold, bleedTeam, gainDie, healTeamShare, pick, unownedRelics, upgradable, upgradeSlot, zoneDef, type Ctx } from './team';
import type { DoorKind, FightKind, RewardOption } from './types';

const PERCENT = 100;
type RewardSource = FightKind | 'treasure';

export function startFight(ctx: Ctx, kind: FightKind): void {
  const { state } = ctx;
  state.phase = 'combat';
  state.stats.fights += 1;
  state.combat = { kind, enemies: spawn(ctx, kind), pool: [], turn: 0, freeRerolls: 0, rerollsUsed: 0, bonusRerolls: 0, flipped: false, sealed: [], bounty: 0, drops: 0 };
  ctx.events.push({ type: 'fightStart', kind, enemies: state.combat.enemies.map((enemy) => enemy.uid) });
  startTurn(ctx);
}

function shuffled<T>(ctx: Ctx, list: T[]): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = ctx.rng.int(0, i);
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

function candidates(ctx: Ctx, source: RewardSource): RewardOption[] {
  const { rules } = ctx.content;
  const { state } = ctx;
  const out: RewardOption[] = [];
  const rare = source !== 'fight';
  const slots = upgradable(ctx);
  if (slots.length > 0) out.push({ kind: 'upgrade', ...pick(ctx, slots) });
  if (state.dice.length < rules.maxDice) out.push({ kind: 'die', die: pick(ctx, zoneDef(ctx).dice) });
  const relics = unownedRelics(ctx);
  if (rare && relics.length > 0) out.push({ kind: 'relic', relic: pick(ctx, relics) });
  const recruits = Object.keys(ctx.content.heroes).filter((id) => !state.team.some((hero) => hero.id === id));
  if (source === 'boss' && state.team.length < rules.teamMax && recruits.length > 0) out.push({ kind: 'hero', hero: pick(ctx, recruits) });
  if (!rare) out.push({ kind: 'heal' });
  out.push({ kind: 'gold', amount: rare ? rules.treasureGold : rules.rewardGold });
  return out;
}

export function offerRewards(ctx: Ctx, source: RewardSource): void {
  const all = candidates(ctx, source);
  // Rare finds first, so a boss or treasure room never hides its relic behind the shuffle.
  const rare = all.filter((option) => option.kind === 'relic' || option.kind === 'hero');
  const rest = shuffled(ctx, all.filter((option) => option.kind !== 'relic' && option.kind !== 'hero'));
  ctx.state.rewards = [...rare, ...rest].slice(0, ctx.content.rules.rewardsShown);
  ctx.state.phase = 'reward';
}

function rollDoors(ctx: Ctx): DoorKind[] {
  const weights = ctx.content.rules.doorWeights;
  const kinds = (Object.keys(weights) as DoorKind[]).filter((kind) => (weights[kind] ?? 0) > 0);
  const doors: DoorKind[] = [];
  while (doors.length < ctx.content.rules.doorsShown && kinds.length > 0) {
    let roll = ctx.rng.next() * kinds.reduce((sum, kind) => sum + (weights[kind] ?? 0), 0);
    let chosen = kinds.length - 1;
    for (let i = 0; i < kinds.length; i += 1) {
      roll -= weights[kinds[i] as DoorKind] ?? 0;
      if (roll < 0) { chosen = i; break; }
    }
    doors.push(...kinds.splice(chosen, 1));
  }
  return doors;
}

/** Up one floor: the boss's antechamber, the zone's elite, or three doors to choose from. */
export function advance(ctx: Ctx): void {
  const { state } = ctx;
  const { rules } = ctx.content;
  state.combat = null;
  state.rewards = [];
  if (state.floor >= rules.floors) {
    state.phase = 'ended';
    state.won = true;
    ctx.events.push({ type: 'ended', won: true });
    return;
  }
  state.floor += 1;
  const inZone = ((state.floor - 1) % rules.zoneLength) + 1;
  ctx.events.push({ type: 'floor', floor: state.floor, zone: Math.floor((state.floor - 1) / rules.zoneLength) + 1 });
  if (inZone === rules.zoneLength) {
    state.bargains = [];
    state.phase = 'bargain';
  } else if (inZone === rules.eliteFloorInZone) {
    startFight(ctx, 'elite');
  } else {
    state.doors = rollDoors(ctx);
    state.phase = 'door';
    ctx.events.push({ type: 'doors', doors: state.doors });
  }
}

function mystery(ctx: Ctx): void {
  const event = pick(ctx, ctx.content.events);
  const { kind, value, die } = event.effect;
  ctx.events.push({ type: 'mystery', id: event.id });
  if (kind === 'gold') addGold(ctx, value, 'mystery');
  else if (kind === 'heal_pct') healTeamShare(ctx, value / PERCENT);
  else if (kind === 'damage_pct') bleedTeam(ctx, value);
  else if (kind === 'upgrade') { const slots = upgradable(ctx); if (slots.length > 0) upgradeSlot(ctx, pick(ctx, slots)); }
  else if (die) gainDie(ctx, die);
  advance(ctx);
}

export function openDoor(ctx: Ctx, kind: DoorKind): void {
  const { state } = ctx;
  state.doors = [];
  state.stats.doors[kind] = (state.stats.doors[kind] ?? 0) + 1;
  switch (kind) {
    case 'fight': case 'elite': startFight(ctx, kind); break;
    case 'treasure': offerRewards(ctx, 'treasure'); break;
    case 'shop':
      state.shop = ctx.content.rules.shop.map((item) => ({ ...item, sold: false }));
      state.phase = 'shop';
      break;
    case 'shrine':
      // Resting is safe, and safety is what ends a streak.
      state.momentum = 0;
      state.phase = 'shrine';
      break;
    case 'mystery': mystery(ctx); break;
  }
}

/** Gold for a won fight, grown by the current streak. */
export function fightGold(ctx: Ctx, kind: FightKind): number {
  const steps = ctx.content.rules.momentum;
  const streak = steps[Math.min(ctx.state.momentum, steps.length - 1)] ?? 1;
  return Math.round(((ctx.state.combat?.bounty ?? 0) + (kind === 'boss' ? ctx.content.rules.bossGold : 0)) * streak);
}

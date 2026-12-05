import type { SpireContent } from '../../data/spireContent';
import type { HeroDef, SpireModKey, SpireMods } from '../../data/spireSchema';
import type { Rng } from '../rng';
import type { SlotRef, SpireEvent, SpireHero, SpireState } from './types';

/** Everything a rule needs: the data, the run being changed, the dice, and where events go. */
export interface Ctx { content: SpireContent; state: SpireState; rng: Rng; events: SpireEvent[] }

const PERCENT = 100;

export function mod(ctx: Ctx, key: SpireModKey): number {
  const relics = ctx.state.relics.reduce((sum, id) => sum + (ctx.content.relics[id]?.mods[key] ?? 0), 0);
  // Some items carry relic bonuses, but only while their holder stands.
  return ctx.state.team.reduce((sum, hero) => {
    const effects = hero.alive && hero.item ? (ctx.content.items[hero.item]?.effects ?? []) : [];
    return effects.reduce((total, effect) => total + (effect.kind === 'teamMods' ? ((effect.mods as SpireMods)[key] ?? 0) : 0), sum);
  }, relics);
}

export const withPct = (amount: number, pct: number): number => amount * (1 + pct / PERCENT);

export function heroDef(ctx: Ctx, hero: SpireHero): HeroDef {
  const def = ctx.content.heroes[hero.id];
  if (!def) throw new Error(`unknown hero ${hero.id}`);
  return def;
}

export function pick<T>(ctx: Ctx, list: readonly T[]): T {
  const item = list[ctx.rng.int(0, list.length - 1)];
  if (item === undefined) throw new Error('pick from an empty list');
  return item;
}

export function livingHeroes(state: SpireState): number[] {
  return state.team.flatMap((hero, index) => (hero.alive ? [index] : []));
}

/** Returns the gold actually gained or lost. */
export function addGold(ctx: Ctx, amount: number, source: string): number {
  const change = amount > 0 ? Math.round(withPct(amount, mod(ctx, 'goldPct'))) : Math.max(amount, -ctx.state.gold);
  if (change === 0) return 0;
  ctx.state.gold += change;
  ctx.events.push({ type: 'gold', amount: change, source });
  return change;
}

export function healHero(ctx: Ctx, index: number, amount: number): void {
  const hero = ctx.state.team[index];
  if (!hero?.alive) return;
  const healed = Math.min(hero.maxHp - hero.hp, Math.round(withPct(amount, mod(ctx, 'healPct'))));
  if (healed <= 0) return;
  hero.hp += healed;
  ctx.events.push({ type: 'heal', side: 'hero', target: index, amount: healed });
}

/** The standing hero with the lowest share of HP left. */
export function mostHurt(state: SpireState): number | undefined {
  const ratio = (index: number): number => (state.team[index]?.hp ?? 0) / (state.team[index]?.maxHp ?? 1);
  return livingHeroes(state).sort((a, b) => ratio(a) - ratio(b))[0];
}

export function healTeamShare(ctx: Ctx, share: number): void {
  for (const index of livingHeroes(ctx.state)) healHero(ctx, index, (ctx.state.team[index]?.maxHp ?? 0) * share);
}

/** Enemy damage: the team's shield soaks it first. */
export function hurtHero(ctx: Ctx, index: number, amount: number): void {
  const hero = ctx.state.team[index];
  if (!hero?.alive || amount <= 0) return;
  const blocked = Math.min(ctx.state.shield, amount);
  ctx.state.shield -= blocked;
  const dealt = Math.min(hero.hp, amount - blocked);
  hero.hp -= dealt;
  ctx.events.push({ type: 'damage', side: 'hero', target: index, amount: dealt, blocked });
  if (hero.hp <= 0) {
    hero.alive = false;
    ctx.events.push({ type: 'death', side: 'hero', target: index });
  }
}

/** A price paid in blood: ignores shield and never kills. */
export function bleedTeam(ctx: Ctx, pct: number): void {
  for (const index of livingHeroes(ctx.state)) {
    const hero = ctx.state.team[index];
    if (!hero) continue;
    const dealt = Math.min(hero.hp - 1, Math.round((hero.maxHp * pct) / PERCENT));
    if (dealt <= 0) continue;
    hero.hp -= dealt;
    ctx.events.push({ type: 'damage', side: 'hero', target: index, amount: dealt, blocked: 0 });
  }
}

export function upgradable(ctx: Ctx): SlotRef[] {
  return ctx.state.team.flatMap((hero, h) => hero.levels.flatMap((level, s) => (level < ctx.content.rules.maxSlotLevel ? [{ hero: h, slot: s }] : [])));
}

export function upgradeSlot(ctx: Ctx, ref: SlotRef): boolean {
  const hero = ctx.state.team[ref.hero];
  const level = hero?.levels[ref.slot];
  if (!hero || level === undefined || level >= ctx.content.rules.maxSlotLevel) return false;
  hero.levels[ref.slot] = level + 1;
  ctx.events.push({ type: 'gained', what: 'upgrade', id: heroDef(ctx, hero).slots[ref.slot]?.id ?? '' });
  return true;
}

export function makeHero(ctx: Ctx, id: string): SpireHero {
  const def = ctx.content.heroes[id];
  if (!def) throw new Error(`unknown hero ${id}`);
  const maxHp = Math.round(withPct(def.hp, mod(ctx, 'maxHpPct')));
  return { id, hp: maxHp, maxHp, alive: true, levels: def.slots.map(() => 1), item: null };
}

export function gainHero(ctx: Ctx, id: string): void {
  ctx.state.team.push(makeHero(ctx, id));
  ctx.events.push({ type: 'gained', what: 'hero', id });
}

export function gainDie(ctx: Ctx, type: string): boolean {
  if (ctx.state.dice.length >= ctx.content.rules.maxDice) return false;
  ctx.state.dice.push({ uid: ctx.state.nextUid++, type });
  ctx.events.push({ type: 'gained', what: 'die', id: type });
  return true;
}

export function gainRelic(ctx: Ctx, id: string): void {
  const hpPct = ctx.content.relics[id]?.mods.maxHpPct ?? 0;
  ctx.state.relics.push(id);
  // Max-HP relics lift current HP by the same amount, so picking one never looks like damage.
  for (const hero of ctx.state.team) {
    const extra = Math.round((heroDef(ctx, hero).hp * hpPct) / PERCENT);
    hero.maxHp += extra;
    if (hero.alive) hero.hp += extra;
  }
  ctx.events.push({ type: 'gained', what: 'relic', id });
}

export function unownedRelics(ctx: Ctx): string[] {
  return Object.keys(ctx.content.relics).filter((id) => !ctx.state.relics.includes(id));
}

export function zoneOf(ctx: Ctx): number {
  return Math.floor((ctx.state.floor - 1) / ctx.content.rules.zoneLength) + 1;
}

export function zoneDef(ctx: Ctx) {
  const zone = ctx.content.zones[zoneOf(ctx) - 1];
  if (!zone) throw new Error(`no zone for floor ${ctx.state.floor}`);
  return zone;
}

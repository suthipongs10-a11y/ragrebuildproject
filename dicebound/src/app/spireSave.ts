import { z } from 'zod';
import type { SpireContent } from '../data/spireContent';
import type { SpireState } from '../sim/spire/types';

/** Its own file and its own version: the Spire mode and the board mode never share a save slot. */
export const SPIRE_RUN_FILE = 'spire-run.json';
export const SPIRE_SAVE_VERSION = 1;

const PHASES = ['door', 'combat', 'reward', 'shop', 'shrine', 'bargain', 'gamble', 'loot', 'ended'] as const;
const DOORS = ['fight', 'elite', 'treasure', 'shop', 'shrine', 'mystery'] as const;

const num = z.number();
const int = z.number().int();
const text = z.string();
const slotRef = z.object({ hero: int.min(0), slot: int.min(0) });

const enemy = z.object({ uid: int, id: text, hp: num, maxHp: num, atk: num, shield: num, poison: num, weakPct: num, step: int.min(0), charge: num });
const combat = z.object({
  kind: z.enum(['fight', 'elite', 'boss']),
  enemies: z.array(enemy),
  pool: z.array(z.object({ uid: int, type: text, value: int.min(0), locked: z.boolean(), slot: slotRef.nullable() })),
  turn: int, freeRerolls: int, rerollsUsed: int, bonusRerolls: int, flipped: z.boolean(), sealed: z.array(slotRef), bounty: num, drops: int,
});
const reward = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('gold'), amount: num }),
  z.object({ kind: z.literal('heal') }),
  z.object({ kind: z.literal('die'), die: text }),
  z.object({ kind: z.literal('relic'), relic: text }),
  z.object({ kind: z.literal('upgrade'), hero: int.min(0), slot: int.min(0) }),
  z.object({ kind: z.literal('hero'), hero: text }),
]);
const phase = z.enum(PHASES);

/** The shape of a run, nothing more: whether it still fits the game's data is `refsResolve`'s job. */
const stateSchema = z.object({
  mode: z.literal('spire'),
  rng: z.object({ seed: num, s: num }),
  phase,
  floor: int.min(1), hearts: int, gold: num,
  team: z.array(z.object({ id: text, hp: num, maxHp: num, alive: z.boolean(), levels: z.array(int.min(1)), item: text.nullable() })).min(1),
  dice: z.array(z.object({ uid: int, type: text })),
  relics: z.array(text),
  nextUid: int, shield: num, overdrive: num, momentum: num,
  doors: z.array(z.enum(DOORS)),
  combat: combat.nullable(),
  rewards: z.array(reward),
  shop: z.array(z.object({ id: z.enum(['potion', 'die', 'upgrade', 'relic']), cost: num, sold: z.boolean() })),
  bargains: z.array(text),
  pot: num,
  won: z.boolean().nullable(),
  stats: z.object({ fights: num, turns: num, bloodRerolls: num, combos: z.record(text, num), doors: z.record(text, num) }),
  loot: z.array(text),
  afterLoot: phase.nullable(),
});

/** One step per version: migrations[n] turns the state of a version-n save into version n+1. None yet; version 1 is the first. */
const migrations: Array<(old: Record<string, unknown>) => Record<string, unknown>> = [];

/** Upgrades the state inside a save file step by step. Throws on anything it cannot read, a save from the future included. */
export function migrateSpireSave(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) throw new Error('spire save is not an object');
  const file = raw as Record<string, unknown>;
  let version = file['saveVersion'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) throw new Error('spire save has no version');
  if (version > SPIRE_SAVE_VERSION) throw new Error(`spire save is from a newer build (v${version})`);
  let state = file['state'];
  if (typeof state !== 'object' || state === null) throw new Error('spire save has no state');
  while (version < SPIRE_SAVE_VERSION) {
    const step = migrations[version - 1];
    if (!step) throw new Error(`no spire migration from v${version}`);
    state = step(state as Record<string, unknown>);
    version++;
  }
  return state;
}

/** True when everything the state names (heroes, dice, relics, items, enemies, slots) still exists in the game's data. */
function refsResolve(content: SpireContent, state: SpireState): boolean {
  const known = (table: Record<string, unknown>, id: string): boolean => Object.hasOwn(table, id);
  const slotOk = (ref: { hero: number; slot: number }): boolean => {
    const hero = state.team[ref.hero];
    return hero !== undefined && ref.slot < (content.heroes[hero.id]?.slots.length ?? 0);
  };
  const { rules } = content;
  if (state.floor > rules.floors) return false;
  for (const hero of state.team) {
    const def = content.heroes[hero.id];
    if (!def || hero.levels.length !== def.slots.length || (hero.item !== null && !known(content.items, hero.item))) return false;
  }
  const bargainIds = content.bargains.map((b) => b.id);
  const reference =
    state.dice.every((die) => known(content.dice, die.type)) &&
    state.relics.every((id) => known(content.relics, id)) &&
    state.loot.every((id) => known(content.items, id)) &&
    state.bargains.every((id) => bargainIds.includes(id)) &&
    state.rewards.every((r) => (r.kind === 'die' ? known(content.dice, r.die) : r.kind === 'relic' ? known(content.relics, r.relic) : r.kind === 'hero' ? known(content.heroes, r.hero) : r.kind === 'upgrade' ? slotOk(r) : true));
  if (!reference) return false;
  const { combat: fight } = state;
  if (fight) {
    const ok = fight.enemies.every((e) => known(content.enemies, e.id)) && fight.pool.every((die) => known(content.dice, die.type) && (die.slot === null || slotOk(die.slot))) && fight.sealed.every(slotOk);
    if (!ok) return false;
  }
  // A phase whose screen has nothing to show would leave the player stuck, so it counts as damage too.
  switch (state.phase) {
    case 'combat': return fight !== null && fight.enemies.length > 0;
    case 'door': return state.doors.length > 0;
    case 'reward': return state.rewards.length > 0;
    case 'shop': return state.shop.length > 0;
    case 'loot': return state.loot.length > 0;
    default: return true;
  }
}

/** Reads a spire-run.json. Anything missing, damaged, outdated beyond repair, from the future or no longer matching the game's data gives null. */
export function parseSpireSave(content: SpireContent, fileText: string | null): SpireState | null {
  if (fileText === null) return null;
  try {
    const parsed = stateSchema.safeParse(migrateSpireSave(JSON.parse(fileText)));
    if (!parsed.success) return null;
    // The schema output has the same shape as SpireState; it only cannot say which strings are ids.
    const state = parsed.data as SpireState;
    // A finished run is never offered, same as the board mode.
    return state.phase === 'ended' || !refsResolve(content, state) ? null : state;
  } catch {
    return null;
  }
}

export function serializeSpireSave(state: SpireState): string {
  return JSON.stringify({ saveVersion: SPIRE_SAVE_VERSION, state });
}

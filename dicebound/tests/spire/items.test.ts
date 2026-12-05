import { describe, expect, it } from 'vitest';
import { loadSpireContent, type SpireContent } from '../../src/data/spireContent';
import { IllegalActionError } from '../../src/sim/apply';
import { applySpireAction, createSpireRun } from '../../src/sim/spire/apply';
import { playSpireRun, smartSpireBot } from '../../src/sim/spire/bot';
import { slotPips } from '../../src/sim/spire/items';
import type { FightKind, SpireAction, SpireEvent, SpireState } from '../../src/sim/spire/types';

const content = loadSpireContent();
const { rules } = content;
const LONG = 120_000;
const TOUGH = 1000;

/** Content where every normal enemy drops, so loot tests do not hang on luck. */
const generous: SpireContent = { ...content, rules: { ...rules, loot: { ...rules.loot, chance: { ...rules.loot.chance, normal: 1 } } } };

type Of<T extends SpireEvent['type']> = Extract<SpireEvent, { type: T }>;
const all = <T extends SpireEvent['type']>(events: SpireEvent[], type: T): Of<T>[] => events.filter((event): event is Of<T> => event.type === type);

function play(state: SpireState, actions: SpireAction[], using: SpireContent = content): { state: SpireState; events: SpireEvent[] } {
  const events: SpireEvent[] = [];
  let current = state;
  for (const action of actions) {
    const step = applySpireAction(using, current, action);
    current = step.state;
    events.push(...step.events);
  }
  return { state: current, events };
}

interface Arena { heroes?: string[]; enemies: string[]; hp?: number; dice: number[]; items?: (string | null)[]; kind?: FightKind }

/** A fight set up exactly: chosen enemies (weak hitters), chosen dice and held items. Dice uids start at 100. */
function arena({ heroes = ['warrior', 'mage', 'cleric'], enemies, hp = TOUGH, dice, items = [], kind = 'fight' }: Arena): SpireState {
  const state = structuredClone(createSpireRun(content, 1, { heroes }).state);
  if (!state.combat) throw new Error('not in a fight');
  state.combat.kind = kind;
  state.combat.turn = 1;
  state.combat.enemies = enemies.map((id, i) => ({ uid: 500 + i, id, hp, maxHp: hp, atk: 1, shield: 0, poison: 0, weakPct: 0, step: 0, charge: 0 }));
  state.combat.pool = dice.map((value, i) => ({ uid: 100 + i, type: 'bone', value, locked: false, slot: null }));
  state.team.forEach((hero, h) => { hero.item = items[h] ?? null; });
  return state;
}

const assign = (die: number, hero: number, slot: number): SpireAction => ({ type: 'assign', die, hero, slot });
const END: SpireAction = { type: 'endTurn' };
const enemyDamage = (events: SpireEvent[]): number => all(events, 'damage').filter((e) => e.side === 'enemy').reduce((sum, e) => sum + e.amount, 0);

/** Mage's blast hits everyone: three weak rats die to one 6, which wins the fight. */
function sweep(using: SpireContent, enemies = ['tomb_rat', 'tomb_rat', 'tomb_rat'], kind: FightKind = 'fight') {
  return play(arena({ enemies, hp: 1, dice: [6, 1, 1], kind }), [assign(100, 1, 0), END], using);
}

describe('drops', () => {
  it('are the same for the same seed', () => {
    const drops = (): Of<'drop'>[] => {
      const seen: Of<'drop'>[] = [];
      playSpireRun(content, 11, smartSpireBot, {}, 20000, (events) => seen.push(...all(events, 'drop')));
      return seen;
    };
    const first = drops();
    expect(first.length).toBeGreaterThan(0);
    expect(drops()).toEqual(first);
  }, LONG);
  it('come right after the death of the enemy that dropped them', () => {
    const { events } = sweep(generous);
    events.forEach((event, i) => {
      if (event.type === 'drop') expect(events[i - 1]).toEqual({ type: 'death', side: 'enemy', target: event.enemy });
    });
  });
  it('stop at the per-fight cap', () => {
    const { state, events } = sweep(generous);
    expect(all(events, 'death')).toHaveLength(3);
    expect(all(events, 'drop')).toHaveLength(rules.loot.maxPerFight);
    expect(state.loot).toHaveLength(rules.loot.maxPerFight);
  });
  it('never exceed the cap over whole runs', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      let inFight = 0;
      playSpireRun(content, seed, smartSpireBot, {}, 20000, (events) => {
        for (const event of events) {
          if (event.type === 'fightStart') inFight = 0;
          if (event.type === 'drop') inFight += 1;
          expect(inFight).toBeLessThanOrEqual(rules.loot.maxPerFight);
        }
      });
    }
  }, LONG);
  it('always come from elites and bosses, and are rare or better', () => {
    for (const [id, kind] of [['pit_boss', 'elite'], ['baron_snake_eyes', 'boss']] as const) {
      for (let seed = 0; seed < 20; seed += 1) {
        const state = arena({ enemies: [id], hp: 1, dice: [6, 1, 1], kind });
        state.rng = { seed, s: seed };
        const { events } = play(state, [assign(100, 1, 0), END]);
        const drop = all(events, 'drop');
        expect(drop).toHaveLength(1);
        expect(drop[0]?.rarity).not.toBe('common');
        expect(content.items[drop[0]?.item ?? '']?.rarity).toBe(drop[0]?.rarity);
      }
    }
  });
});

describe('the loot phase', () => {
  it('comes before the rewards and hands items out one at a time', () => {
    const won = sweep(generous).state;
    expect(won.phase).toBe('loot');
    expect(won.afterLoot).toBe('reward');
    const [a, b] = won.loot as [string, string];
    const equipped = play(won, [{ type: 'equipLoot', hero: 0 }], generous);
    expect(equipped.state.team[0]?.item).toBe(a);
    expect(equipped.events).toContainEqual({ type: 'equipped', hero: 0, item: a, replaced: null });
    expect(equipped.state.phase).toBe('loot');
    // Swapping sells what the hero held.
    const swapped = play(equipped.state, [{ type: 'equipLoot', hero: 0 }], generous);
    const sell = content.items[a]?.sell ?? 0;
    expect(swapped.state.team[0]?.item).toBe(b);
    expect(swapped.events).toContainEqual({ type: 'equipped', hero: 0, item: b, replaced: a });
    expect(swapped.events).toContainEqual({ type: 'sold', item: a, gold: sell });
    expect(swapped.events).toContainEqual({ type: 'gold', amount: sell, source: 'sold' });
    expect(swapped.state.gold).toBe(equipped.state.gold + sell);
    expect(swapped.state.phase).toBe('reward');
    expect(swapped.state.rewards.length).toBeGreaterThan(0);
    expect(swapped.state.afterLoot).toBeNull();
  });
  it('sells for gold, then moves on', () => {
    const won = sweep(generous).state;
    const value = won.loot.reduce((sum, id) => sum + (content.items[id]?.sell ?? 0), 0);
    const sold = play(won, [{ type: 'sellLoot' }, { type: 'sellLoot' }], generous).state;
    expect(sold.gold).toBe(won.gold + value);
    expect(sold.loot).toEqual([]);
    expect(sold.phase).toBe('reward');
  });
  it('skips straight to the rewards when nothing dropped', () => {
    const none: SpireContent = { ...content, rules: { ...rules, loot: { ...rules.loot, chance: { normal: 0, elite: 0, boss: 0 } } } };
    expect(sweep(none).state.phase).toBe('reward');
  });
  it('comes before the gamble after a boss', () => {
    const { state } = sweep(content, ['baron_snake_eyes'], 'boss');
    expect(state.phase).toBe('loot');
    expect(state.afterLoot).toBe('gamble');
    expect(play(state, [{ type: 'sellLoot' }]).state.phase).toBe('gamble');
  });
  it('lets a fallen hero take an item', () => {
    const won = structuredClone(sweep(generous).state);
    won.team[2]!.alive = false;
    expect(play(won, [{ type: 'equipLoot', hero: 2 }], generous).state.team[2]?.item).toBe(won.loot[0]);
  });
  it('refuses loot actions that make no sense', () => {
    const fight = arena({ enemies: ['tomb_rat'], dice: [3] });
    expect(() => play(fight, [{ type: 'equipLoot', hero: 0 }])).toThrow(IllegalActionError);
    expect(() => play(fight, [{ type: 'sellLoot' }])).toThrow(IllegalActionError);
    const won = sweep(generous).state;
    expect(() => play(won, [{ type: 'equipLoot', hero: 9 }], generous)).toThrow(IllegalActionError);
    expect(() => play(won, [{ type: 'equipLoot', hero: -1 }], generous)).toThrow(IllegalActionError);
    expect(() => play(won, [{ type: 'skipReward' }], generous)).toThrow(IllegalActionError);
  });
  it('survives JSON', () => {
    const won = play(sweep(generous).state, [{ type: 'equipLoot', hero: 1 }], generous).state;
    expect(JSON.parse(JSON.stringify(won))).toEqual(won);
  });
});

/** Warrior's slash (2 + 2 per pip) on one tough rat, with and without an item on the warrior. */
function slash(item: string | null, dice: number[], placed: [number, number, number][] = [[100, 0, 0]]) {
  return play(arena({ enemies: ['tomb_rat'], dice, items: [item] }), [...placed.map(([d, h, s]) => assign(d, h, s)), END]);
}

describe('item effects', () => {
  it('faceAs: a 1 counts as more pips', () => {
    expect(enemyDamage(slash(null, [1]).events)).toBe(4);
    expect(enemyDamage(slash('loaded_bone', [1]).events)).toBe(8);
    expect(enemyDamage(slash('loaded_bone', [2]).events)).toBe(6);
    expect(slotPips(content, { id: 'warrior', hp: 1, maxHp: 1, alive: true, levels: [1, 1], item: 'kings_loaded_die' }, [1, 2, 3])).toBe(15);
  });
  it('pips: every holder slot counts extra pips', () => {
    expect(enemyDamage(slash('whetstone', [3]).events)).toBe(enemyDamage(slash(null, [4]).events));
  });
  it('damagePct: the holder hits harder', () => {
    expect(enemyDamage(slash('iron_knuckles', [5]).events)).toBe(Math.round(12 * 1.2));
  });
  it('onDie: matching dice give shield or heal', () => {
    const shield = (item: string | null, value: number) => all(slash(item, [value]).events, 'shield').filter((e) => e.target === 0).map((e) => e.amount);
    expect(shield('oak_buckler', 4)).toEqual([3]);
    expect(shield('oak_buckler', 3)).toEqual([]);
    expect(shield('six_ward', 6)).toEqual([10]);
    const hurt = arena({ enemies: ['tomb_rat'], dice: [3], items: ['prayer_beads'] });
    hurt.team[2]!.hp = 10;
    const heals = all(play(hurt, [assign(100, 0, 0), END]).events, 'heal');
    expect(heals).toContainEqual({ type: 'heal', side: 'hero', target: 2, amount: 3 });
  });
  it('comboPct: only a turn with a combo is boosted', () => {
    const pair: [number, number, number][] = [[100, 0, 0], [101, 2, 0]];
    expect(enemyDamage(slash('jester_bell', [4, 4], pair).events)).toBeGreaterThan(enemyDamage(slash(null, [4, 4], pair).events));
    expect(enemyDamage(slash('jester_bell', [4]).events)).toBe(enemyDamage(slash(null, [4]).events));
  });
  it('opener: the holder fires twice on the first turn only', () => {
    const slots = (state: SpireState) => all(play(state, [assign(100, 0, 0), END]).events, 'slot').length;
    expect(slots(arena({ enemies: ['tomb_rat'], dice: [3], items: ['quick_draw'] }))).toBe(2);
    const later = arena({ enemies: ['tomb_rat'], dice: [3], items: ['quick_draw'] });
    later.combat!.turn = 2;
    expect(slots(later)).toBe(1);
  });
  it('goldPerDie: gold for each die on the holder', () => {
    expect(all(slash('golden_glove', [3]).events, 'gold')).toContainEqual({ type: 'gold', amount: 3, source: 'item' });
  });
  it('teamMods: team bonuses while the holder stands, and nothing once it falls', () => {
    const rerolls = (alive: boolean) => {
      const state = arena({ enemies: ['tomb_rat'], dice: [3], items: [null, 'lucky_coin'] });
      state.team[1]!.alive = alive;
      return play(state, [END]).state.combat?.freeRerolls;
    };
    expect(rerolls(true)).toBe(rules.freeRerolls + 1);
    expect(rerolls(false)).toBe(rules.freeRerolls);
  });
  it('a fallen holder counts its dice plainly', () => {
    const hero = { id: 'warrior', hp: 0, maxHp: 1, alive: false, levels: [1, 1], item: 'star_sigil' };
    expect(slotPips(content, hero, [1, 2])).toBe(3);
    expect(slotPips(content, { ...hero, alive: true }, [1, 2])).toBe(6);
  });
});

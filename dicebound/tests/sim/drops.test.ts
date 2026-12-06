import { describe, expect, it } from 'vitest';
import { RAW_CONTENT, type Content } from '../../src/data/content';
import { RARITIES } from '../../src/data/gameSchema';
import { applyAction } from '../../src/sim/apply';
import type { EnemyState, GameEvent, RunState, UnitState } from '../../src/sim/types';
import { content, contentWith, eventsOf, forceMove, play, start } from './helpers';

const TRAP_TILE = 3;
const BAZAAR_TILE = 14;

type RawItems = typeof RAW_CONTENT.items & { drops: Record<string, unknown> };
/** items.json with its drop table patched. */
function dropsWith(drops: Record<string, unknown>): Content {
  const items = structuredClone(RAW_CONTENT.items) as RawItems;
  return contentWith({ items: { ...items, drops: { ...items.drops, ...drops } } });
}
/** Every star row rolls one rarity only. */
const onlyRarity = (rarity: string): Array<Record<string, number>> => [1, 2, 3].map(() => Object.fromEntries(RARITIES.map((r) => [r, r === rarity ? 100 : 0])));

const weak = (uid: number): EnemyState => ({ uid, monsterId: 'sand_wolf', hp: 1, maxHp: 1, atk: 0, armor: 0, age: 0, windingUp: false, enraged: false, charge: 0, poison: 0 });
const hero = (): UnitState => ({ uid: 1, unitId: 'warrior', xp: 7, tier: 3, hp: 99999, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null, equipment: { weapon: null, armor: null, accessory: null } });
const dropsFrom = (events: GameEvent[], source: string): Array<Extract<GameEvent, { type: 'ItemDropped' }>> => eventsOf(events, 'ItemDropped').filter((e) => e.source === source);

describe('drop sources', () => {
  it('a won wave drops by its chance', () => {
    const sure = dropsWith({ wave: { chance: 1, stars: 1 } });
    const never = dropsWith({ wave: { chance: 0, stars: 1 } });
    const setup = (using: Content): RunState => ({ ...start(4, using), team: [hero()], enemies: [weak(900)] });
    const won = forceMove(setup(sure), TRAP_TILE, sure).events;
    expect(eventsOf(won, 'WaveCleared')).toHaveLength(1);
    expect(dropsFrom(won, 'wave')).toHaveLength(1);
    expect(dropsFrom(forceMove(setup(never), TRAP_TILE, never).events, 'wave')).toHaveLength(0);
  });

  it('a won gate always drops, on its boosted row', () => {
    const using = dropsWith({ weightsByStars: onlyRarity('common'), gate: { elite: { stars: 2, steps: 1 }, boss: { stars: 3, steps: 2 } } });
    const base = start(2, using);
    const state = { ...base, position: base.board.length - 1, team: [hero()] };
    const { events } = forceMove(state, 1, using);
    expect(eventsOf(events, 'GateFightEnded')[0]?.won).toBe(true);
    const kind = using.laps[0]?.gate.kind ?? 'elite';
    const steps = using.items.drops.gate[kind].steps;
    expect(dropsFrom(events, 'gate').map((e) => e.item.rarity)).toEqual([RARITIES[steps]]);
  });

  it('a lost gate drops nothing', () => {
    const base = start(2);
    const frail = { ...hero(), tier: 1, xp: 0, hp: 1 };
    const { events } = forceMove({ ...base, position: base.board.length - 1, team: [frail] }, 1);
    expect(eventsOf(events, 'GateFightEnded')[0]?.won).toBe(false);
    expect(dropsFrom(events, 'gate')).toEqual([]);
  });

  it('the bazaar shelves equipment priced by rarity, and buying it hands it over', () => {
    const using = dropsWith({ weightsByStars: onlyRarity('rare') });
    const landed = forceMove({ ...start(1, using), gold: 999, enemies: [weak(900)], position: BAZAAR_TILE - 1 }, 1, using);
    const offers = landed.state.shop.filter((offer) => offer.item !== null);
    expect(offers).toHaveLength(using.items.drops.bazaarCountByStars[0] ?? 0);
    const offer = offers[0];
    if (!offer?.item) throw new Error('no gear on the shelf');
    expect(offer.item.rarity).toBe('rare');
    expect(offer.cost).toBe(using.items.drops.bazaarPrice.rare);
    const index = landed.state.shop.indexOf(offer);
    const { state, events } = play(landed.state, [{ type: 'buy', index }], using);
    expect(state.gold).toBe(landed.state.gold - offer.cost);
    expect(dropsFrom(events, 'shop').map((e) => e.item)).toEqual([offer.item]);
    const owned = [...state.inventory, ...state.team.flatMap((u) => Object.values(u.equipment))].some((i) => i?.id === offer.item?.id);
    expect(owned).toBe(true);
  });

  it('a landing drop is worn straight away by a unit with the slot free', () => {
    const base = start(7);
    const index = base.board.findIndex((t) => t.tileId === 'recruit_knight');
    const rolled = applyAction(content, { ...base, rollHistory: [] }, { type: 'roll' }).state;
    const { state, events } = play({ ...rolled, dropOmen: 0, forceDice: 1, rollHistory: [] }, [{ type: 'forceDie', face: index - rolled.position }]);
    const drop = dropsFrom(events, 'tile')[0];
    if (!drop) throw new Error('nothing dropped');
    const equipped = eventsOf(events, 'ItemEquipped').find((e) => e.item.id === drop.item.id);
    expect(equipped?.auto).toBe(true);
    expect(state.team.find((u) => u.uid === equipped?.uid)?.equipment[drop.item.slot]).toEqual(drop.item);
  });
});

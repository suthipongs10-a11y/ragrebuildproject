import { describe, expect, it } from 'vitest';
import type { SignatureDef } from '../../src/data/signatureSchema';
import { unitStats } from '../../src/sim/stats';
import { createRngState } from '../../src/sim/rng';
import type { EnemyState, GameEvent, RunState } from '../../src/sim/types';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';

/** Boss signature moves (monsters.json `signature`, docs/BOSS_SKILLS.md). */

const SIGNED = ['stone_golem', 'swamp_witch', 'fire_dragon', 'dice_demon', 'dice_demon_awakened', 'baron_snake_eyes', 'grand_mechanism', 'fortuna', 'storm_tyrant', 'storm_tyrant_awakened'];
const OWN_MECHANICS = ['brannoch', 'kaldrith', 'brinegrave'];
const TOUGH = 99999;

function sig(monsterId: string): SignatureDef {
  const s = content.monsters[monsterId]?.signature;
  if (!s) throw new Error(`${monsterId} has no signature`);
  return s;
}

/** An arena against one boss that will not fall, set so its next turn is the wind-up. */
function bossArena(monsterId: string, team: string[], seed = 1, map?: string): { state: RunState; boss: EnemyState } {
  const state = arena('normal', team, [monsterId]);
  if (map) state.map = map;
  state.rng = createRngState(seed);
  const boss = enemyOf(state);
  boss.hp = boss.maxHp = TOUGH;
  boss.age = sig(monsterId).period - 2;
  return { state, boss };
}

/** Plays the wind-up round and the round of the move. */
function windAndCast(state: RunState): { windup: GameEvent[]; cast: GameEvent[] } {
  const windup = round(state, 1);
  const cast = round(state, 2);
  return { windup, cast };
}

const bossHits = (events: GameEvent[], uid: number) => eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'enemy' && e.source === uid);

describe('boss signature data', () => {
  it('the eight bosses carry a signature in place of the shared special; the others keep theirs', () => {
    for (const id of SIGNED) {
      expect(content.monsters[id]?.signature, id).toBeDefined();
      expect(content.monsters[id]?.special, id).toBeUndefined();
    }
    for (const id of OWN_MECHANICS) expect(content.monsters[id]?.signature, id).toBeUndefined();
  });
});

describe('Rockfall (stone golem)', () => {
  it('the wind-up marks two different heroes, and the boulders land on exactly those', () => {
    const { state, boss } = bossArena('stone_golem', ['knight', 'warrior', 'mage', 'archer']);
    const { windup, cast } = windAndCast(state);
    const warn = eventsOf(windup, 'BossWindup')[0];
    expect(warn).toMatchObject({ uid: boss.uid, move: 'rockfall' });
    const marks = warn?.targets ?? [];
    expect(new Set(marks).size).toBe(2);
    expect(bossHits(windup, boss.uid)).toHaveLength(0);
    expect(eventsOf(cast, 'BossSpecial')).toEqual([{ type: 'BossSpecial', uid: boss.uid, move: 'rockfall' }]);
    expect(bossHits(cast, boss.uid).map((e) => e.target).sort()).toEqual([...marks].sort());
    expect(boss.marks).toBeUndefined();
  });

  it('the marks follow the seed', () => {
    const marksFor = (seed: number): number[] => eventsOf(round(bossArena('stone_golem', ['knight', 'warrior', 'mage', 'archer', 'cleric'], seed).state), 'BossWindup')[0]?.targets ?? [];
    expect(marksFor(7)).toEqual(marksFor(7));
    const seen = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => marksFor(seed).join(',')));
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('Hex Cauldron (swamp witch)', () => {
  it('poisons every hero, then heals the witch for each one poisoned', () => {
    const { state, boss } = bossArena('swamp_witch', ['knight', 'warrior', 'cleric']);
    boss.hp = Math.floor(TOUGH / 2);
    const { cast } = windAndCast(state);
    const move = sig('swamp_witch').move;
    if (move.kind !== 'brew') throw new Error('expected a brew');
    const poisoned = state.team.filter((u) => u.hp > 0 && u.poison > 0).length;
    expect(poisoned).toBe(3);
    expect(new Set(eventsOf(cast, 'PoisonApplied').map((e) => e.uid))).toEqual(new Set([1, 2, 3]));
    const healed = eventsOf(cast, 'EnemyHealed').filter((e) => e.target === boss.uid);
    expect(healed.map((e) => e.amount)).toContain(Math.round((TOUGH * move.healPctPerPoisoned * poisoned) / 100));
  });
});

describe('Inferno Breath (fire dragon)', () => {
  it('sweeps front to back, each hero taking less, then the ground burns for the next rounds', () => {
    const { state, boss } = bossArena('fire_dragon', ['warrior', 'warrior', 'warrior']);
    const { cast } = windAndCast(state);
    const hits = bossHits(cast, boss.uid);
    expect(hits.map((e) => e.target)).toEqual([1, 2, 3]);
    const dealt = hits.map((e) => e.damage + e.absorbed);
    expect(dealt[0]).toBeGreaterThan(dealt[1] ?? 0);
    expect(dealt[1]).toBeGreaterThan(dealt[2] ?? 0);
    const move = sig('fire_dragon').move;
    if (move.kind !== 'sweep') throw new Error('expected a sweep');
    expect(eventsOf(cast, 'PoolLaid')).toEqual([{ type: 'PoolLaid', uid: boss.uid, ...move.burn }]);
    const next = round(state, 3);
    expect(eventsOf(next, 'UnitBurned').filter((e) => e.source === 'pool').map((e) => e.uid)).toEqual([1, 2, 3]);
  });
});

describe('Loaded Dice (dice demon)', () => {
  it('phase 1 rolls one die and hits every hero by its face', () => {
    const { state, boss } = bossArena('dice_demon', ['warrior', 'mage', 'archer']);
    const { cast } = windAndCast(state);
    const rolled = eventsOf(cast, 'BossRolled');
    expect(rolled).toHaveLength(1);
    const faces = rolled[0]?.faces ?? [];
    expect(faces).toHaveLength(1);
    expect(faces[0]).toBeGreaterThanOrEqual(1);
    expect(faces[0]).toBeLessThanOrEqual(6);
    expect(bossHits(cast, boss.uid).map((e) => e.target)).toEqual([1, 2, 3]);
    expect(bossHits(cast, boss.uid).every((e) => e.area)).toBe(true);
  });

  it('phase 2 rolls two dice and drops the sum on the front hero alone', () => {
    const { state, boss } = bossArena('dice_demon_awakened', ['knight', 'mage', 'archer']);
    const { cast } = windAndCast(state);
    expect(eventsOf(cast, 'BossRolled')[0]?.faces).toHaveLength(2);
    expect(bossHits(cast, boss.uid).map((e) => e.target)).toEqual([1]);
  });
});

describe('Coin Toss (Baron Snake-Eyes)', () => {
  it('heads hits the front hero hard; tails cuts the purse and hits everyone', () => {
    const outcomes = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const { state, boss } = bossArena('baron_snake_eyes', ['knight', 'mage', 'archer'], seed, 'gale_road');
      state.gold = 120;
      const { cast } = windAndCast(state);
      const toss = eventsOf(cast, 'BossRolled')[0];
      outcomes.add(toss?.outcome ?? '');
      const stolen = eventsOf(cast, 'GoldChanged').filter((e) => e.reason === 'stolen');
      if (toss?.outcome === 'heads') {
        expect(bossHits(cast, boss.uid).map((e) => e.target)).toEqual([1]);
        expect(stolen).toEqual([]);
      } else {
        expect(bossHits(cast, boss.uid).map((e) => e.target)).toEqual([1, 2, 3]);
        const move = sig('baron_snake_eyes').move;
        if (move.kind !== 'coin') throw new Error('expected a coin');
        expect(stolen.map((e) => e.delta)).toEqual([-Math.max(move.stealMin, Math.round((120 * move.stealPct) / 100))]);
      }
    }
    expect(outcomes).toEqual(new Set(['heads', 'tails']));
  });

  it('tails takes at least the minimum and never more than the purse holds', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const { state } = bossArena('baron_snake_eyes', ['knight'], seed, 'gale_road');
      state.gold = 3;
      const { cast } = windAndCast(state);
      if (eventsOf(cast, 'BossRolled')[0]?.outcome !== 'tails') continue;
      expect(eventsOf(cast, 'GoldChanged').filter((e) => e.reason === 'stolen').map((e) => e.delta)).toEqual([-3]);
      expect(state.gold).toBe(0);
      return;
    }
    throw new Error('no tails in 12 seeds');
  });
});

describe('Gear Grinder (Grand Mechanism)', () => {
  it('grinds the two front-most heroes, past their armor', () => {
    const { state, boss } = bossArena('grand_mechanism', ['knight', 'warrior', 'archer'], 1, 'gale_road');
    const { cast } = windAndCast(state);
    const hits = bossHits(cast, boss.uid);
    expect(hits.map((e) => e.target)).toEqual([1, 2]);
    const knight = state.team[0];
    if (!knight) throw new Error('no knight');
    const { def, armor } = unitStats(content, state, knight);
    expect(armor).toBeGreaterThan(0);
    const move = sig('grand_mechanism').move;
    if (move.kind !== 'front_strike') throw new Error('expected a front strike');
    const raw = Math.round((boss.atk * move.atkPct) / 100);
    const first = hits[0];
    expect((first?.damage ?? 0) + (first?.absorbed ?? 0)).toBe(Math.max(content.rules.minDamage, Math.round(raw * (1 - def / 100))));
  });
});

describe('Wheel of Fate (Fortuna)', () => {
  it('the sun empowers and shields Fortuna; the skull drains and marks every hero', () => {
    const outcomes = new Set<string>();
    for (let seed = 1; seed <= 12; seed++) {
      const { state, boss } = bossArena('fortuna', ['knight', 'mage', 'archer'], seed, 'gale_road');
      const { cast } = windAndCast(state);
      const spin = eventsOf(cast, 'BossRolled')[0];
      expect(spin?.faces[0]).toBeGreaterThanOrEqual(0);
      expect(spin?.faces[0]).toBeLessThan(8);
      outcomes.add(spin?.outcome ?? '');
      if (spin?.outcome === 'sun') {
        expect(eventsOf(cast, 'EnemySurged').map((e) => e.uid)).toEqual([boss.uid]);
        expect(eventsOf(cast, 'EnemyShielded')).toHaveLength(1);
      } else {
        expect(eventsOf(cast, 'UnitMarked').map((e) => e.uid)).toEqual([1, 2, 3]);
        expect(state.team.every((u) => u.charge === 0)).toBe(true);
      }
    }
    expect(outcomes).toEqual(new Set(['sun', 'skull']));
  });
});

describe('Lightning Column (Storm Tyrant)', () => {
  it('marks the back-most two at the wind-up and strikes them', () => {
    const { state, boss } = bossArena('storm_tyrant', ['knight', 'warrior', 'mage', 'archer'], 1, 'gale_road');
    state.wind = { current: 'tailwind', forecast: 'headwind' };
    const { windup, cast } = windAndCast(state);
    expect(eventsOf(windup, 'BossWindup')[0]).toMatchObject({ move: 'lightning_column', targets: [3, 4] });
    expect(bossHits(cast, boss.uid).map((e) => e.target)).toEqual([3, 4]);
  });

  it('awakened, three columns fall on the back-most three', () => {
    const { state, boss } = bossArena('storm_tyrant_awakened', ['knight', 'warrior', 'mage', 'archer'], 1, 'gale_road');
    const { windup, cast } = windAndCast(state);
    expect(eventsOf(windup, 'BossWindup')[0]?.targets).toEqual([2, 3, 4]);
    expect(bossHits(cast, boss.uid).map((e) => e.target)).toEqual([2, 3, 4]);
  });
});

import { describe, expect, it } from 'vitest';
import type { MechanicsDef, MonsterDef } from '../../src/data/gameSchema';
import { chargeUnit } from '../../src/sim/charge';
import { castEnemyEffects, planTargets } from '../../src/sim/skills';
import { hitEnemy, woundEnemy } from '../../src/sim/strike';
import { createRng } from '../../src/sim/rng';
import { formation } from '../../src/sim/team';
import type { EnemyState, GameEvent, RunState } from '../../src/sim/types';
import { arena, enemyOf, round } from './arena';
import { content, eventsOf } from './helpers';

const TEAM = ['knight', 'warrior', 'archer', 'mage'];

function monster(id: string): MonsterDef {
  const def = content.monsters[id];
  if (!def) throw new Error(`no monster ${id}`);
  return def;
}
function mechanics(id: string): MechanicsDef {
  const m = monster(id).mechanics;
  if (!m) throw new Error(`${id} has no mechanics`);
  return m;
}
function move(id: string, moveId: string) {
  const found = mechanics(id).periodic?.find((p) => p.id === moveId);
  if (!found) throw new Error(`${id} has no move ${moveId}`);
  return found;
}

const TOUGH = 1_000_000;

/** An arena where nobody dies of plain hits (huge HP on both sides), so enemy behaviour can be read round by round. */
function idleTeam(monsters: string[]): RunState {
  const state = arena('normal', TEAM, monsters);
  for (const unit of state.team) unit.hp = 9999;
  for (const enemy of state.enemies) enemy.hp = enemy.maxHp = TOUGH;
  return state;
}

/** Plays rounds with the team's hits taken off the board (enemies healed back after each round). */
function enemyRounds(state: RunState, count: number): GameEvent[] {
  const events: GameEvent[] = [];
  for (let r = 1; r <= count; r++) {
    for (const e of state.enemies) e.hp = e.hp > 0 ? e.maxHp : 0;
    events.push(...round(state, r));
  }
  return events;
}

const hit = (state: RunState, target: EnemyState, raw: number, skill = false): GameEvent[] => {
  const events: GameEvent[] = [];
  const unit = state.team[1];
  if (!unit) throw new Error('no unit');
  hitEnemy(content, state, unit, target, raw, false, events, createRng(1), skill);
  return events;
};

describe('new effect vocabulary', () => {
  it('foe_most_charge picks the foe with the fullest gauge; ally_boss the boss on the caster side', () => {
    const effects = [{ kind: 'chill' as const, target: 'foe_most_charge' as const, pct: 100, rounds: 1 }, { kind: 'heal' as const, target: 'ally_boss' as const, maxHpPct: 2 }];
    const foes = [{ uid: 1, hp: 10, charge: 1 }, { uid: 2, hp: 10, charge: 3 }];
    const allies = [{ uid: 10, hp: 5 }, { uid: 11, hp: 5 }];
    const plan = planTargets(effects, allies[0] ?? { uid: 0, hp: 0 }, allies, foes, { front: () => foes[0], back: () => foes[1], weakest: () => allies[0], boss: () => allies[1] });
    expect(plan.map((p) => p.map((a) => a.uid))).toEqual([[2], [11]]);
  });

  it('chill halves charge gains (the fraction carries over) and wears off after its rounds', () => {
    const state = idleTeam(['frostrivet_imp']);
    const unit = state.team[1];
    if (!unit) throw new Error('no unit');
    unit.chill = { pct: 50, rounds: 2, carry: 0 };
    const events: GameEvent[] = [];
    chargeUnit(content, unit, 1, events);
    chargeUnit(content, unit, 1, events);
    expect(unit.charge).toBe(1);
    round(state, 1);
    round(state, 2);
    expect(unit.chill).toBeUndefined();
  });

  it('rally adds attack up to its cap, burn takes max-HP damage past shields, blast grows with molten tiles and halves on shields', () => {
    const state = idleTeam(['bellowsmith_golem', 'frostrivet_imp']);
    const golem = enemyOf(state);
    for (let i = 0; i < 5; i++) castEnemyEffects(content, state, golem, 'bellows_roar', move('bellowsmith_golem', 'bellows_roar').effects, []);
    const roar = move('bellowsmith_golem', 'bellows_roar').effects[0];
    if (roar?.kind !== 'rally') throw new Error('bellows_roar is a rally');
    expect(state.enemies.map((e) => e.atkBonusPct)).toEqual([roar.maxPct, roar.maxPct]);

    const unit = state.team[0];
    if (!unit) throw new Error('no unit');
    unit.shield = 50;
    const before = unit.hp;
    const burn: GameEvent[] = [];
    castEnemyEffects(content, state, golem, 'molten_core', [{ kind: 'burn', target: 'foe_front', maxHpPct: 10 }], burn);
    expect(eventsOf(burn, 'UnitBurned')[0]?.damage).toBe(before - unit.hp);
    expect(unit.shield).toBe(50);

    const blast = (molten: number, shield: number): number => {
      const s = arena('normal', ['knight'], ['kaldrith']);
      const k = s.team[0];
      if (!k) throw new Error('no unit');
      k.shield = shield;
      s.frostcrust = { burned: {}, moltenAtGate: molten };
      const evs: GameEvent[] = [];
      castEnemyEffects(content, s, enemyOf(s), 'eruption', [{ kind: 'blast', target: 'foe_all', atkPct: 400, perMoltenPct: 5, maxBonusPct: 25, shieldedPct: 50 }], evs);
      return eventsOf(evs, 'UnitAttacked').reduce((sum, e) => sum + e.damage + e.absorbed, 0);
    };
    expect(blast(2, 0)).toBeGreaterThan(blast(0, 0));
    expect(blast(9, 0)).toBe(blast(5, 0));
    expect(blast(0, 1)).toBeLessThan(blast(0, 0) * 0.6);
  });
});

describe('Cinderfrost monsters', () => {
  it('frostrivet_imp: every 3rd round hits the front unit and chills it', () => {
    const state = idleTeam(['frostrivet_imp']);
    const every = move('frostrivet_imp', 'rivet_strike').every;
    const events = enemyRounds(state, every);
    const casts = eventsOf(events, 'SkillCast').filter((e) => e.skillId === 'rivet_strike');
    expect(casts).toHaveLength(1);
    expect(eventsOf(events, 'UnitChilled').map((e) => [e.uid, e.pct])).toEqual([[state.team[0]?.uid, 50]]);
  });

  it('slagback_crawler: takes less damage until a skill hits it or its 3rd round is over', () => {
    const guard = mechanics('slagback_crawler').guard;
    if (!guard) throw new Error('slagback needs a guard');
    const state = idleTeam(['slagback_crawler']);
    const crawler = enemyOf(state);
    const dealt = (evs: GameEvent[]): number => eventsOf(evs, 'UnitAttacked')[0]?.damage ?? 0;
    const raw = 100 + crawler.armor;
    expect(dealt(hit(state, crawler, raw))).toBe(Math.round(100 * (1 - guard.pct / 100)));
    crawler.age = guard.untilRound;
    expect(dealt(hit(state, crawler, raw))).toBe(100);
    crawler.age = 0;
    expect(dealt(hit(state, crawler, raw, true))).toBe(100);
    expect(dealt(hit(state, crawler, raw))).toBe(100);
  });

  it('bellowsmith_golem: every 2nd round rallies every monster', () => {
    const state = idleTeam(['frostrivet_imp', 'bellowsmith_golem']);
    const events = enemyRounds(state, 2);
    expect(eventsOf(events, 'EnemyRallied').map((e) => e.uid).sort()).toEqual(state.enemies.map((e) => e.uid).sort());
  });

  it('rime_hound: every 2nd round bites the rearmost unit', () => {
    const state = idleTeam(['rime_hound']);
    const events = enemyRounds(state, 2);
    const cast = eventsOf(events, 'SkillCast').find((e) => e.skillId === 'rime_bite');
    const line = formation(content, state);
    expect(cast?.targets).toEqual([line[line.length - 1]?.uid]);
  });

  it('frostmote_magpie: flees after round 4 with dust from the largest pile; killed first it drops gem dust', () => {
    const state = idleTeam(['frostmote_magpie']);
    state.dust = { iron: 1, hide: 5, gem: 2 };
    const events = enemyRounds(state, 4);
    expect(eventsOf(events, 'MonsterFled')).toHaveLength(1);
    expect(eventsOf(events, 'DustStolen')).toEqual([{ type: 'DustStolen', uid: enemyOf(state).uid, dust: 'hide', amount: 2 }]);
    expect(state.dust).toEqual({ iron: 1, hide: 3, gem: 2 });
    expect(eventsOf(events, 'UnitDied')).toEqual([]);

    const killed = idleTeam(['frostmote_magpie']);
    const dead: GameEvent[] = [];
    woundEnemy(content, killed, enemyOf(killed), TOUGH, dead);
    expect(eventsOf(dead, 'DustGained')).toEqual([{ type: 'DustGained', dust: 'gem', amount: 3, source: 'kill' }]);
  });

  it('magma_cask_walker: its death leaves a pool that burns at round start for 3 rounds and refreshes instead of stacking', () => {
    const state = idleTeam(['magma_cask_walker', 'magma_cask_walker', 'rime_hound']);
    const pool = monster('magma_cask_walker').onDeath?.pool;
    if (!pool) throw new Error('needs a pool');
    woundEnemy(content, state, enemyOf(state, 0), TOUGH, []);
    woundEnemy(content, state, enemyOf(state, 1), TOUGH, []);
    expect(state.pool).toEqual({ maxHpPct: pool.maxHpPct, rounds: pool.rounds });
    const events = enemyRounds(state, pool.rounds + 1);
    const burns = eventsOf(events, 'UnitBurned').filter((e) => e.source === 'pool');
    expect(burns).toHaveLength(pool.rounds * state.team.length);
    expect(state.pool).toBeUndefined();
  });
});

describe('Brannoch Coldhammer', () => {
  const m = mechanics('brannoch');
  it('plates swallow whole hits and grow back on their beat', () => {
    const state = idleTeam(['brannoch']);
    const boss = enemyOf(state);
    expect(boss.plates).toBe(m.plates?.count);
    const hpBefore = boss.hp;
    const events = hit(state, boss, 500);
    expect(eventsOf(events, 'UnitAttacked')[0]?.damage).toBe(0);
    expect(boss.hp).toBe(hpBefore);
    expect(boss.plates).toBe((m.plates?.count ?? 0) - 1);
    const regen = enemyRounds(state, m.plates?.regenEvery ?? 0);
    // The team keeps hitting meanwhile: its hits strip plates, and one grows back on the beat.
    expect(eventsOf(regen, 'PlatesChanged').filter((e) => e.reason === 'regen')).toHaveLength(1);
    expect(eventsOf(regen, 'PlatesChanged').filter((e) => e.reason === 'block').length).toBeGreaterThan(0);
  });

  it('below half HP: plates break, the phase-change event fires, attack ramps to its cap and heat burns the team', () => {
    const state = idleTeam(['brannoch']);
    const boss = enemyOf(state);
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, Math.ceil(boss.maxHp * (1 - (m.phase2BelowPct ?? 0) / 100)), events);
    expect(eventsOf(events, 'BossPhaseChanged')).toEqual([{ type: 'BossPhaseChanged', uid: boss.uid, monsterId: 'brannoch', phase: 2 }]);
    expect(boss.plates).toBe(0);
    const later: GameEvent[] = [];
    for (let r = 1; r <= 8; r++) later.push(...round(state, r));
    const core = move('brannoch', 'molten_core').effects.find((e) => e.kind === 'rally');
    expect(boss.atkBonusPct).toBe(core?.kind === 'rally' ? core.maxPct : -1);
    expect(eventsOf(later, 'UnitBurned').length).toBeGreaterThanOrEqual(8 * state.team.length);
    expect(eventsOf(later, 'PlatesChanged').filter((e) => e.reason === 'regen')).toEqual([]);
  });
});

describe('Kaldrith, the Sleeping Sun', () => {
  const m = mechanics('kaldrith');
  const gate = (): RunState => idleTeam(['kaldrith', 'rime_pillar', 'rime_pillar', 'rime_pillar']);

  it('pillars hold a tenth of its HP, never attack, mend it each round and shelter it while any stands', () => {
    const fresh = arena('normal', TEAM, ['kaldrith', 'rime_pillar']);
    expect(Math.abs((fresh.enemies[1]?.maxHp ?? 0) - enemyOf(fresh).maxHp / 10)).toBeLessThanOrEqual(1);
    const state = gate();
    const boss = enemyOf(state);
    const pillars = state.enemies.slice(1);
    const pct = m.shelter?.pct ?? 0;
    const raw = 200 + boss.armor;
    expect(eventsOf(hit(state, boss, raw), 'UnitAttacked')[0]?.damage).toBe(Math.round(200 * (1 - pct / 100)));
    for (const p of pillars) p.hp = 0;
    expect(eventsOf(hit(state, boss, raw), 'UnitAttacked')[0]?.damage).toBe(200);

    const mend = gate();
    const k = enemyOf(mend);
    k.hp = Math.round(k.maxHp / 2);
    const before = k.hp;
    const events = round(mend, 1);
    const healed = eventsOf(events, 'EnemyHealed').filter((e) => e.target === k.uid);
    expect(healed).toHaveLength(3);
    const mendPct = move('rime_pillar', 'rime_mend').effects[0];
    expect(healed.map((e) => e.amount)).toEqual([0, 0, 0].map(() => Math.round((k.maxHp * (mendPct?.kind === 'heal' ? mendPct.maxHpPct : 0)) / 100)));
    expect(k.hp).toBeGreaterThan(before);
    const pillarHits = eventsOf(events, 'UnitAttacked').filter((e) => e.side === 'enemy' && mend.enemies.slice(1).some((p) => p.uid === e.source));
    expect(pillarHits).toEqual([]);
  });

  it('phase 1: Frost Breath every 3rd round chills the unit with the most charge completely', () => {
    const state = gate();
    const unit = state.team[2];
    if (unit) unit.charge = 2;
    const events = enemyRounds(state, move('kaldrith', 'frost_breath').every);
    expect(eventsOf(events, 'UnitChilled').map((e) => e.pct)).toEqual([100]);
  });

  it('below 60%: the phase-change event fires and Eruption hits every unit on its beat', () => {
    const state = gate();
    for (const p of state.enemies.slice(1)) p.hp = 0;
    const boss = enemyOf(state);
    const events: GameEvent[] = [];
    woundEnemy(content, state, boss, Math.ceil(boss.maxHp * (1 - (m.phase2BelowPct ?? 0) / 100)), events);
    expect(eventsOf(events, 'BossPhaseChanged')).toHaveLength(1);
    const later: GameEvent[] = [];
    for (let r = 1; r <= 6; r++) later.push(...round(state, r));
    const eruptions = eventsOf(later, 'SkillCast').filter((e) => e.skillId === 'eruption');
    expect(eruptions.length).toBeGreaterThanOrEqual(1);
    expect(eruptions[0]?.targets).toHaveLength(state.team.length);
    expect(eventsOf(later, 'SkillCast').filter((e) => e.skillId === 'frost_breath')).toEqual([]);
  });
});

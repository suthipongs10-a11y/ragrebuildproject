import type { Content } from '../data/content';
import type { MonsterDef } from '../data/gameSchema';
import { changeGold } from './instant';
import { mod } from './mods';
import { formation, poisonUnit, tierStats } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';
import { makeEnemy } from './waves';

const PERCENT = 100;

export const livingEnemies = (state: RunState): EnemyState[] => state.enemies.filter((e) => e.hp > 0);

function monsterDef(content: Content, enemy: EnemyState): MonsterDef {
  const def = content.monsters[enemy.monsterId];
  if (!def) throw new Error(`unknown monster "${enemy.monsterId}"`);
  return def;
}

/** Puts a new enemy on the field mid-fight, if there is room. */
function summon(content: Content, state: RunState, source: EnemyState, monsterId: string, events: GameEvent[]): void {
  if (livingEnemies(state).length >= content.rules.maxEnemies) return;
  const enemy = makeEnemy(content, state, monsterId);
  state.enemies.push(enemy);
  events.push({ type: 'MonsterSummoned', source: source.uid, enemy: { uid: enemy.uid, monsterId, hp: enemy.hp } });
}

/** Takes HP off an enemy. On death: bounty, then whatever it leaves behind (spawn, explosion, next boss phase). */
export function woundEnemy(content: Content, state: RunState, target: EnemyState, damage: number, events: GameEvent[]): void {
  if (target.hp <= 0) return;
  target.hp = Math.max(0, target.hp - damage);
  const def = monsterDef(content, target);
  if (target.hp > 0) {
    if (def.enrage && !target.enraged && target.hp <= (target.maxHp * def.enrage.belowPct) / PERCENT) {
      target.enraged = true;
      target.atk = Math.round(target.atk * (1 + def.enrage.atkPct / PERCENT));
      events.push({ type: 'EnemyEnraged', uid: target.uid });
    }
    return;
  }
  events.push({ type: 'UnitDied', side: 'enemy', uid: target.uid });
  changeGold(content, state, def.gold, 'kill', events);
  if (def.onDeath?.explode !== undefined) {
    events.push({ type: 'MonsterExploded', uid: target.uid });
    for (const unit of formation(content, state)) hitUnit(content, state, target, unit, def.onDeath.explode, true, events);
  }
  for (const monsterId of def.onDeath?.spawn ?? []) summon(content, state, target, monsterId, events);
}

export function hitUnit(content: Content, state: RunState, source: EnemyState, target: UnitState, raw: number, area: boolean, events: GameEvent[]): void {
  const armor = tierStats(content, target).armor + mod(content, state, 'teamArmor');
  const damage = Math.max(content.rules.minDamage, Math.round(raw) - armor);
  const absorbed = Math.min(target.shield, damage);
  target.shield -= absorbed;
  target.hp = Math.max(0, target.hp - (damage - absorbed));
  events.push({ type: 'UnitAttacked', side: 'enemy', source: source.uid, target: target.uid, damage: damage - absorbed, absorbed, area });
  if (target.hp === 0) events.push({ type: 'UnitDied', side: 'team', uid: target.uid });
  const thorns = mod(content, state, 'thorns');
  if (thorns > 0 && source.hp > 0) {
    events.push({ type: 'ThornsDamage', source: target.uid, target: source.uid, damage: thorns });
    woundEnemy(content, state, source, thorns, events);
  }
}

/** One enemy's turn: boss special cycle, then summon, heal or attack — whichever its kind does. */
export function enemyActs(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  const def = monsterDef(content, enemy);
  const line = formation(content, state);
  if (line.length === 0) return;
  const atk = enemy.atk * (1 + (state.turnState.enemyAtkPct + mod(content, state, 'enemyAtkPct')) / PERCENT);
  enemy.age++;

  if (def.special) {
    if (enemy.windingUp) {
      enemy.windingUp = false;
      events.push({ type: 'BossSpecial', uid: enemy.uid });
      for (const target of line) {
        hitUnit(content, state, enemy, target, atk * def.special.damageMultiplier, true, events);
        poisonUnit(content, target, def.special.poison ?? 0, events);
      }
      return;
    }
    // The round before the special is spent telegraphing it instead of attacking.
    if (enemy.age % def.special.period === def.special.period - 1) {
      enemy.windingUp = true;
      events.push({ type: 'BossWindup', uid: enemy.uid });
      return;
    }
  }
  if (def.summon && enemy.age % def.summon.every === 0) {
    const helper = def.summon.monster;
    if (livingEnemies(state).filter((e) => e.monsterId === helper).length < def.summon.max) {
      summon(content, state, enemy, helper, events);
      return;
    }
  }
  if (def.healAllies !== undefined) {
    const hurt = livingEnemies(state)
      .filter((ally) => ally.uid !== enemy.uid && ally.hp < ally.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || a.uid - b.uid)[0];
    if (hurt) {
      const amount = Math.min(hurt.maxHp - hurt.hp, Math.round(def.healAllies));
      hurt.hp += amount;
      events.push({ type: 'EnemyHealed', source: enemy.uid, target: hurt.uid, amount });
      return;
    }
  }
  const target = def.traits.includes('flying') ? line[line.length - 1] : line[0];
  if (!target) return;
  hitUnit(content, state, enemy, target, atk, false, events);
  poisonUnit(content, target, def.poison ?? 0, events);
  if (def.stealGold !== undefined) changeGold(content, state, -def.stealGold, 'stolen', events);
}

import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import { moltenAtGate } from './frostcrust';
import { reachEffect, takesCrowdControl } from './reachEffects';
import { hitHelper, isFieldHelper, type Foe } from './helperField';
import { enemyAttack, hitUnit } from './strike';
import { maxHp } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;
/** A chill lands mid-round: the round it lands in is counted on top of the rounds it lasts. */
const CHILL_LANDING_ROUND = 1;

const isUnit = (target: Foe | EnemyState): target is UnitState => 'unitId' in target && target.hp > 0;
const isMonster = (target: Foe | EnemyState): target is EnemyState => 'monsterId' in target && target.hp > 0;

/** Takes burn damage off a unit: past armor and shields, and it can kill. */
export function burnUnit(content: Content, state: RunState, unit: UnitState, pct: number, source: 'skill' | 'pool', events: GameEvent[]): void {
  if (unit.hp <= 0) return;
  const damage = Math.min(unit.hp, Math.max(1, Math.round((maxHp(content, state, unit) * pct) / PERCENT)));
  unit.hp -= damage;
  events.push({ type: 'UnitBurned', uid: unit.uid, damage, source });
  if (unit.hp === 0) events.push({ type: 'UnitDied', side: 'team', uid: unit.uid });
}

/** The monster effects beyond the original vocabulary: chill, rally, burn and blast here; mark, surge and reorder in reachEffects.ts. */
export function applyMonsterEffect(content: Content, state: RunState, caster: EnemyState, effect: SkillEffect, targets: Array<Foe | EnemyState>, events: GameEvent[]): void {
  switch (effect.kind) {
    case 'chill':
      for (const unit of targets.filter(isUnit)) {
        if (!takesCrowdControl(content, state, unit, 'chill', events)) continue;
        unit.chill = { pct: effect.pct, rounds: effect.rounds + CHILL_LANDING_ROUND, carry: unit.chill?.carry ?? 0 };
        events.push({ type: 'UnitChilled', uid: unit.uid, pct: effect.pct, rounds: effect.rounds });
      }
      return;
    case 'rally':
      for (const monster of targets.filter(isMonster)) {
        const before = monster.atkBonusPct ?? 0;
        const after = Math.min(effect.maxPct, before + effect.atkPct);
        if (after <= before) continue;
        monster.atkBonusPct = after;
        events.push({ type: 'EnemyRallied', uid: monster.uid, atkBonusPct: after });
      }
      return;
    case 'burn':
      for (const unit of targets.filter(isUnit)) burnUnit(content, state, unit, effect.maxHpPct, 'skill', events);
      return;
    case 'ward': {
      // Tops each shield up to the ward's size: a warder that keeps casting never builds a wall past it.
      const amounts: Array<{ uid: number; amount: number }> = [];
      for (const monster of targets.filter(isMonster)) {
        const amount = Math.round((monster.maxHp * effect.maxHpPct) / PERCENT) - (monster.shield ?? 0);
        if (amount <= 0) continue;
        monster.shield = (monster.shield ?? 0) + amount;
        amounts.push({ uid: monster.uid, amount });
      }
      if (amounts.length > 0) events.push({ type: 'EnemyShielded', amounts });
      return;
    }
    case 'blast': {
      const bonus = Math.min(effect.maxBonusPct, effect.perMoltenPct * moltenAtGate(state));
      const raw = (enemyAttack(content, state, caster) * effect.atkPct * (1 + bonus / PERCENT)) / PERCENT;
      for (const foe of targets) {
        if (foe.hp <= 0 || caster.hp <= 0) continue;
        if (isFieldHelper(foe)) hitHelper(content, caster, foe, raw, true, events);
        else if (isUnit(foe)) hitUnit(content, state, caster, foe, foe.shield > 0 ? (raw * effect.shieldedPct) / PERCENT : raw, true, events);
      }
      return;
    }
    default:
      reachEffect(content, state, caster, effect, targets, events);
      return;
  }
}

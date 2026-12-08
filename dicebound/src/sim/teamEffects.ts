import type { Content } from '../data/content';
import type { SkillEffect } from '../data/gameSchema';
import { mod } from './mods';
import { applyHeroEffect, pathShield, type CastMods } from './pathEffects';
import { heroPath } from './paths';
import type { Rng } from './rng';
import { hitEnemy, poisonEnemy, teamAttack } from './strike';
import { maxHp } from './team';
import type { EnemyState, GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;
/** Foe targets that reach more than one actor: their hits are area hits. */
export const AREA_TARGETS = new Set(['foe_all', 'foe_rest']);

/**
 * Lands one effect of a hero's cast (class skill, path skill or ultimate) on its planned targets. `all`: every effect
 * of the cast (a bolt reads its add-ons there); `mods`: what a dice synergy does to this cast.
 */
export function applyTeamEffect(content: Content, state: RunState, caster: UnitState, effect: SkillEffect, targets: Array<UnitState | EnemyState>, all: SkillEffect[], power: number, mods: CastMods, events: GameEvent[], rng: Rng): void {
  const units = targets.filter((t): t is UnitState => 'unitId' in t && t.hp > 0);
  switch (effect.kind) {
    case 'damage': {
      const raw = (teamAttack(content, state, caster) * effect.atkPct * power * mods.damageScale) / PERCENT;
      for (const target of targets) {
        if ('monsterId' in target && target.hp > 0) hitEnemy(content, state, caster, target, raw, AREA_TARGETS.has(effect.target), events, rng, true);
      }
      return;
    }
    case 'poison':
      for (const target of targets) if ('monsterId' in target) poisonEnemy(content, target, effect.stacks, events);
      return;
    case 'heal': {
      const boost = 1 + mod(content, state, 'healPct') / PERCENT;
      for (const unit of units) {
        const cap = maxHp(content, state, unit);
        const amount = Math.min(cap - unit.hp, Math.round((cap * effect.maxHpPct * power * boost) / PERCENT));
        if (amount <= 0) continue;
        unit.hp += amount;
        events.push({ type: 'UnitHealed', source: caster.uid, target: unit.uid, amount });
      }
      return;
    }
    case 'shield': {
      // Path shields stop at a cap; a class skill's shield stacks as it always did.
      const capped = heroPath(content, state, caster) !== undefined;
      const amounts = units.map((unit) => {
        const amount = Math.round((maxHp(content, state, unit) * effect.maxHpPct * power) / PERCENT);
        return { uid: unit.uid, amount: capped ? pathShield(content, state, unit, amount) : amount };
      });
      for (const { uid, amount } of amounts) {
        const unit = units.find((u) => u.uid === uid);
        if (unit) unit.shield += amount;
      }
      events.push({ type: 'TeamShielded', amounts });
      return;
    }
    case 'cleanse':
      for (const unit of units) unit.poison = 0;
      return;
    case 'taunt':
      caster.taunt = Math.max(caster.taunt, effect.attacks);
      events.push({ type: 'TauntApplied', uid: caster.uid, attacks: caster.taunt });
      return;
    default:
      // The path blocks (scorch, chill, bolt, ...); the schema keeps monster-only effects off hero skills.
      applyHeroEffect(content, state, caster, effect, targets, all, power, mods, events, rng);
      return;
  }
}

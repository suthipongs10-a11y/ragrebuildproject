import type { Content } from '../data/content';
import type { DewStar, EmberStar, HawkStar } from '../data/familiarSchema';
import { familiarDef, familiarsOf, releaseOrphans } from './familiars';
import { lowestBy } from './skills';
import { poisonEnemy } from './strike';
import { formation, maxHp } from './team';
import type { EnemyState, FieldFamiliar, GameEvent, RunState, UnitState } from './types';

const PERCENT = 100;

/**
 * Familiars in a fight. They have no body of their own: they ride the host's hits. Only a familiar whose hero stands
 * when the fight opens takes part (a fallen host's familiar sits the fight out). Ember adds fire and poison to every
 * hit; dew heals once after each attack that hit; hawk makes the first attack of the fight critical and adds to crits.
 */

/** Builds the fight's familiars (after letting go of any whose hero left the team). No field without one at work. */
export function fieldFamiliars(content: Content, state: RunState, events: GameEvent[]): void {
  releaseOrphans(state, events);
  const field: FieldFamiliar[] = [];
  for (const owned of familiarsOf(state)) {
    const host = state.team.find((unit) => unit.uid === owned.host);
    if (!host || host.hp <= 0) continue;
    field.push({ familiarId: owned.familiarId, kind: familiarDef(content, owned.familiarId).kind, host: host.uid, stars: owned.stars, attacked: false, swing: null });
  }
  if (field.length > 0) state.familiarField = field;
}

export function clearFamiliars(state: RunState): void {
  delete state.familiarField;
}

/** The familiar riding hero `uid` in this fight, if any. */
export const hostFamiliar = (state: RunState, uid: number): FieldFamiliar | undefined => state.familiarField?.find((f) => f.host === uid);

function starRow<T>(content: Content, familiar: FieldFamiliar): T {
  const rows = familiarDef(content, familiar.familiarId).stars as T[];
  const row = rows[Math.min(familiar.stars, rows.length) - 1];
  if (!row) throw new Error(`no star row for ${familiar.familiarId}`);
  return row;
}

/**
 * One action of `unit` (a plain attack, a skill, an extra action). With a familiar riding it, the action is a swing
 * the familiar watches: whatever needs "once per attack" happens as it ends, and only if it hit something.
 */
export function hostAction(content: Content, state: RunState, unit: UnitState, events: GameEvent[], act: () => void): void {
  const familiar = hostFamiliar(state, unit.uid);
  if (!familiar) return act();
  familiar.swing = { targets: [], crits: [], critBonus: 0, sureCrit: familiar.kind === 'hawk' && !familiar.attacked };
  act();
  endSwing(content, state, unit, familiar, events);
}

/** The hawk's sure crit: every hit of the host's first attack of the fight. */
export const sureCrit = (familiar: FieldFamiliar | undefined): boolean => familiar?.swing?.sureCrit === true;

/**
 * A host hit before armor, as `hitEnemy` would deal it (`raw`, times the crit multiplier on a crit), with what the
 * familiar adds: ember fire on every hit, hawk extra damage on crits. `bonus` is the part the familiar added.
 */
export function familiarHit(content: Content, familiar: FieldFamiliar, raw: number, crit: boolean): { raw: number; bonus: number } {
  const mult = crit ? content.items.critMultiplier : 1;
  const plain = raw * mult;
  if (familiar.kind === 'ember') {
    const total = raw * (1 + starRow<EmberStar>(content, familiar).firePct / PERCENT) * mult;
    return { raw: total, bonus: total - plain };
  }
  if (familiar.kind === 'hawk' && crit) {
    const total = plain * (1 + starRow<HawkStar>(content, familiar).critDmgPct / PERCENT);
    return { raw: total, bonus: total - plain };
  }
  return { raw: plain, bonus: 0 };
}

/** After one host hit has landed: noted for the end of the swing; ember shows its fire and poisons the target. */
export function afterHostHit(content: Content, familiar: FieldFamiliar, target: EnemyState, crit: boolean, bonus: number, events: GameEvent[]): void {
  const swing = familiar.swing;
  if (swing) {
    swing.targets.push(target.uid);
    if (crit) {
      swing.crits.push(target.uid);
      if (familiar.kind === 'hawk') swing.critBonus += bonus;
    }
  }
  if (familiar.kind !== 'ember') return;
  events.push({ type: 'FamiliarProc', familiarId: familiar.familiarId, hostUid: familiar.host, kind: 'ember', targets: [target.uid], amount: Math.round(bonus), first: false });
  poisonEnemy(content, target, starRow<EmberStar>(content, familiar).poisonStacks, events);
}

/** The swing is over: hawk names its crits, dew heals the weakest ally (only while the host still stands). */
function endSwing(content: Content, state: RunState, host: UnitState, familiar: FieldFamiliar, events: GameEvent[]): void {
  const swing = familiar.swing;
  familiar.swing = null;
  if (!swing || swing.targets.length === 0) return;
  familiar.attacked = true;
  if (familiar.kind === 'hawk' && swing.crits.length > 0) {
    const targets = swing.crits.filter((uid, i) => swing.crits.indexOf(uid) === i);
    events.push({ type: 'FamiliarProc', familiarId: familiar.familiarId, hostUid: host.uid, kind: 'hawk', targets, amount: Math.round(swing.critBonus), first: swing.sureCrit });
  }
  if (familiar.kind === 'dew' && host.hp > 0) dewHeal(content, state, host, familiar, events);
}

function dewHeal(content: Content, state: RunState, host: UnitState, familiar: FieldFamiliar, events: GameEvent[]): void {
  const ally = lowestBy(formation(content, state), (u) => u.hp / maxHp(content, state, u))[0];
  if (!ally) return;
  const cap = maxHp(content, state, ally);
  const amount = Math.min(cap - ally.hp, Math.round((cap * starRow<DewStar>(content, familiar).healPct) / PERCENT));
  if (amount <= 0) return;
  events.push({ type: 'FamiliarProc', familiarId: familiar.familiarId, hostUid: host.uid, kind: 'dew', targets: [ally.uid], amount, first: false });
  ally.hp += amount;
  events.push({ type: 'UnitHealed', source: host.uid, target: ally.uid, amount });
}

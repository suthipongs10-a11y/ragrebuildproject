import type { Content } from '../data/content';
import type { PathDef } from '../data/pathSchema';
import { chargeUnit } from './charge';
import { brandEnemy, burnEnemy, chillEnemy, isBossOrElite, scorch } from './pathEffects';
import { gainGauge, pathTrigger } from './pathGauge';
import { learnedPaths, primedPathOf } from './pathLearn';
import { heroPath, heroTrait, pathDef, pathsOn } from './paths';
import { classRoundEnd, classSynergyStart, classSynergyValue } from './pathClasses';
import { poisonedDeath } from './pathArcher';
import { emptyClassPathField, type PathField } from './pathTypes';
import { livingEnemies, targetableEnemies, woundEnemy } from './strike';
import { formation, maxHp } from './team';
import type { Combo, EnemyState, GameEvent, RunState, UnitState } from './types';

/**
 * The skill paths in a fight: what opens it (gate pip, dice synergies), what every hit and death asks of the paths,
 * the end-of-round ticks, and Frozen turns. Nothing here runs unless a class walks a path (state.pathField is set).
 */

const PERCENT = 100;

/** Classes that walk a path and have a hero on the team, with their active path. */
function walkedPaths(content: Content, state: RunState): PathDef[] {
  if (!pathsOn(content)) return [];
  return Object.entries(state.pathByClass ?? {})
    .filter(([unitId]) => state.team.some((u) => u.unitId === unitId))
    .map(([, pathId]) => pathDef(content, pathId));
}

const heroesOf = (content: Content, state: RunState, path: PathDef): UnitState[] => formation(content, state).filter((u) => u.unitId === path.class);

/**
 * The die the pawn moved with (null: a warp) and the combo it made prime the dice synergies of every walked path;
 * each one pays in the next fight (pathsFightStart).
 */
export function primePathSynergies(content: Content, state: RunState, value: number | null, combo: Combo | null, events: GameEvent[]): void {
  const doubled = combo === 'pair' || combo === 'triple';
  for (const path of walkedPaths(content, state)) {
    const syn = path.synergy;
    const primed = (state.pathPrimed ??= {});
    const prime = (key: string, amount: number): void => {
      primed[key] = amount;
      events.push({ type: 'PathSynergy', pathId: path.id, synergyId: syn.id, stage: 'primed', value: amount, uids: state.team.filter((u) => u.unitId === path.class).map((u) => u.uid) });
    };
    const rolled = value !== null && 'faces' in syn && syn.faces.includes(value);
    if (syn.kind === 'echo' && rolled) prime(path.id, syn.damagePct);
    else if (syn.kind === 'gauge' && rolled) prime(path.id, syn.pips);
    else if (syn.kind === 'crit' && doubled) prime(path.id, syn.critPct);
    else if (syn.kind === 'sun' && rolled) prime(path.id, syn.damagePct);
    else if (rolled && classSynergyValue(syn) !== undefined) prime(path.id, classSynergyValue(syn) ?? 0);
    else if (syn.kind === 'lantern' && rolled) prime(`${path.id}.lanterns`, Math.min(syn.max, (primed[`${path.id}.lanterns`] ?? 0) + 1));
    if (syn.kind === 'lantern' && doubled) prime(`${path.id}.pair`, syn.pairCharge);
    if (syn.kind === 'sun' && combo === 'triple') prime(`${path.id}.triple`, syn.tripleBrandRounds);
  }
}

/** A primed synergy belongs to its path: one of a learned path that is not active as the fight opens fizzles. */
function dropInactivePrimed(content: Content, state: RunState): void {
  const primed = state.pathPrimed;
  if (!primed) return;
  const inactive = Object.keys(content.paths.byClass).flatMap((unitId) => learnedPaths(state, unitId).filter((pathId) => pathId !== state.pathByClass?.[unitId]));
  for (const key of Object.keys(primed)) if (inactive.includes(primedPathOf(key))) delete primed[key];
}

/** A fight opens: the field is set up, gate fights add a pip, and primed synergies pay out. */
export function pathsFightStart(content: Content, state: RunState, gate: boolean, events: GameEvent[]): void {
  if (pathsOn(content)) dropInactivePrimed(content, state);
  const paths = walkedPaths(content, state);
  if (paths.length === 0) return;
  const field: PathField = { fired: [], critBonus: {}, echo: [], sun: [], vigils: [], action: null, castCrit: null, noCrit: false, kwa: emptyClassPathField() };
  state.pathField = field;
  const primed = (state.pathPrimed ??= {});
  for (const path of paths) {
    const heroes = heroesOf(content, state, path);
    if (gate) for (const hero of heroes) gainGauge(content, state, hero, content.paths.gauge.gateStart, 'gate', events);
    const syn = path.synergy;
    const uids = heroes.map((h) => h.uid);
    const fired = (value: number): void => {
      if (uids.length > 0) events.push({ type: 'PathSynergy', pathId: path.id, synergyId: syn.id, stage: 'fired', value, uids });
    };
    const value = primed[path.id];
    // Echo and sun wait for the first path skill of the fight (pathCastMods announces them); the others pay now.
    if (value !== undefined && heroes.length > 0) {
      if (syn.kind === 'echo') field.echo.push(...uids);
      else if (syn.kind === 'sun') field.sun.push(...uids);
      else fired(value);
      if (syn.kind === 'crit') for (const uid of uids) field.critBonus[String(uid)] = value;
      else if (syn.kind === 'gauge') for (const hero of heroes) gainGauge(content, state, hero, value, 'synergy', events);
      else classSynergyStart(content, state, path, heroes, value, gate, events);
    }
    if (syn.kind === 'lantern' && heroes.length > 0) lanterns(content, state, primed, path, syn.shieldPct, fired, events);
    const triple = primed[`${path.id}.triple`];
    if (gate && triple !== undefined && heroes[0]) {
      fired(triple);
      for (const enemy of livingEnemies(state)) brandEnemy(content, enemy, triple, heroes[0].uid, events);
      delete primed[`${path.id}.triple`];
    }
    delete primed[path.id];
  }
}

/** Lucky Lantern: each lit lantern shields the whole team; a rolled pair fills the clerics' gauges a little. */
function lanterns(content: Content, state: RunState, primed: Record<string, number>, path: PathDef, shieldPct: number, fired: (value: number) => void, events: GameEvent[]): void {
  const lit = primed[`${path.id}.lanterns`] ?? 0;
  if (lit > 0) {
    fired(lit);
    const amounts = formation(content, state).map((unit) => ({ unit, amount: Math.round((maxHp(content, state, unit) * shieldPct * lit) / PERCENT) }));
    for (const { unit, amount } of amounts) unit.shield += amount;
    events.push({ type: 'TeamShielded', amounts: amounts.map(({ unit, amount }) => ({ uid: unit.uid, amount })) });
  }
  const pair = primed[`${path.id}.pair`];
  if (pair !== undefined) {
    fired(pair);
    for (const hero of heroesOf(content, state, path)) chargeUnit(content, hero, pair, events);
  }
  delete primed[`${path.id}.lanterns`];
  delete primed[`${path.id}.pair`];
}

/** The fight is over: the field goes, and so does any surge on the team. */
export function pathsFightEnd(state: RunState, events: GameEvent[]): void {
  if (!state.pathField) return;
  classRoundEnd(state, events, true);
  delete state.pathField;
  for (const unit of state.team) {
    if (!unit.surge) continue;
    delete unit.surge;
    events.push({ type: 'PathStatusExpired', side: 'team', uid: unit.uid, status: 'surge' });
  }
}

/** Runs one hero action with the field knowing whose it is (Static Pips counts the first crit of an action). */
export function pathAction(state: RunState, unit: UnitState, act: () => void): void {
  const field = state.pathField;
  if (!field) return act();
  field.action = { uid: unit.uid, crit: false };
  act();
  field.action = null;
}

/** Crit chance a path adds to a hero's hit (a bolt or barrage in progress, Static Pips, Charged Sky); -1 = no crit at all. */
export function pathCritBonus(content: Content, state: RunState, unit: UnitState, skill: boolean): number {
  const field = state.pathField;
  if (!field) return 0;
  if (field.noCrit) return -1;
  const cast = skill && field.castCrit?.uid === unit.uid ? field.castCrit.pct : 0;
  const pips = skill ? 0 : (heroTrait(content, state, unit, 'static_pips')?.critPct ?? 0);
  return cast + pips + (field.critBonus[String(unit.uid)] ?? 0);
}

/** Extra damage (percent) a team hit does: a mark, a Frozen foe's shatter, and the traits that punish chill and brand. */
export function pathDamageAmp(content: Content, state: RunState, unit: UnitState, target: EnemyState, skill: boolean): number {
  let pct = (target.mark?.pct ?? 0) + (target.frozen ? content.paths.rules.frozen.shatterPct : 0);
  if (!skill && state.pathField) {
    if (target.chill) pct += heroTrait(content, state, unit, 'rimekiss')?.bonusPct ?? 0;
    if (target.brand) pct += heroTrait(content, state, unit, 'tithe')?.brandedBonusPct ?? 0;
    if (content.monsters[target.monsterId]?.traits.includes('flying')) pct += heroTrait(content, state, unit, 'watchlight')?.flyerBonusPct ?? 0;
  }
  return pct;
}

/** After a hero's hit landed: Static Pips and the crit pip, then the plain-hit traits (Hearthbrand, Rimekiss). */
export function pathOnHit(content: Content, state: RunState, unit: UnitState, target: EnemyState, crit: boolean, skill: boolean, events: GameEvent[]): void {
  const field = state.pathField;
  const path = field ? heroPath(content, state, unit) : undefined;
  if (!field || !path) return;
  if (crit && field.action?.uid === unit.uid && !field.action.crit) {
    field.action.crit = true;
    const pips = heroTrait(content, state, unit, 'static_pips');
    if (pips && unit.hp > 0) {
      events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: pips.id, targets: [unit.uid], amount: pips.charge });
      chargeUnit(content, unit, pips.charge, events);
    }
    pathTrigger(content, state, unit.uid, 'crit', events);
  }
  if (skill || target.hp <= 0) return;
  const brand = heroTrait(content, state, unit, 'hearthbrand');
  if (brand && target.scorch) {
    const pct = isBossOrElite(content, target) ? brand.bossBurnPct : brand.burnPct;
    events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: brand.id, targets: [target.uid], amount: pct });
    burnEnemy(content, state, target, pct, 'hearthbrand', events);
  }
  const kiss = heroTrait(content, state, unit, 'rimekiss');
  if (kiss && target.hp > 0) {
    events.push({ type: 'PathTraitTriggered', uid: unit.uid, pathId: path.id, traitId: kiss.id, targets: [target.uid], amount: kiss.chillPct });
    chillEnemy(target, kiss.chillPct, kiss.rounds, unit.uid, events);
  }
}

/** A monster died: a Scorch or brand on it may pay its hero a pip, and Wildfire passes the Scorch on. */
export function pathOnDeath(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): void {
  if (!state.pathField) return;
  const burning = enemy.scorch;
  if (burning) {
    pathTrigger(content, state, burning.source, 'scorched_death', events);
    const hero = state.team.find((u) => u.uid === burning.source);
    const next = targetableEnemies(state).filter((e) => !e.scorch).reduce<EnemyState | undefined>((top, e) => (top === undefined || e.hp > top.hp ? e : top), undefined);
    if (hero && next && heroTrait(content, state, hero, 'wildfire')) scorch(next, burning.pct, burning.rounds, burning.source, events, enemy.uid);
  }
  if (enemy.brand) pathTrigger(content, state, enemy.brand.source, 'branded_death', events);
  poisonedDeath(content, state, enemy, events);
}

/** A Frozen monster's turn is lost (and gives no charge); it is immune to Frozen for a while after. True when skipped. */
export function frozenSkip(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): boolean {
  const frozen = enemy.frozen;
  if (!frozen) return false;
  delete enemy.frozen;
  // The round it thaws in is counted on top.
  enemy.freezeImmune = content.paths.rules.frozen.immuneRounds + 1;
  events.push({ type: 'FrozenSkipped', uid: enemy.uid, source: frozen.source });
  events.push({ type: 'PathStatusExpired', side: 'enemy', uid: enemy.uid, status: 'frozen' });
  pathTrigger(content, state, frozen.source, 'frozen_skip', events);
  return true;
}

/** End of a round: Scorch burns (bosses and elites at a share), then every path status has one round less. */
export function pathRoundEnd(content: Content, state: RunState, events: GameEvent[]): void {
  if (!state.pathField) return;
  for (const enemy of livingEnemies(state)) {
    const burning = enemy.scorch;
    if (!burning) continue;
    const share = isBossOrElite(content, enemy) ? content.paths.rules.bossScorchPct / PERCENT : 1;
    const damage = Math.min(enemy.hp, Math.max(1, Math.round((enemy.maxHp * burning.pct * share) / PERCENT)));
    events.push({ type: 'PathStatusTicked', uid: enemy.uid, status: 'scorch', damage });
    woundEnemy(content, state, enemy, damage, events);
  }
  const expire = (enemy: EnemyState, status: 'scorch' | 'chill' | 'mark' | 'brand'): void => {
    const timed = enemy[status];
    if (!timed || --timed.rounds > 0) return;
    delete enemy[status];
    if (enemy.hp > 0) events.push({ type: 'PathStatusExpired', side: 'enemy', uid: enemy.uid, status });
  };
  for (const enemy of state.enemies) {
    for (const status of ['scorch', 'chill', 'mark', 'brand'] as const) expire(enemy, status);
    if (enemy.freezeImmune !== undefined && --enemy.freezeImmune <= 0) delete enemy.freezeImmune;
  }
  classRoundEnd(state, events);
  for (const unit of state.team) {
    if (!unit.surge || --unit.surge.rounds > 0) continue;
    delete unit.surge;
    events.push({ type: 'PathStatusExpired', side: 'team', uid: unit.uid, status: 'surge' });
  }
}

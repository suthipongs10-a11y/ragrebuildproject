// Skill Lab only (never imported by the game): builds lab fights with the real sim functions, the way the sim tests'
// arena does, and returns events for the real EventPlayer. Every step works on a clone and returns the new state.
import type { Content } from '../../data/content';
import type { DifficultyId } from '../../data/difficultySchema';
import { playRound } from '../../sim/battle';
import { pathAction, pathsFightEnd, pathsFightStart } from '../../sim/pathField';
import { tryUltimate } from '../../sim/pathCast';
import { gainGauge, gaugeOf } from '../../sim/pathGauge';
import { pathDef, syncPathSkills } from '../../sim/paths';
import { unitSkill } from '../../sim/charge';
import { createRng } from '../../sim/rng';
import { createRun } from '../../sim/run';
import { tryTeamCast } from '../../sim/skills';
import { maxHp } from '../../sim/team';
import type { GameEvent, RunState, UnitState } from '../../sim/types';
import { makeEnemy } from '../../sim/waves';
import { SKILL_LAB } from '../anim/skillLabTuning';

export interface LabStep {
  state: RunState;
  events: GameEvent[];
}

const FIRST_UID = 1;
const ENEMY_UID = 100;

/** The class that walks `pathId`, at the skill or empowered level, on a fresh lab field (full HP, fight field open). */
export function labArena(content: Content, pathId: string, empowered: boolean): RunState {
  const state = createRun(content, SKILL_LAB.seed, { difficulty: SKILL_LAB.difficulty as DifficultyId, modifiers: [], startCharmOffer: false }).state;
  state.team = SKILL_LAB.team.map((unitId, i): UnitState => ({
    uid: FIRST_UID + i, unitId, xp: 0, tier: SKILL_LAB.heroTier, hp: 0, shield: 0, poison: 0, rarity: 'common', charge: 0, taunt: 0, skillId: null,
    equipment: { weapon: null, armor: null, accessory: null },
  }));
  for (const unit of state.team) unit.hp = maxHp(content, state, unit);
  state.nextUid = ENEMY_UID;
  state.enemies = SKILL_LAB.enemies.map((id) => makeEnemy(content, state, id));
  const classId = pathDef(content, pathId).class;
  state.skillLevels = { ...state.skillLevels, [classId]: empowered ? SKILL_LAB.level.empowered : SKILL_LAB.level.skill };
  state.pathByClass = { ...state.pathByClass, [classId]: pathId };
  state.learnedPaths = { ...state.learnedPaths, [classId]: [pathId] };
  syncPathSkills(content, state);
  pathsFightStart(content, state, false, []);
  return state;
}

/** The same field with the class at the skill or empowered level (its path skill swapped as a level-up would). */
export function labLevel(content: Content, from: RunState, pathId: string, empowered: boolean): RunState {
  const state = structuredClone(from);
  state.skillLevels[pathDef(content, pathId).class] = empowered ? SKILL_LAB.level.empowered : SKILL_LAB.level.skill;
  syncPathSkills(content, state);
  return state;
}

/** True when the field still has every fighter standing (else the lab starts a fresh one). */
export const labFresh = (state: RunState): boolean => state.team.every((u) => u.hp > 0) && state.enemies.every((e) => e.hp > 0);

/** The hero walking `pathId` (the lab team has one of each class). */
export function labHero(content: Content, state: RunState, pathId: string): UnitState {
  const classId = pathDef(content, pathId).class;
  const hero = state.team.find((u) => u.unitId === classId);
  if (!hero) throw new Error(`lab team has no ${classId}`);
  return hero;
}

/** The hero's gauge filled and its path skill cast at once (the sim's own cast, as a full gauge in a fight does). */
export function labCast(content: Content, from: RunState, pathId: string): LabStep {
  const state = structuredClone(from);
  const hero = labHero(content, state, pathId);
  hero.charge = unitSkill(content, hero)?.charge ?? 0;
  const events: GameEvent[] = [{ type: 'UnitCharge', side: 'team', uid: hero.uid, charge: hero.charge, max: hero.charge }];
  const rng = createRng(state.rng);
  pathAction(state, hero, () => void tryTeamCast(content, state, hero, events, rng, true));
  state.rng = rng.getState();
  return { state, events };
}

/** The ultimate gauge topped up, then the ultimate fires (the sim's tryUltimate, once per fight, so the lab clears that). */
export function labUltimate(content: Content, from: RunState, pathId: string): LabStep {
  const state = structuredClone(from);
  const hero = labHero(content, state, pathId);
  const events: GameEvent[] = [];
  if (state.pathField) state.pathField.fired = state.pathField.fired.filter((uid) => uid !== hero.uid);
  gainGauge(content, state, hero, content.paths.gauge.max - gaugeOf(state, hero.uid), 'synergy', events);
  const rng = createRng(state.rng);
  pathAction(state, hero, () => void tryUltimate(content, state, hero, events, rng));
  state.rng = rng.getState();
  return { state, events };
}

/**
 * "Real fight": the gauge set a little short of full, then the sim's own rounds (playRound) until one side falls or
 * SKILL_LAB.fight.rounds is up. One step per round, so the page can play them one after another.
 */
export function labFight(content: Content, from: RunState, pathId: string): LabStep[] {
  const state = structuredClone(from);
  const hero = labHero(content, state, pathId);
  const opening: GameEvent[] = [];
  gainGauge(content, state, hero, content.paths.gauge.max - SKILL_LAB.fight.gaugeShort - gaugeOf(state, hero.uid), 'synergy', opening);
  const steps: LabStep[] = [{ state: structuredClone(state), events: opening }];
  const rng = createRng(state.rng);
  for (let round = 1; round <= SKILL_LAB.fight.rounds; round++) {
    const events: GameEvent[] = [];
    const outcome = playRound(content, state, round, events, rng);
    if (outcome !== 'ongoing' || round === SKILL_LAB.fight.rounds) pathsFightEnd(state, events);
    state.rng = rng.getState();
    steps.push({ state: structuredClone(state), events });
    if (outcome !== 'ongoing') break;
  }
  return steps;
}

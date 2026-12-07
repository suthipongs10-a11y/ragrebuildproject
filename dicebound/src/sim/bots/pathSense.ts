import type { Content } from '../../data/content';
import type { MonsterDef } from '../../data/gameSchema';
import type { PathRole } from '../../data/pathSchema';
import { runLaps } from '../difficulty';
import type { Action, RunState } from '../types';

/**
 * How the smart bot picks a path: it reads the roles of every monster the rest of the run holds (each remaining lap's
 * wave pool and gate, thresholds from paths.json `bot`) and takes the path whose strong roles outweigh its weak ones
 * the most. A gate monster counts double, as gates are where runs are lost. Ties go to the first path in data order.
 * With two learned paths it keeps active the one that reads best against the gate of the lap it is on (the next gate
 * fight), switching only when another one scores higher.
 */

const GATE_WEIGHT = 2;

/** The roles one monster plays (a wave of `swarmSize`+ adds 'swarm' separately). */
export function monsterRoles(content: Content, def: MonsterDef, act: number): PathRole[] {
  const { armoredMin, tankHpPerAct } = content.paths.bot;
  const skillKinds = def.skill?.effects.map((e) => e.kind) ?? [];
  const roles: PathRole[] = [];
  if (def.traits.includes('boss')) roles.push('boss');
  if (def.traits.includes('flying')) roles.push('flyer');
  if (def.traits.includes('thief') || def.stealGold !== undefined) roles.push('thief');
  if (def.healAllies !== undefined || skillKinds.includes('heal')) roles.push('healer');
  if (def.summon !== undefined || skillKinds.includes('summon')) roles.push('summoner');
  if (def.poison !== undefined || skillKinds.includes('poison')) roles.push('poisoner');
  if (def.onDeath?.explode !== undefined) roles.push('exploder');
  if (def.armor >= armoredMin) roles.push('armored');
  if (def.hp >= tankHpPerAct * act) roles.push('tank');
  return roles;
}

/** Role weights over the laps still to come (this one included). */
export function roleWeights(content: Content, state: RunState): Map<PathRole, number> {
  const weights = new Map<PathRole, number>();
  const add = (role: PathRole, amount: number): void => {
    weights.set(role, (weights.get(role) ?? 0) + amount);
  };
  const laps = runLaps(content, state).slice(state.lap - 1);
  for (const lap of laps) {
    const pool = content.wavePools[lap.wavePool];
    const waves = pool?.waves ?? [];
    for (const wave of waves) {
      const share = 1 / waves.length;
      if (wave.length >= content.paths.bot.swarmSize) add('swarm', share);
      for (const id of wave) {
        const def = content.monsters[id];
        if (def) for (const role of monsterRoles(content, def, lap.act)) add(role, share / wave.length);
      }
    }
    for (const id of lap.gate.monsters) {
      const def = content.monsters[id];
      if (def) for (const role of monsterRoles(content, def, lap.act)) add(role, GATE_WEIGHT / lap.gate.monsters.length);
    }
  }
  return weights;
}

/** Roles of the gate monsters of the lap the run is on. */
export function gateWeights(content: Content, state: RunState): Map<PathRole, number> {
  const weights = new Map<PathRole, number>();
  const lap = runLaps(content, state)[state.lap - 1];
  if (!lap) return weights;
  for (const id of lap.gate.monsters) {
    const def = content.monsters[id];
    if (def) for (const role of monsterRoles(content, def, lap.act)) weights.set(role, (weights.get(role) ?? 0) + 1 / lap.gate.monsters.length);
  }
  return weights;
}

/** How well a path's strong roles outweigh its weak ones under `weights`. */
function pathScore(content: Content, weights: Map<PathRole, number>, pathId: string): number {
  const path = content.paths.byId[pathId];
  if (!path) return -Infinity;
  const sum = (roles: PathRole[]): number => roles.reduce((total, role) => total + (weights.get(role) ?? 0), 0);
  return sum(path.strong) - sum(path.weak);
}

type SetActive = Extract<Action, { type: 'setActivePath' }>;

/** The setActivePath the bot takes before the gate: a learned path that beats the active one against it, else null. */
export function pickActivePath(content: Content, state: RunState, options: SetActive[]): SetActive | null {
  if (options.length === 0) return null;
  const weights = gateWeights(content, state);
  for (const classId of new Set(options.map((o) => o.classId))) {
    let best: SetActive | null = null;
    let bestScore = pathScore(content, weights, state.pathByClass[classId] ?? '');
    for (const option of options.filter((o) => o.classId === classId)) {
      const value = pathScore(content, weights, option.pathId);
      if (value > bestScore) {
        best = option;
        bestScore = value;
      }
    }
    if (best) return best;
  }
  return null;
}

/** The choosePath action the bot takes (null when none is on offer). */
export function pickPath(content: Content, state: RunState, options: Array<Extract<Action, { type: 'choosePath' }>>): Extract<Action, { type: 'choosePath' }> | null {
  const weights = roleWeights(content, state);
  const score = (pathId: string): number => pathScore(content, weights, pathId);
  let best: Extract<Action, { type: 'choosePath' }> | null = null;
  let bestScore = -Infinity;
  for (const option of options) {
    const value = score(option.pathId);
    if (value > bestScore) {
      best = option;
      bestScore = value;
    }
  }
  return best;
}
